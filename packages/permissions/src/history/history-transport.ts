import { Worker as NativeWorker } from "node:worker_threads"
import * as Context from "effect/Context"
import * as Deferred from "effect/Deferred"
import * as Effect from "effect/Effect"
import * as Exit from "effect/Exit"
import * as Layer from "effect/Layer"
import * as Result from "effect/Result"
import * as Schema from "effect/Schema"
import * as Scope from "effect/Scope"
import * as Worker from "effect/workers/Worker"
import * as WorkerError from "effect/workers/WorkerError"
import type { HistoryCommand } from "./history-protocol.ts"

export class HistoryTerminationError extends Schema.TaggedError<HistoryTerminationError, { readonly brand: unique symbol }>()("HistoryTerminationError", {}) {}

export const terminateHistoryWorker = Effect.fn("ReviewHistory.terminateWorker")((worker: Pick<NativeWorker, "terminate">) => Effect.tryPromise({
  try: () => worker.terminate(),
  catch: () => new HistoryTerminationError(),
}).pipe(Effect.interruptible, Effect.timeoutOrElse({ duration: "500 millis", orElse: () => new HistoryTerminationError() })))

export class HistoryWorkers extends Context.Service<HistoryWorkers, {
  readonly open: (
    configPath: string,
    terminationFailed: Effect.Effect<void>,
    workerFault: () => void,
  ) => Effect.Effect<Worker.Worker<unknown, HistoryCommand>, WorkerError.WorkerError>
}>()("@jevvy/permissions/history/history-transport/HistoryWorkers") {}

const PlatformFrame = Schema.Union([
  Schema.Tuple([Schema.Literal(0)]),
  Schema.Tuple([Schema.Literal(1), Schema.Unknown]),
])

export const makeHistoryWorkersLayer = (spawn: (configPath: string) => NativeWorker) => Layer.succeed(HistoryWorkers, HistoryWorkers.of({
  open: Effect.fn("ReviewHistory.openWorker")(function*(configPath, terminationFailed, workerFault) {
    const platform = Worker.makePlatform<string>()({
      setup: ({ worker: path, scope }) => Effect.gen(function*() {
        const worker = yield* Effect.try({
          try: () => spawn(path),
          catch: (cause) => new WorkerError.WorkerError({ reason: new WorkerError.WorkerSpawnError({ message: "History worker could not start", cause }) }),
        })

        yield* Scope.addFinalizer(scope, terminateHistoryWorker(worker).pipe(
          Effect.catchTag("HistoryTerminationError", () => Effect.sync(() => worker.unref()).pipe(Effect.andThen(terminationFailed))),
          Effect.asVoid,
        ))

        return worker
      }),
      listen: ({ port, emit, deferred }) => Effect.sync(() => {
        const fail = (exitCode?: number) => Deferred.doneUnsafe(deferred, Exit.fail(new WorkerError.WorkerError({
          reason: new WorkerError.WorkerReceiveError({
            message: "History worker transport failed",
            cause: exitCode === undefined ? undefined : { exitCode },
          }),
        })))

        const fault = () => {
          workerFault()
          fail()
        }

        const message = (cause: unknown) => {
          const decoded = Schema.decodeUnknownResult(PlatformFrame, { onExcessProperty: "error" })(cause)

          if (Result.isFailure(decoded)) {
            fault()

            return
          }

          emit(decoded.success)
        }

        const exit = (code: number) => {
          fail(code)
          port.off("message", message)
          port.off("messageerror", fault)
          port.off("error", fault)
        }

        port.on("message", message)
        port.on("messageerror", fault)
        port.on("error", fault)
        port.once("exit", exit)
      }),
    })

    return yield* platform.spawn<unknown, HistoryCommand>(0).pipe(Effect.provideService(Worker.Spawner, () => configPath))
  }),
}))

export const historyWorkersLayer = makeHistoryWorkersLayer((configPath) => new NativeWorker(new URL("./history-worker.js", import.meta.url), { workerData: { configPath } }))

export const claudeHistoryWorkersLayer = makeHistoryWorkersLayer((configPath) => {
  const worker = new NativeWorker(new URL("./claude-history-worker.js", import.meta.url), { workerData: { configPath }, stderr: true, stdout: true })
  worker.stderr.resume()
  worker.stdout.resume()

  return worker
})
