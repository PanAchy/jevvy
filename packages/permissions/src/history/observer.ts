import { randomUUID } from "node:crypto"
import * as Cause from "effect/Cause"
import * as Deferred from "effect/Deferred"
import * as Effect from "effect/Effect"
import * as Exit from "effect/Exit"
import * as Fiber from "effect/Fiber"
import * as Option from "effect/Option"
import * as Queue from "effect/Queue"
import * as Ref from "effect/Ref"
import * as Result from "effect/Result"
import * as Schema from "effect/Schema"
import * as Scope from "effect/Scope"
import type * as Worker from "effect/workers/Worker"
import * as WorkerError from "effect/workers/WorkerError"
import { initialTransition } from "xstate"
import { eventBytes, projectHistory, type HistoryObservation, type HistoryObserver } from "../history.ts"
import {
  advanceHistory, createHistoryMachine, intentsOf, type HistoryDiagnostics, type HistoryEventPayload, type HistoryInput, type HistoryIntent, type HistoryLifetime, type HistoryTimer,
} from "./history-machine.ts"
import { HistoryReply } from "./history-protocol.ts"
import type { HistoryCommand } from "./history-protocol.ts"
import { HistoryWorkers } from "./history-transport.ts"

const writerAdvice: Record<NonNullable<HistoryDiagnostics["writer"]>, string> = {
  "unsafe-path": "Check ownership and permissions on the private global metrics directory and its files.",
  "unsupported-schema": "Check that the metrics directory and database use the supported history format.",
  busy: "Check for storage contention in the private global metrics directory.",
  oversized: "The history worker rejected a batch that exceeded its storage limits.",
  storage: "Check free space and access to the private global metrics directory.",
  worker: "The history worker could not complete its work.",
}

const lossAdvice: Record<HistoryDiagnostics["losses"][number], string> = {
  overflow: "The history queue filled.",
  oversized: "Some observations did not fit the history record limits.",
  projection: "Some observations could not be prepared for storage.",
  undrained: "Some queued observations were discarded when the writer stopped.",
}

const historyProblemMessage = ({ writer, losses }: HistoryDiagnostics, lifetime: HistoryLifetime): string | undefined => {
  const messages: string[] = []

  if (writer !== undefined) {
    messages.push(`Jevvy Permissions history writer reported a problem (${writer}). ${writerAdvice[writer]}`)

    if (lifetime === "host") messages.push("OpenCode waits 30 seconds before retrying a failed writer. A confirmed write clears this warning.")
  }

  if (losses.length > 0) {
    messages.push(`Jevvy Permissions history is incomplete (${losses.join(", ")}). ${losses.map((loss) => lossAdvice[loss]).join(" ")}`)
  }

  if (messages.length === 0) return undefined

  return [...messages, "Set metrics.enabled to false to disable history. Permission reviews are unchanged."].join(" ")
}

class HistoryProjectionError extends Schema.TaggedError<HistoryProjectionError, { readonly brand: unique symbol }>()("HistoryProjectionError", {}) {}

interface AttemptHandle {
  readonly worker: Deferred.Deferred<Worker.Worker<unknown, HistoryCommand>>
  readonly finished: Deferred.Deferred<void>
  readonly sends: Set<Fiber.Fiber<void>>
  fiber: Option.Option<Fiber.Fiber<void>>
  disposed: boolean
  retiring: boolean
}

const EXIT_GRACE = "100 millis"

const attemptHandle = (
  worker: Deferred.Deferred<Worker.Worker<unknown, HistoryCommand>>,
  finished: Deferred.Deferred<void>,
): AttemptHandle => ({
  worker,
  finished,
  sends: new Set(),
  fiber: Option.none(),
  disposed: false,
  retiring: false,
})

const timerEvent = (timer: HistoryTimer, attemptId: number): HistoryEventPayload => {
  switch (timer) {
    case "startup":
      return { type: "StartupTimeout", attemptId }
    case "append":
      return { type: "AppendTimeout", attemptId }
    case "backoff":
      return { type: "BackoffElapsed", attemptId }
  }
}

const ExitCause = Schema.Struct({ exitCode: Schema.Finite })

const exitCodeOf = (error: WorkerError.WorkerError): number | undefined => {
  if (!(error.reason instanceof WorkerError.WorkerReceiveError)) return undefined

  const decoded = Schema.decodeUnknownResult(ExitCause)(error.reason.cause)

  return Result.isSuccess(decoded) ? decoded.success.exitCode : undefined
}

