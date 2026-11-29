import { randomUUID } from "node:crypto"
import * as Cause from "effect/Cause"
import * as Deferred from "effect/Deferred"
import * as Effect from "effect/Effect"
import * as Exit from "effect/Exit"
import * as Fiber from "effect/Fiber"
import * as Option from "effect/Option"
import * as Ref from "effect/Ref"
import * as Result from "effect/Result"
import * as Schema from "effect/Schema"
import * as Scope from "effect/Scope"
import type * as Worker from "effect/workers/Worker"
import * as WorkerError from "effect/workers/WorkerError"
import { initialTransition, transition } from "xstate"
import { eventBytes, projectHistory, type HistoryObservation, type HistoryObserver, type HistoryProblem } from "../history.ts"
import {
  createHistoryMachine, intentsOf, type HistoryEventPayload, type HistoryInput, type HistoryIntent, type HistoryTimer,
} from "./history-machine.ts"
import { HistoryReply } from "./history-protocol.ts"
import type { HistoryCommand } from "./history-protocol.ts"
import { HistoryWorkers } from "./history-transport.ts"

export const historyProblemMessage = (kind: HistoryProblem): string => kind === "unsupported-platform"
  ? "Jevvy Permissions history is unavailable on Windows because user-only ACLs cannot be verified. Set metrics.enabled to false to dismiss this diagnostic. Permission reviews are unchanged."
  : `Jevvy Permissions history is incomplete (${kind}). Check the private global metrics directory ownership, permissions, free space and schema. Reload after correcting setup; storage failures retry after 30 seconds. Set metrics.enabled to false to disable history. Permission reviews are unchanged.`

class HistoryDiagnosticError extends Schema.TaggedError<HistoryDiagnosticError>()("HistoryDiagnosticError", {}) {}

class HistoryProjectionError extends Schema.TaggedError<HistoryProjectionError>()("HistoryProjectionError", {}) {}

interface AttemptState {
  readonly fiber: Option.Option<Fiber.Fiber<void>>
  readonly send: Option.Option<Fiber.Fiber<void>>
  readonly disposed: boolean
}

interface AttemptHandle {
  readonly worker: Deferred.Deferred<Worker.Worker<unknown, HistoryCommand>>
  readonly finished: Deferred.Deferred<void>
  readonly state: Ref.Ref<AttemptState>
}

const EXIT_GRACE = "100 millis"

const attemptState = (): AttemptState => ({ fiber: Option.none(), send: Option.none(), disposed: false })

const disposedAttemptState = (): AttemptState => ({ fiber: Option.none(), send: Option.none(), disposed: true })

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

const ExitCause = Schema.Struct({ exitCode: Schema.Number })

const exitCodeOf = (error: WorkerError.WorkerError): number | undefined => {
  if (!(error.reason instanceof WorkerError.WorkerReceiveError)) return undefined

  const decoded = Schema.decodeUnknownResult(ExitCause)(error.reason.cause)

  return Result.isSuccess(decoded) ? decoded.success.exitCode : undefined
}

