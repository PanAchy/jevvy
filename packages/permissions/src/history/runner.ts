import { parentPort, workerData } from "node:worker_threads"
import * as NodeWorkerRunner from "@effect/platform-node/NodeWorkerRunner"
import * as Cause from "effect/Cause"
import * as Deferred from "effect/Deferred"
import * as Effect from "effect/Effect"
import * as Fiber from "effect/Fiber"
import type * as Layer from "effect/Layer"
import type * as SqlClient from "effect/sql/SqlClient"
import type * as SqlError from "effect/sql/SqlError"
import * as Predicate from "effect/Predicate"
import * as Queue from "effect/Queue"
import * as Ref from "effect/Ref"
import * as Result from "effect/Result"
import * as Schedule from "effect/Schedule"
import * as Schema from "effect/Schema"
import * as WorkerRunner from "effect/workers/WorkerRunner"
import { HistoryStorageError } from "../history.ts"
import { HistoryCommand, HistoryReply } from "./history-protocol.ts"
import { prepareHistoryStore, verifyHistoryPath, withHistoryWriterLock } from "./history-files.ts"
import { appendHistory, initializeHistory } from "./history-store.ts"

const retryStartupBusy = { times: 6, schedule: Schedule.spaced("50 millis"), while: (error: HistoryStorageError) => error.kind === "busy" }

const retryBusy = { times: 40, schedule: Schedule.spaced("25 millis"), while: (error: HistoryStorageError) => error.kind === "busy" }

const busyOrStorage = (error: unknown): HistoryStorageError => {
  if (Schema.is(HistoryStorageError)(error)) return error

  if (Predicate.isTagged(error, "SqlError") && "reason" in error && Predicate.isTagged(error.reason, "LockTimeoutError")) return new HistoryStorageError({ kind: "busy" })

  return new HistoryStorageError({ kind: "storage" })
}

const program = Effect.fn("ReviewHistory.worker")(function*(sqlite: (filename: string) => Layer.Layer<SqlClient.SqlClient, SqlError.SqlError | HistoryStorageError>) {
  const runner = yield* (yield* WorkerRunner.WorkerRunnerPlatform).start<HistoryReply, unknown>()
  const commands = yield* Queue.dropping<HistoryCommand, HistoryStorageError>(1)
  const failed = yield* Deferred.make<never, HistoryStorageError>()

  const receive = Effect.fn("ReviewHistory.receive")(function*(command: HistoryCommand) {
    if (!(yield* Queue.offer(commands, command))) return yield* new HistoryStorageError({ kind: "worker" })
  })

  const receiver = yield* runner.run((_port, raw) => Schema.decodeUnknownEffect(HistoryCommand, { onExcessProperty: "error" })(raw).pipe(
    Effect.mapError(() => new HistoryStorageError({ kind: "worker" })),
    Effect.flatMap(receive),
    Effect.catch((error) => Deferred.fail(failed, error)),
  )).pipe(
    Effect.andThen(Effect.fail(new HistoryStorageError({ kind: "worker" }))),
    Effect.mapError(() => new HistoryStorageError({ kind: "worker" })),
    Effect.forkScoped,
  )

  const work = Effect.gen(function*() {
    const input = yield* Schema.decodeUnknownEffect(Schema.Struct({ configPath: Schema.String }), { onExcessProperty: "error" })(workerData).pipe(Effect.mapError(() => new HistoryStorageError({ kind: "worker" })))
    const path = yield* withHistoryWriterLock(input.configPath, prepareHistoryStore(input.configPath).pipe(Effect.retry(retryStartupBusy)))

    const sequence = yield* Effect.scoped(Effect.gen(function*() {
      yield* withHistoryWriterLock(input.configPath, initializeHistory().pipe(Effect.andThen(verifyHistoryPath(path)), Effect.mapError(busyOrStorage), Effect.retry(retryStartupBusy)))

      const sequence = yield* Ref.make(1)

      const processCommand = Effect.fn("ReviewHistory.processCommand")(function*() {
        const command = yield* Queue.take(commands)
        const current = yield* Ref.get(sequence)

        if (command.sequence !== current) return yield* new HistoryStorageError({ kind: "worker" })

        if (HistoryCommand.guards.Close(command)) return false

        yield* withHistoryWriterLock(input.configPath, Effect.gen(function*() {
          yield* verifyHistoryPath(path)
          yield* appendHistory(command.events)
          yield* verifyHistoryPath(path)
        }).pipe(Effect.mapError(busyOrStorage), Effect.retry(retryBusy)))

        yield* runner.send(0, HistoryReply.cases.Stored.make({ sequence: current }))
        yield* Ref.update(sequence, (value) => value + 1)

        return true
      })

      yield* Effect.raceFirst(processCommand().pipe(Effect.repeat({ while: (more) => more })), Effect.raceFirst(Deferred.await(failed), Fiber.join(receiver)))

      return yield* Ref.get(sequence)
    }).pipe(Effect.provide(sqlite(path.filename)), Effect.mapError(busyOrStorage)))

    yield* runner.send(0, HistoryReply.cases.Closed.make({ sequence }))
  })

  yield* work.pipe(
    Effect.catchCauseIf((cause) => !Cause.hasInterrupts(cause), (cause) => {
      const error = Cause.findError(cause)

      return runner.send(0, HistoryReply.cases.Failed.make({ kind: Result.isSuccess(error) && Schema.is(HistoryStorageError)(error.success) ? error.success.kind : "worker" }))
    }),
  )
})

export const runHistoryWorker = (sqlite: (filename: string) => Layer.Layer<SqlClient.SqlClient, SqlError.SqlError | HistoryStorageError>) => Effect.runFork(Effect.scoped(program(sqlite)).pipe(
  Effect.provide(NodeWorkerRunner.layer),
  Effect.ensuring(Effect.sync(() => parentPort?.close())),
))
