import { setup, transition, types, type SnapshotFrom } from "xstate"
import {
  HISTORY_BATCH_BYTES, HISTORY_BATCH_ROWS, HISTORY_QUEUE_BYTES, HISTORY_QUEUE_ROWS,
  type HistoryEvent, type HistoryProblem,
} from "../history.ts"
import { HistoryReply } from "./history-protocol.ts"
import type { HistoryCommand } from "./history-protocol.ts"

export type HistoryLifetime = "invocation" | "host"

export type HistoryTimer = "startup" | "append" | "backoff"

export type HistoryIntent =
  | { readonly type: "Open"; readonly attemptId: number }
  | { readonly type: "Send"; readonly attemptId: number; readonly command: HistoryCommand }
  | { readonly type: "StartTimer"; readonly attemptId: number; readonly timer: HistoryTimer; readonly durationMs: number }
  | { readonly type: "CancelTimer"; readonly attemptId: number; readonly timer: HistoryTimer }
  | { readonly type: "CancelTimers"; readonly attemptId: number }
  | { readonly type: "Dispose"; readonly attemptId: number }

const lossReasons = ["overflow", "oversized", "projection", "undrained"] as const

type HistoryLoss = typeof lossReasons[number]

type WriterFault = Exclude<HistoryProblem, "overflow" | "unsupported-platform">

export interface HistoryDiagnostics {
  readonly writer: WriterFault | undefined
  readonly losses: readonly HistoryLoss[]
}

interface BufferEntry {
  readonly id: string
  readonly bytes: number
  readonly event: HistoryEvent
}

export interface HistoryLimits {
  readonly rows: number
  readonly bytes: number
  readonly batchRows: number
  readonly batchBytes: number
}

export interface HistoryContext {
  readonly lifetime: HistoryLifetime
  readonly maxAttempts: number
  readonly limits: HistoryLimits
  readonly attemptId: number
  readonly sequence: number
  readonly buffer: readonly BufferEntry[]
  readonly bufferBytes: number
  readonly diagnostics: HistoryDiagnostics
  readonly stopping: boolean
  readonly settled: boolean
  readonly attemptLive: boolean
  readonly closeAcknowledged: boolean
}

export interface HistoryInput {
  readonly lifetime: HistoryLifetime
  readonly maxAttempts: number
}

interface ObserveAccepted {
  readonly type: "Observe"
  readonly id: string
  readonly bytes: number
  readonly event: HistoryEvent
}

interface ObserveOversized {
  readonly type: "Observe"
  readonly oversized: true
}

interface ObserveProjectionFailed {
  readonly type: "Observe"
  readonly projectionFailed: true
}

type ObserveEvent = ObserveAccepted | ObserveOversized | ObserveProjectionFailed

interface AttemptEvent {
  readonly attemptId: number
}

export type HistoryEventPayload =
  | ObserveEvent
  | { readonly type: "Stop" }
  | ({ readonly type: "WorkerReady" } & AttemptEvent)
  | ({ readonly type: "Failure"; readonly kind: HistoryProblem } & AttemptEvent)
  | ({ readonly type: "Reply"; readonly reply: HistoryReply } & AttemptEvent)
  | { readonly type: "StartupTimeout"; readonly attemptId: number }
  | { readonly type: "AppendTimeout"; readonly attemptId: number }
  | { readonly type: "BackoffElapsed"; readonly attemptId: number }
  | { readonly type: "FinalizeTimeout"; readonly attemptId: number }
  | { readonly type: "Exit"; readonly attemptId: number; readonly code: number }
  | { readonly type: "TerminationFailed"; readonly attemptId: number }

export interface HistoryMachineOptions {
  readonly lifetime: HistoryLifetime
  readonly limits?: Partial<HistoryLimits>
}

const TIMEOUTS = { startup: 5000, append: 5000, backoff: 30000 }

const emit = (_intent: HistoryIntent): void => {}

const recordLoss = (context: HistoryContext, loss: HistoryLoss): HistoryContext => {
  const { diagnostics } = context

  if (diagnostics.losses.includes(loss)) return context

  const losses = lossReasons.filter((reason) => reason === loss || diagnostics.losses.includes(reason))

  return { ...context, diagnostics: { ...diagnostics, losses } }
}

const setWriterFault = (context: HistoryContext, writer: WriterFault | undefined): HistoryContext => {
  if (context.diagnostics.writer === writer) return context

  return { ...context, diagnostics: { ...context.diagnostics, writer } }
}