export const createHistoryObserver = Effect.fn("ReviewHistory.createObserver")(function*(options: {
  readonly enabled: boolean
  readonly configPath: string
  readonly report: (problem: string | undefined) => void
  readonly lifetime: "invocation" | "host"
}) {
  if (!options.enabled) return undefined

  const report = Effect.fn("ReviewHistory.report")(function*(problem: HistoryProblem | undefined) {
    yield* Effect.try({
      try: () => options.report(problem === undefined ? undefined : historyProblemMessage(problem)),
      catch: () => new HistoryDiagnosticError(),
    }).pipe(Effect.ignore)
  })

  if (process.platform === "win32") {
    yield* report("unsupported-platform")

    return undefined
  }

  const workers = yield* HistoryWorkers
  const workerScope = yield* Scope.make()
  yield* Effect.addFinalizer(() => Scope.close(workerScope, Exit.void))
  const machine = createHistoryMachine({ lifetime: options.lifetime })
  const input: HistoryInput = { lifetime: options.lifetime, maxAttempts: Number.MAX_SAFE_INTEGER }
  const [initial, initialEffects] = initialTransition(machine, input)
  const snapshot = yield* Ref.make(initial)
  const settled = yield* Deferred.make<void>()
  const timers = yield* Ref.make(new Map<string, Fiber.Fiber<void>>())
  const attempts = yield* Ref.make(new Map<number, AttemptHandle>())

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

  const runAttempt = Effect.fn("ReviewHistory.runAttempt")(function*(
    attemptId: number,
    workerCell: Deferred.Deferred<Worker.Worker<unknown, HistoryCommand>>,
    finished: Deferred.Deferred<void>,
  ) {
    const worker = yield* workers.open(options.configPath, dispatch({ type: "TerminationFailed" }))
    yield* Deferred.succeed(workerCell, worker)

    const outcome = yield* worker.run((raw) => {
      const decoded = Schema.decodeUnknownResult(HistoryReply, { onExcessProperty: "error" })(raw)

      return Result.isFailure(decoded)
        ? dispatch({ type: "Failure", attemptId, kind: "worker" })
        : dispatch({ type: "Reply", attemptId, reply: decoded.success })
    }, { onSpawn: dispatch({ type: "WorkerReady", attemptId }) }).pipe(
      Effect.result,
    )

    if (Result.isFailure(outcome)) yield* handleRunFailure(attemptId, outcome.failure)
  })

  const open = Effect.fn("ReviewHistory.open")(function*(attemptId: number) {
    const workerCell = yield* Deferred.make<Worker.Worker<unknown, HistoryCommand>>()
    const finished = yield* Deferred.make<void>()
    const state = yield* Ref.make(attemptState())
    yield* Ref.update(attempts, (map) => new Map(map).set(attemptId, { worker: workerCell, finished, state }))

    const fiber = yield* runAttempt(attemptId, workerCell, finished).pipe(
      Effect.catchCause((cause) => Cause.hasInterrupts(cause)
        ? Effect.void
        : dispatch({ type: "Failure", attemptId, kind: "worker" })),
      Effect.ensuring(Deferred.succeed(finished, undefined)),
      Effect.forkIn(workerScope),
    )

    const disposed = yield* Ref.modify(state, (current) => [current.disposed, { ...current, fiber: Option.some(fiber) }] as const)

    if (disposed) yield* interrupt(fiber)
  })

  const send = Effect.fn("ReviewHistory.send")(function*(intent: Extract<HistoryIntent, { readonly type: "Send" }>) {
    const { attemptId, command } = intent
    const handle = (yield* Ref.get(attempts)).get(attemptId)

    if (handle === undefined) return

    const fiber = yield* Effect.gen(function*() {
      const worker = yield* Deferred.await(handle.worker)
      yield* worker.send(command).pipe(
        Effect.catch(() => dispatch({ type: "Failure", attemptId, kind: "worker" })),
      )
    }).pipe(Effect.forkIn(workerScope))

    const disposed = yield* Ref.modify(handle.state, (current) => [current.disposed, { ...current, send: Option.some(fiber) }] as const)

    if (disposed) yield* interrupt(fiber)
  })

  const dispose = Effect.fn("ReviewHistory.dispose")(function*(attemptId: number) {
    const handle = (yield* Ref.get(attempts)).get(attemptId)

    if (handle === undefined) return

    yield* Ref.update(attempts, (map) => {
      const next = new Map(map)
      next.delete(attemptId)

      return next
    })

    const state = yield* Ref.getAndSet(handle.state, disposedAttemptState())

    if (Option.isSome(state.send)) yield* interrupt(state.send.value)

    if (Option.isSome(state.fiber)) yield* interrupt(state.fiber.value)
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
      case "Report":
        return
    }
  })

  dispatch = Effect.fn("ReviewHistory.dispatch")(function*(event: HistoryEventPayload) {
    const result = yield* Ref.modify(snapshot, (current) => {
      const [next, effects] = transition(machine, current, event)

      return [{ next, intents: intentsOf(effects) }, next] as const
    })

    for (const intent of result.intents) {
      if (intent.type === "Report") yield* report(intent.problem)
    }

    for (const intent of result.intents) {
      if (intent.type !== "Report") yield* handleIntent(intent)
    }

    if (result.next.context.settled) yield* Deferred.succeed(settled, undefined)
  })

  for (const intent of intentsOf(initialEffects)) {
    if (intent.type === "Report") yield* report(intent.problem)
  }

  for (const intent of intentsOf(initialEffects)) {
    if (intent.type !== "Report") yield* handleIntent(intent)
  }

  yield* Effect.addFinalizer(() => Effect.gen(function*() {
    const deadline = yield* Effect.sleep("500 millis").pipe(Effect.as("timeout" as const), Effect.forkChild)
    yield* dispatch({ type: "Stop" })

    const first = yield* Deferred.await(settled).pipe(
      Effect.as("settled" as const),
      Effect.raceFirst(Fiber.join(deadline)),
    )

    yield* Fiber.interrupt(deadline)

    if (first === "timeout") {
      const current = yield* Ref.get(snapshot)
      yield* dispatch({ type: "FinalizeTimeout", attemptId: current.context.attemptId })
      yield* Deferred.await(settled).pipe(Effect.timeoutOption("500 millis"))
    }

    const currentTimers = yield* Ref.get(timers)

    for (const fiber of currentTimers.values()) yield* Fiber.interrupt(fiber)
    yield* Ref.set(timers, new Map())

    const current = yield* Ref.get(snapshot)

    if (current.context.closeAcknowledged) {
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
    const current = yield* Ref.get(snapshot)

    if (current.context.stopping || current.context.settled) return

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
