import { Worker as NativeWorker } from "node:worker_threads"
import * as Effect from "effect/Effect"
import * as Option from "effect/Option"
import * as Schema from "effect/Schema"
import { HistoryEvent, HistoryProblem, HistoryStorageError } from "../history.ts"

export const HistoryWorkerData = Schema.Struct({ configPath: Schema.String })

export const HistoryRequest = Schema.Struct({ id: Schema.Int, events: Schema.Array(HistoryEvent) })

export const HistoryReply = Schema.Struct({ id: Schema.Int, problem: Schema.NullOr(HistoryProblem) })

export type HistoryReply = typeof HistoryReply.Type

export type HistoryWriter = (events: readonly HistoryEvent[]) => Effect.Effect<void, HistoryStorageError>

const REPLY_TIMEOUT = "20 seconds"

const workerFailed = () => new HistoryStorageError({ kind: "worker" })

const spawnHistoryWorker = (configPath: string) =>
  new NativeWorker(new URL("./history-worker.js", import.meta.url), { workerData: { configPath } })

const exchange = Effect.fn("ReviewHistory.exchange")(function*(worker: NativeWorker, id: number, events: readonly HistoryEvent[]) {
  let settle: (result: Effect.Effect<void, HistoryStorageError>) => void = () => undefined
  const failed = () => settle(Effect.fail(workerFailed()))

  const received = (message: unknown) => {
    const reply = Schema.decodeUnknownOption(HistoryReply)(message)

    if (Option.isNone(reply)) return failed()

    // An earlier batch was interrupted before its answer arrived.
    if (reply.value.id !== id) return
    settle(reply.value.problem === null ? Effect.void : Effect.fail(new HistoryStorageError({ kind: reply.value.problem })))
  }

  yield* Effect.callback<void, HistoryStorageError>((resume) => {
    settle = resume
    worker.on("message", received)
    worker.on("messageerror", failed)
    worker.on("error", failed)
    worker.on("exit", failed)
    // The process may not exit while a batch is being stored.
    worker.ref()
    worker.postMessage({ id, events })
  }).pipe(
    Effect.timeoutOrElse({ duration: REPLY_TIMEOUT, orElse: () => Effect.fail(workerFailed()) }),
    Effect.ensuring(Effect.sync(() => {
      worker.off("message", received)
      worker.off("messageerror", failed)
      worker.off("error", failed)
      worker.off("exit", failed)
      worker.unref()
    })),
  )
})

/** Stores batches in a worker thread, so that waiting for the disk does not block the host. Send one batch at a time. */
export const openHistoryWriter = Effect.fn("ReviewHistory.openWriter")(function*(configPath: string, spawn = spawnHistoryWorker) {
  let worker: NativeWorker | undefined
  let lastId = 0

  const stop = Effect.suspend(() => {
    const current = worker
    worker = undefined

    return current === undefined ? Effect.void : Effect.tryPromise(() => current.terminate()).pipe(Effect.timeout("500 millis"), Effect.ignore)
  })

  const start = () => {
    const started = spawn(configPath)

    const forget = () => {
      if (worker === started) worker = undefined
    }

    // Without a listener, an error while no batch is being stored would end the host.
    started.on("error", forget)
    started.on("exit", forget)
    started.unref()
    worker = started

    return started
  }

  yield* Effect.addFinalizer(() => stop)

  const write: HistoryWriter = Effect.fn("ReviewHistory.writeBatch")(function*(events) {
    const current = worker ?? (yield* Effect.try({ try: start, catch: workerFailed }))

    yield* exchange(current, ++lastId, events).pipe(
      Effect.tapError((error) => error.kind === "worker" ? stop : Effect.void),
    )
  })

  return write
})