const observe = (context: HistoryContext, event: ObserveEvent) => {
  if (context.stopping) return { accepted: false, context }

  if ("projectionFailed" in event) return { accepted: false, context: recordLoss(context, "projection") }

  if ("oversized" in event) return { accepted: false, context: recordLoss(context, "oversized") }

  const overRows = context.buffer.length >= context.limits.rows
  const overBytes = context.bufferBytes + event.bytes > context.limits.bytes

  if (overRows || overBytes) return { accepted: false, context: recordLoss(context, "overflow") }

  return {
    accepted: true,
    context: {
      ...context,
      buffer: [...context.buffer, { id: event.id, bytes: event.bytes, event: event.event }],
      bufferBytes: context.bufferBytes + event.bytes,
    },
  }
}

const takeBatch = (context: HistoryContext) => {
  const events: BufferEntry[] = []
  let bytes = 0

  for (const entry of context.buffer) {
    if (events.length === context.limits.batchRows || bytes + entry.bytes > context.limits.batchBytes) break
    events.push(entry)
    bytes += entry.bytes
  }

  return {
    events,
    context: { ...context, buffer: context.buffer.slice(events.length), bufferBytes: context.bufferBytes - bytes },
  }
}

const appendIntents = (context: HistoryContext) => {
  const batch = takeBatch(context)

  if (batch.events.length === 0) return { context: batch.context, intents: [] as const }

  return {
    context: batch.context,
    intents: [
      {
        type: "Send" as const,
        attemptId: context.attemptId,
        command: {
          _tag: "Append" as const,
          sequence: context.sequence,
          events: batch.events.map((entry) => entry.event),
        },
      },
      { type: "StartTimer" as const, attemptId: context.attemptId, timer: "append" as const, durationMs: TIMEOUTS.append },
    ],
  }
}

const closeIntents = (context: HistoryContext) => ({
  context,
  intents: [{
    type: "Send" as const,
    attemptId: context.attemptId,
    command: { _tag: "Close" as const, sequence: context.sequence },
  }],
})

const beginAttempt = (context: HistoryContext) => ({
  attemptId: context.attemptId + 1,
  sequence: 1,
  settled: false,
  attemptLive: true,
  closeAcknowledged: false,
  buffer: context.buffer,
  bufferBytes: context.bufferBytes,
})

const settle = (context: HistoryContext, target: "stopped") => ({
  target,
  context: {
    ...(context.buffer.length === 0 ? context : recordLoss(context, "undrained")),
    settled: true,
    attemptLive: false,
    buffer: [] as const,
    bufferBytes: 0,
  },
})

const fail = (context: HistoryContext, kind: HistoryProblem) => {
  const fault = kind === "overflow" || kind === "unsupported-platform" ? "worker" : kind

  const retry: HistoryIntent[] = context.stopping || context.lifetime !== "host"
    ? []
    : [{ type: "StartTimer", attemptId: context.attemptId, timer: "backoff", durationMs: TIMEOUTS.backoff }]

  const intents: HistoryIntent[] = [
    { type: "CancelTimers" as const, attemptId: context.attemptId },
    ...retry,
    ...(context.attemptLive ? [{ type: "Dispose" as const, attemptId: context.attemptId }] : []),
  ]

  const next = { ...setWriterFault(context, fault), attemptLive: false }

  if (context.stopping) {
    const done = settle(next, "stopped")

    return { ...done, context: { ...done.context, stopping: true }, intents }
  }

  if (context.lifetime === "host") {
    return {
      target: "backoff",
      context: { ...next, settled: false, stopping: false },
      intents,
    }
  }

  return { ...settle(next, "stopped"), intents }
}

const receiveStored = (context: HistoryContext, event: { readonly reply: HistoryReply }) => {
  if (HistoryReply.guards.Failed(event.reply)) {
    const { kind } = event.reply

    return fail(kind === "oversized" ? recordLoss(context, kind) : context, kind)
  }

  if (!HistoryReply.guards.Stored(event.reply) || event.reply.sequence !== context.sequence) {
    return fail(context, "worker")
  }

  const committed = { ...setWriterFault(context, undefined), sequence: context.sequence + 1 }

  const intents: HistoryIntent[] = [
    { type: "CancelTimer", attemptId: context.attemptId, timer: "append" },
  ]

  if (committed.buffer.length > 0) {
    const next = appendIntents(committed)

    return { target: "appending", context: next.context, intents: [...intents, ...next.intents] }
  }

  if (committed.stopping) {
    const next = closeIntents(committed)

    return { target: "closing", context: next.context, intents: [...intents, ...next.intents] }
  }

  return { target: "idle", context: committed, intents }
}