export const createHistoryObserver = Effect.fn("ReviewHistory.createObserver")(function*(options: {
  readonly enabled: boolean
  readonly configPath: string
  readonly report: (problem: string | undefined) => void
  readonly lifetime: HistoryLifetime
}) {
  if (!options.enabled) return undefined

  const report = (message: string | undefined) => {
    try {
      options.report(message)
    } catch {
      return
    }
  }

  if (process.platform === "win32") {
    report("Jevvy Permissions history is unavailable on Windows because user-only ACLs cannot be verified. Set metrics.enabled to false to dismiss this diagnostic. Permission reviews are unchanged.")

    return undefined
  }

  const workers = yield* HistoryWorkers
  const workerScope = yield* Scope.make()
  yield* Effect.addFinalizer(() => Scope.close(workerScope, Exit.void))
  const machine = createHistoryMachine({ lifetime: options.lifetime })
  const input: HistoryInput = { lifetime: options.lifetime, maxAttempts: Number.MAX_SAFE_INTEGER }
  const [initial, initialEffects] = initialTransition(machine, input)
  let snapshot = initial
  const settled = yield* Deferred.make<void>()
  const timers = yield* Ref.make(new Map<string, Fiber.Fiber<void>>())
  const attempts = yield* Ref.make(new Map<number, AttemptHandle>())
  const faults = yield* Queue.unbounded<number>()

  const timerKey = (attemptId: number, timer: HistoryTimer) => `${attemptId}:${timer}`

  const cancelTimer = Effect.fn("ReviewHistory.cancelTimer")(function*(attemptId: number, timer: HistoryTimer) {
    const key = timerKey(attemptId, timer)
    const current = yield* Ref.get(timers)
    const fiber = current.get(key)

    if (fiber === undefined) return

    yield* Ref.update(timers, (map) => {
      const next = new Map(map)
      next.delete(key)

      return next
    })
    yield* Fiber.interrupt(fiber)
  })

  const cancelTimersFor = Effect.fn("ReviewHistory.cancelTimersFor")(function*(attemptId: number) {
    const prefix = `${attemptId}:`
    const current = yield* Ref.get(timers)

    yield* Ref.update(timers, (map) => new Map([...map].filter(([key]) => !key.startsWith(prefix))))

    for (const [key, fiber] of current) {
      if (key.startsWith(prefix)) yield* Fiber.interrupt(fiber)
    }
  })

  let dispatch: (event: HistoryEventPayload) => Effect.Effect<void>

  const startTimer = Effect.fn("ReviewHistory.startTimer")(function*(intent: Extract<HistoryIntent, { readonly type: "StartTimer" }>) {
    const { attemptId, timer, durationMs } = intent
    const key = timerKey(attemptId, timer)
    const current = yield* Ref.get(timers)
    const previous = current.get(key)

    if (previous !== undefined) {
      yield* Ref.update(timers, (map) => {
        const next = new Map(map)
        next.delete(key)

        return next
      })
      yield* Fiber.interrupt(previous)
    }

    const fiber = yield* Effect.sleep(durationMs).pipe(
      Effect.andThen(Effect.gen(function*() {
        yield* Ref.update(timers, (map) => {
          const next = new Map(map)
          next.delete(key)

          return next
        })
        yield* dispatch(timerEvent(timer, attemptId))
      })),
      Effect.forkIn(workerScope),
    )

    yield* Ref.update(timers, (map) => {
      const next = new Map(map)
      next.set(key, fiber)

      return next
    })
  })

  const interrupt = (fiber: Fiber.Fiber<void>) => Fiber.interrupt(fiber).pipe(Effect.forkIn(workerScope), Effect.asVoid)

  const handleRunFailure = Effect.fn("ReviewHistory.handleRunFailure")(function*(attemptId: number, error: WorkerError.WorkerError) {
    const exitCode = exitCodeOf(error)

    yield* exitCode === undefined
      ? dispatch({ type: "Failure", attemptId, kind: "worker" })
      : dispatch({ type: "Exit", attemptId, code: exitCode })
  })

  const runAttempt = Effect.fn("ReviewHistory.runAttempt")(function*(attemptId: number, handle: AttemptHandle) {
    const worker = yield* workers.open(options.configPath, dispatch({ type: "TerminationFailed", attemptId }), () => {
      if (!handle.retiring) Queue.offerUnsafe(faults, attemptId)
    })

    yield* Deferred.succeed(handle.worker, worker)

    const outcome = yield* worker.run((raw) => Effect.gen(function*() {
      const decoded = Schema.decodeUnknownResult(HistoryReply, { onExcessProperty: "error" })(raw)

      if (Result.isFailure(decoded)) {
        if (!handle.retiring) yield* dispatch({ type: "Failure", attemptId, kind: "worker" })

        return
      }

      yield* dispatch({ type: "Reply", attemptId, reply: decoded.success })
    }), { onSpawn: dispatch({ type: "WorkerReady", attemptId }) }).pipe(
      Effect.result,
    )

    if (Result.isFailure(outcome) && !handle.retiring) yield* handleRunFailure(attemptId, outcome.failure)
  })

  const open = Effect.fn("ReviewHistory.open")(function*(attemptId: number) {
    const workerCell = yield* Deferred.make<Worker.Worker<unknown, HistoryCommand>>()
    const finished = yield* Deferred.make<void>()
    const handle = attemptHandle(workerCell, finished)
    yield* Ref.update(attempts, (map) => new Map(map).set(attemptId, handle))

    const fiber = yield* runAttempt(attemptId, handle).pipe(
      Effect.catchCause((cause) => Cause.hasInterrupts(cause) || handle.retiring
        ? Effect.void
        : dispatch({ type: "Failure", attemptId, kind: "worker" })),
      Effect.ensuring(Deferred.succeed(finished, undefined)),
      Effect.forkIn(workerScope),
    )

    handle.fiber = Option.some(fiber)

    if (handle.disposed) yield* interrupt(fiber)
  })

  const send = Effect.fn("ReviewHistory.send")(function*(intent: Extract<HistoryIntent, { readonly type: "Send" }>) {
    const { attemptId, command } = intent
    const handle = (yield* Ref.get(attempts)).get(attemptId)

    if (handle === undefined || handle.disposed) return

    const fiber = yield* Effect.gen(function*() {
      const worker = yield* Deferred.await(handle.worker)
      yield* worker.send(command).pipe(
        Effect.catch(() => handle.retiring ? Effect.void : dispatch({ type: "Failure", attemptId, kind: "worker" })),
      )
    }).pipe(Effect.forkIn(workerScope))

    handle.sends.add(fiber)
    fiber.addObserver(() => {
      handle.sends.delete(fiber)
    })

    if (handle.disposed) yield* interrupt(fiber)
  })

  const dispose = Effect.fn("ReviewHistory.dispose")(function*(attemptId: number) {
    const handle = (yield* Ref.get(attempts)).get(attemptId)

    if (handle === undefined) return

    yield* Ref.update(attempts, (map) => {
      const next = new Map(map)
      next.delete(attemptId)

      return next
    })

    handle.disposed = true
    handle.retiring = true
    const sends = [...handle.sends]
    handle.sends.clear()

    for (const send of sends) yield* interrupt(send)

    if (Option.isSome(handle.fiber)) yield* interrupt(handle.fiber.value)
  })

  const handleIntent = Effect.fn("ReviewHistory.handleIntent")(function*(intent: HistoryIntent) {
    switch (intent.type) {
      case "Open":
        yield* open(intent.attemptId)

        return
      case "Send":
        yield* send(intent)

        return
      case "Dispose":
        yield* dispose(intent.attemptId)

        return
      case "StartTimer":
        yield* startTimer(intent)

        return
      case "CancelTimer":
        yield* cancelTimer(intent.attemptId, intent.timer)

        return
      case "CancelTimers":
        yield* cancelTimersFor(intent.attemptId)

        return
    }
  })

  dispatch = Effect.fn("ReviewHistory.dispatch")(function*(event: HistoryEventPayload) {
    const result = yield* Effect.sync(() => {
      const next = advanceHistory(machine, snapshot, event)
      snapshot = next.next

      if (next.report !== undefined) report(historyProblemMessage(next.report, options.lifetime))

      return next
    })

    for (const intent of result.intents) yield* handleIntent(intent)

    if (result.next.context.settled) yield* Deferred.succeed(settled, undefined)
  })

  yield* Queue.take(faults).pipe(
    Effect.flatMap((attemptId) => dispatch({ type: "Failure", attemptId, kind: "worker" })),
    Effect.forever,
    Effect.forkIn(workerScope),
  )

  for (const intent of intentsOf(initialEffects)) yield* handleIntent(intent)

  yield* Effect.addFinalizer(() => Effect.gen(function*() {
    const deadline = yield* Effect.sleep("500 millis").pipe(Effect.as("timeout" as const), Effect.forkChild)
    yield* dispatch({ type: "Stop" })

    const first = yield* Deferred.await(settled).pipe(
      Effect.as("settled" as const),
      Effect.raceFirst(Fiber.join(deadline)),
    )

    yield* Fiber.interrupt(deadline)

    if (first === "timeout") {
      yield* dispatch({ type: "FinalizeTimeout", attemptId: snapshot.context.attemptId })
      yield* Deferred.await(settled).pipe(Effect.timeoutOption("500 millis"))
    }

    const currentTimers = yield* Ref.get(timers)

    for (const fiber of currentTimers.values()) yield* Fiber.interrupt(fiber)
    yield* Ref.set(timers, new Map())

    if (snapshot.context.closeAcknowledged) {
      for (const handle of (yield* Ref.get(attempts)).values()) {
        yield* Deferred.await(handle.finished).pipe(Effect.timeoutOption(EXIT_GRACE))
      }
    }

    const currentAttempts = yield* Ref.get(attempts)

    for (const attemptId of currentAttempts.keys()) yield* dispose(attemptId)
    yield* Ref.set(attempts, new Map())
    yield* Scope.close(workerScope, Exit.void)
  }))

  const observe = Effect.fn("ReviewHistory.observe")(function*(input: HistoryObservation) {
    if (snapshot.context.stopping || snapshot.context.settled) return

    const projected = yield* Effect.try({
      try: () => projectHistory(input, randomUUID()),
      catch: () => new HistoryProjectionError(),
    }).pipe(Effect.option)

    if (Option.isNone(projected)) {
      yield* dispatch({ type: "Observe", projectionFailed: true })

      return
    }

    if (projected.value === undefined) {
      yield* dispatch({ type: "Observe", oversized: true })

      return
    }

    yield* dispatch({ type: "Observe", id: projected.value.id, bytes: eventBytes(projected.value), event: projected.value })
  })

  return { observe } satisfies HistoryObserver
})