const receiveClosed = (context: HistoryContext, event: { readonly reply: HistoryReply }) => {
  if (HistoryReply.guards.Failed(event.reply)) return fail(context, event.reply.kind)

  if (!HistoryReply.guards.Closed(event.reply) || event.reply.sequence !== context.sequence) {
    return fail(context, "worker")
  }

  const intents: HistoryIntent[] = [
    { type: "CancelTimers" as const, attemptId: context.attemptId },
  ]

  const done = settle({ ...context, sequence: context.sequence + 1 }, "stopped")

  return { ...done, context: { ...done.context, stopping: true, closeAcknowledged: true }, intents }
}

const stopFinalize = (context: HistoryContext) => {
  if (context.stopping) return { context, intents: [] as const }

  return { context: { ...context, stopping: true }, intents: [] as const }
}

const finalize = (context: HistoryContext) => {
  if (!context.stopping || context.settled) return undefined

  const intents: HistoryIntent[] = [
    { type: "CancelTimers" as const, attemptId: context.attemptId },
    ...(context.attemptLive ? [{ type: "Dispose" as const, attemptId: context.attemptId }] : []),
  ]

  const done = settle(setWriterFault(context, "worker"), "stopped")

  return { ...done, context: { ...done.context, stopping: true }, intents }
}

const guardAttempt = (context: HistoryContext, event: AttemptEvent) => event.attemptId === context.attemptId && context.attemptLive

const isTimer = (value: unknown): value is HistoryTimer => value === "startup" || value === "append" || value === "backoff"

const isIntent = (value: unknown): value is HistoryIntent => {
  if (typeof value !== "object" || value === null || !("type" in value)) return false

  if (!("attemptId" in value) || typeof value.attemptId !== "number") return false

  switch (value.type) {
    case "Open":
    case "CancelTimers":
    case "Dispose":
      return true
    case "Send":
      return "command" in value && typeof value.command === "object" && value.command !== null && "_tag" in value.command
    case "StartTimer":
      return "timer" in value && isTimer(value.timer) && "durationMs" in value && typeof value.durationMs === "number"
    case "CancelTimer":
      return "timer" in value && isTimer(value.timer)
    default:
      return false
  }
}

export const intentsOf = (effects: readonly { readonly kind: string; readonly args: readonly unknown[] }[]): readonly HistoryIntent[] =>
  effects.flatMap((effect) => {
    if (effect.kind !== "action" || effect.args.length !== 1) return []
    const value = effect.args[0]

    return isIntent(value) ? [value] : []
  })

export const createHistoryMachine = (options: HistoryMachineOptions) => {
  const limits: HistoryLimits = {
    rows: options.limits?.rows ?? HISTORY_QUEUE_ROWS,
    bytes: options.limits?.bytes ?? HISTORY_QUEUE_BYTES,
    batchRows: options.limits?.batchRows ?? HISTORY_BATCH_ROWS,
    batchBytes: options.limits?.batchBytes ?? HISTORY_BATCH_BYTES,
  }

  return setup({
    schemas: {
      context: types<HistoryContext>(),
      input: types<HistoryInput>(),
      events: {
        Observe: types<ObserveEvent>(),
        Stop: types<{ readonly type: "Stop" }>(),
        WorkerReady: types<{ readonly type: "WorkerReady"; readonly attemptId: number }>(),
        Failure: types<{ readonly type: "Failure"; readonly attemptId: number; readonly kind: HistoryProblem }>(),
        Reply: types<{ readonly type: "Reply"; readonly attemptId: number; readonly reply: HistoryReply }>(),
        StartupTimeout: types<{ readonly type: "StartupTimeout"; readonly attemptId: number }>(),
        AppendTimeout: types<{ readonly type: "AppendTimeout"; readonly attemptId: number }>(),
        BackoffElapsed: types<{ readonly type: "BackoffElapsed"; readonly attemptId: number }>(),
        FinalizeTimeout: types<{ readonly type: "FinalizeTimeout"; readonly attemptId: number }>(),
        Exit: types<{ readonly type: "Exit"; readonly attemptId: number; readonly code: number }>(),
        TerminationFailed: types<{ readonly type: "TerminationFailed"; readonly attemptId: number }>(),
      },
    },
  }).createMachine({
    id: "historyProtocol",
    context: ({ input }) => ({
      lifetime: input.lifetime,
      maxAttempts: input.maxAttempts,
      limits,
      attemptId: 0,
      sequence: 1,
      buffer: [],
      bufferBytes: 0,
      diagnostics: { writer: undefined, losses: [] },
      stopping: false,
      settled: false,
      attemptLive: false,
      closeAcknowledged: false,
    }),
    initial: options.lifetime === "invocation" ? "starting" : "dormant",
    on: {
      TerminationFailed: ({ context, event }) => {
        if (event.attemptId !== context.attemptId || context.diagnostics.writer !== undefined) return undefined

        return { context: setWriterFault(context, "worker") }
      },
      FinalizeTimeout: ({ context, event }, enq) => {
        if (event.attemptId !== context.attemptId) return undefined

        const result = finalize(context)

        if (result === undefined) return undefined

        for (const intent of result.intents) enq(emit, intent)

        return { target: "#historyProtocol.stopped", context: result.context }
      },
      Exit: ({ context, event }, enq) => {
        if (event.attemptId !== context.attemptId) return undefined

        if (context.closeAcknowledged) {
          if (event.code === 0) return undefined

          return { context: setWriterFault(context, "worker") }
        }

        if (context.settled || !context.attemptLive) return undefined

        const result = fail(context, "worker")

        for (const intent of result.intents) enq(emit, intent)

        return {
          target: result.target === "backoff" ? "#historyProtocol.backoff" : "#historyProtocol.stopped",
          context: result.context,
        }
      },
    },
    states: {
      dormant: {
        on: {
          Observe: ({ context, event }) => {
            const seen = observe(context, event)

            if (seen.accepted) return { target: "starting", context: seen.context }

            return { context: seen.context }
          },
          Stop: ({ context }) => ({
            target: "stopped",
            context: { ...context, stopping: true, settled: true, attemptLive: false, buffer: [], bufferBytes: 0 },
          }),
        },
      },
      starting: {
        entry: ({ context }, enq) => {
          const begun = beginAttempt(context)
          enq(emit, { type: "Open", attemptId: begun.attemptId })
          enq(emit, { type: "StartTimer", attemptId: begun.attemptId, timer: "startup", durationMs: TIMEOUTS.startup })

          return { context: { ...context, ...begun } }
        },
        on: {
          Observe: ({ context, event }) => ({ context: observe(context, event).context }),
          Reply: ({ context, event }, enq) => {
            if (event.attemptId !== context.attemptId) return undefined

            if (HistoryReply.guards.Failed(event.reply)) {
              const result = fail(context, event.reply.kind)

              for (const intent of result.intents) enq(emit, intent)

              return { target: result.target, context: result.context }
            }

            return { context: setWriterFault(context, "worker") }
          },
          WorkerReady: ({ context, event }, enq) => {
            if (!guardAttempt(context, event)) return undefined
            enq(emit, { type: "CancelTimer", attemptId: context.attemptId, timer: "startup" })

            if (context.buffer.length > 0) {
              const next = appendIntents(context)

              for (const intent of next.intents) enq(emit, intent)

              return { target: "appending", context: next.context }
            }

            if (context.stopping) {
              const next = closeIntents(context)

              for (const intent of next.intents) enq(emit, intent)

              return { target: "closing", context: next.context }
            }

            return { target: "idle", context }
          },
          Failure: ({ context, event }, enq) => {
            if (!guardAttempt(context, event)) return undefined
            const result = fail(context, event.kind)

            for (const intent of result.intents) enq(emit, intent)

            return { target: result.target, context: result.context }
          },
          StartupTimeout: ({ context, event }, enq) => {
            if (!guardAttempt(context, event)) return undefined
            const result = fail(context, "worker")

            for (const intent of result.intents) enq(emit, intent)

            return { target: result.target, context: result.context }
          },
          Stop: ({ context }, enq) => {
            const result = stopFinalize(context)

            for (const intent of result.intents) enq(emit, intent)

            return { context: result.context }
          },
        },
      },
      idle: {
        on: {
          Observe: ({ context, event }, enq) => {
            const seen = observe(context, event)

            if (!seen.accepted) return { context: seen.context }
            const next = appendIntents(seen.context)

            for (const intent of next.intents) enq(emit, intent)

            return { target: "appending", context: next.context }
          },
          Reply: ({ context, event }, enq) => {
            if (event.attemptId !== context.attemptId) return undefined

            if (HistoryReply.guards.Failed(event.reply)) {
              const result = fail(context, event.reply.kind)

              for (const intent of result.intents) enq(emit, intent)

              return { target: result.target, context: result.context }
            }

            return { context: setWriterFault(context, "worker") }
          },
          Stop: ({ context }, enq) => {
            const stopped = stopFinalize(context)
            const close = closeIntents(stopped.context)

            for (const intent of stopped.intents) enq(emit, intent)

            for (const intent of close.intents) enq(emit, intent)

            return { target: "closing", context: close.context }
          },
          Failure: ({ context, event }, enq) => {
            if (!guardAttempt(context, event)) return undefined
            const result = fail(context, event.kind)

            for (const intent of result.intents) enq(emit, intent)

            return { target: result.target, context: result.context }
          },
        },
      },
      appending: {
        on: {
          Observe: ({ context, event }) => ({ context: observe(context, event).context }),
          Reply: ({ context, event }, enq) => {
            if (!guardAttempt(context, event)) return undefined
            const result = receiveStored(context, event)

            for (const intent of result.intents) enq(emit, intent)

            return { target: result.target, context: result.context }
          },
          AppendTimeout: ({ context, event }, enq) => {
            if (!guardAttempt(context, event)) return undefined
            const result = fail(context, "worker")

            for (const intent of result.intents) enq(emit, intent)

            return { target: result.target, context: result.context }
          },
          Failure: ({ context, event }, enq) => {
            if (!guardAttempt(context, event)) return undefined
            const result = fail(context, event.kind)

            for (const intent of result.intents) enq(emit, intent)

            return { target: result.target, context: result.context }
          },
          Stop: ({ context }, enq) => {
            const result = stopFinalize(context)

            for (const intent of result.intents) enq(emit, intent)

            return { context: result.context }
          },
        },
      },
      closing: {
        on: {
          Reply: ({ context, event }, enq) => {
            if (!guardAttempt(context, event)) return undefined
            const result = receiveClosed(context, event)

            for (const intent of result.intents) enq(emit, intent)

            return { target: result.target, context: result.context }
          },
          Failure: ({ context, event }, enq) => {
            if (!guardAttempt(context, event)) return undefined
            const result = fail(context, event.kind)

            for (const intent of result.intents) enq(emit, intent)

            return { target: result.target, context: result.context }
          },
          Stop: ({ context }, enq) => {
            const result = stopFinalize(context)

            for (const intent of result.intents) enq(emit, intent)

            return { context: result.context }
          },
        },
      },
      backoff: {
        on: {
          Observe: ({ context, event }) => ({ context: observe(context, event).context }),
          BackoffElapsed: ({ context, event }) => {
            if (event.attemptId !== context.attemptId) return undefined

            if (context.stopping || context.attemptId >= context.maxAttempts) return undefined

            return { target: "starting", context }
          },
          Stop: ({ context }, enq) => {
            enq(emit, { type: "CancelTimer", attemptId: context.attemptId, timer: "backoff" })

            return settle({ ...context, stopping: true }, "stopped")
          },
        },
      },
      stopped: {
        on: {
          Failure: ({ context, event }) => {
            if (event.attemptId !== context.attemptId || !context.closeAcknowledged) return undefined

            return { context: setWriterFault(context, "worker") }
          },
          Reply: ({ context, event }) => {
            if (event.attemptId !== context.attemptId || !context.closeAcknowledged) return undefined

            return { context: setWriterFault(context, "worker") }
          },
          Stop: ({ context }) => ({
            context: { ...context, stopping: true, settled: true, attemptLive: false, buffer: [], bufferBytes: 0 },
          }),
        },
      },
    },
  })
}

type HistoryMachine = ReturnType<typeof createHistoryMachine>

export const advanceHistory = (machine: HistoryMachine, current: SnapshotFrom<HistoryMachine>, event: HistoryEventPayload) => {
  const [next, effects] = transition(machine, current, event)
  const diagnostics = next.context.diagnostics

  return {
    next,
    intents: intentsOf(effects),
    report: current.context.diagnostics === diagnostics ? undefined : diagnostics,
  }
}
