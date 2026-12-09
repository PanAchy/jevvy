import { expect, describe, it } from "vitest"
import * as Schema from "effect/Schema"
import { initialTransition, setup, transition, types, type SnapshotFrom } from "xstate"
import { eventBytes, projectHistory } from "../src/history.ts"
import {
  advanceHistory, createHistoryMachine, intentsOf, type HistoryContext, type HistoryDiagnostics, type HistoryEventPayload, type HistoryIntent,
} from "../src/history/history-machine.ts"
import { HistoryCommand, HistoryReply } from "../src/history/history-protocol.ts"

const event = projectHistory({ command: "synthetic", result: "explicit-ask", provider: "custom", tsMs: 0, latencyMs: null }, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa")

if (event === undefined) throw new Error("missing synthetic event")

const accepted = (): HistoryEventPayload => ({ type: "Observe", id: event.id, bytes: eventBytes(event), event })

const oversized = (): HistoryEventPayload => ({ type: "Observe", oversized: true })

const projectionFailed = (): HistoryEventPayload => ({ type: "Observe", projectionFailed: true })

type Machine = ReturnType<typeof createHistoryMachine>

type Snapshot = SnapshotFrom<Machine>

interface Budget {
  readonly observes: number
}

interface Node {
  readonly snapshot: Snapshot
  readonly ledger: Ledger
  readonly budget: Budget
  readonly path: readonly HistoryEventPayload[]
}

interface Ledger {
  readonly opened: Set<number>
  readonly closed: Set<number>
  readonly disposed: Set<number>
  readonly lastSequence: Map<number, number>
  readonly pending: Map<number, { readonly tag: string; readonly sequence: number } | undefined>
}

class Violation extends Schema.TaggedError<Violation, { readonly brand: unique symbol }>()("Violation", {
  message: Schema.String,
}) {}

const violation = (message: string) => new Violation({ message })

const emptyLedger = (): Ledger => ({
  opened: new Set(),
  closed: new Set(),
  disposed: new Set(),
  lastSequence: new Map(),
  pending: new Map(),
})

const cloneLedger = (ledger: Ledger): Ledger => ({
  opened: new Set(ledger.opened),
  closed: new Set(ledger.closed),
  disposed: new Set(ledger.disposed),
  lastSequence: new Map(ledger.lastSequence),
  pending: new Map(ledger.pending),
})

const applyIntents = (ledger: Ledger, context: HistoryContext, intents: readonly HistoryIntent[]): Ledger => {
  const next = cloneLedger(ledger)

  for (const intent of intents) {
    switch (intent.type) {
      case "Open":
        if (next.opened.has(intent.attemptId)) throw violation("attempt opened twice")
        next.opened.add(intent.attemptId)
        next.pending.set(intent.attemptId, undefined)
        break
      case "Dispose":
        next.disposed.add(intent.attemptId)
        next.pending.set(intent.attemptId, undefined)
        break
      case "Send": {
        const { attemptId, command } = intent

        if (HistoryCommand.guards.Append(command) &&
          !intents.some((value) => value.type === "StartTimer" && value.attemptId === attemptId && value.timer === "append")) {
          throw violation("append without watchdog")
        }

        if (attemptId !== context.attemptId) throw violation("send for a stale attempt")

        if (next.disposed.has(attemptId)) throw violation("send after dispose")

        if (next.pending.get(attemptId) !== undefined) throw violation("more than one command in flight")

        const last = next.lastSequence.get(attemptId) ?? 0

        if (command.sequence !== last + 1) throw violation("non-monotonic sequence")

        if (HistoryCommand.guards.Close(command)) {
          if (next.closed.has(attemptId)) throw violation("more than one close")
          next.closed.add(attemptId)
        }

        if (HistoryCommand.guards.Append(command) && next.closed.has(attemptId)) throw violation("append after close")

        next.lastSequence.set(attemptId, command.sequence)
        next.pending.set(attemptId, { tag: command._tag, sequence: command.sequence })
        break
      }

      default:
        break
    }
  }

  return next
}

const checkStale = (before: Snapshot, after: Snapshot, event: HistoryEventPayload, intents: readonly HistoryIntent[]) => {
  if (!("attemptId" in event) || event.attemptId === before.context.attemptId) return

  if (after.value !== before.value ||
    after.context.attemptId !== before.context.attemptId ||
    after.context.sequence !== before.context.sequence ||
    after.context.settled !== before.context.settled ||
    after.context.stopping !== before.context.stopping ||
    after.context.attemptLive !== before.context.attemptLive ||
    after.context.diagnostics !== before.context.diagnostics ||
    after.context.closeAcknowledged !== before.context.closeAcknowledged ||
    after.context.buffer.length !== before.context.buffer.length) {
    throw violation("stale event changed the current attempt")
  }

  if (intents.length > 0) throw violation("stale event emitted protocol effects")
}

interface SnapshotView {
  readonly value: unknown
  readonly context: HistoryContext
}

const checkReply = (before: SnapshotView, after: SnapshotView, event: HistoryEventPayload) => {
  if (event.type !== "Reply" || event.attemptId !== before.context.attemptId) return

  const current = before.context

  if (HistoryReply.guards.Stored(event.reply)) {
    if (before.value === "appending" && event.reply.sequence !== current.sequence) {
      if (after.context.sequence !== current.sequence) throw violation("wrong Stored sequence advanced the attempt")

      if (after.context.attemptLive) throw violation("wrong Stored sequence kept the attempt live")
    } else if (before.value === "appending" && after.context.sequence !== current.sequence + 1) {
      throw violation("matching Stored did not advance the sequence")
    } else if (before.value !== "appending" && after.context.sequence !== current.sequence) {
      throw violation("unsolicited Stored advanced the sequence")
    }
  }

  if (HistoryReply.guards.Closed(event.reply)) {
    if (before.value === "closing" && event.reply.sequence === current.sequence) {
      if (!after.context.closeAcknowledged || !after.context.settled) throw violation("matching Closed did not settle")
    } else if (after.context.closeAcknowledged && !current.closeAcknowledged) {
      throw violation("unsolicited Closed acknowledged the close")
    }
  }
}

const checkExit = (before: SnapshotView, after: SnapshotView, event: HistoryEventPayload, intents: readonly HistoryIntent[]) => {
  if (event.type !== "Exit" || event.attemptId !== before.context.attemptId) return

  const current = before.context

  if (current.closeAcknowledged && event.code === 0) {
    if (after.value !== before.value || after.context.diagnostics !== current.diagnostics) throw violation("normal exit after close changed the attempt")

    if (intents.length > 0) throw violation("normal exit after close emitted effects")

    return
  }

  if (current.closeAcknowledged) {
    if (after.context.diagnostics.writer !== "worker") throw violation("abnormal exit after close was not reported")

    return
  }

  if (current.settled || !current.attemptLive) {
    if (after.value !== before.value || intents.length > 0) throw violation("owner termination changed the attempt")

    return
  }

  if (after.context.attemptLive) throw violation("active exit kept the attempt live")
}

const checkAdmission = (before: SnapshotView, after: SnapshotView, event: HistoryEventPayload, intents: readonly HistoryIntent[]) => {
  if (event.type !== "Observe" || before.value !== "stopped") return

  if (after.context.buffer.length !== before.context.buffer.length ||
    after.context.diagnostics !== before.context.diagnostics ||
    intents.length > 0) {
    throw violation("terminal admission changed history")
  }
}

const checkSettledFailure = (context: Pick<HistoryContext, "stopping" | "settled">, event: HistoryEventPayload, report: HistoryDiagnostics | undefined) => {
  if (event.type !== "FinalizeTimeout" || !context.stopping || !context.settled) return

  if (report !== undefined) throw violation("settled failure also timed out")
}

const clearReply = (ledger: Ledger, before: Snapshot, event: HistoryEventPayload): Ledger => {
  if (event.type !== "Reply" || event.attemptId !== before.context.attemptId) return ledger
  const next = cloneLedger(ledger)
  next.pending.set(event.attemptId, undefined)

  return next
}

const record = (machine: Machine, before: Snapshot, event: HistoryEventPayload, ledger: Ledger) => {
  const { next: after, intents, report } = advanceHistory(machine, before, event)
  checkStale(before, after, event, intents)
  checkReply(before, after, event)
  checkExit(before, after, event, intents)
  checkAdmission(before, after, event, intents)
  checkSettledFailure(before.context, event, report)

  return { after, intents, report, ledger: applyIntents(clearReply(ledger, before, event), before.context, intents) }
}

const candidates = (snapshot: Snapshot, budget: Budget): readonly HistoryEventPayload[] => {
  const current = snapshot.context
  const attemptId = current.attemptId
  const values: HistoryEventPayload[] = [{ type: "Stop" }]

  if (budget.observes > 0 && !current.stopping) {
    values.push(accepted(), oversized(), projectionFailed())
  }

  if (current.attemptLive) {
    values.push(
      { type: "WorkerReady", attemptId },
      { type: "Failure", attemptId, kind: "busy" },
      { type: "Failure", attemptId, kind: "worker" },
    )
  }

  if (snapshot.value === "starting" || snapshot.value === "idle" || snapshot.value === "stopped") {
    values.push(
      { type: "Reply", attemptId, reply: HistoryReply.cases.Stored.make({ sequence: current.sequence }) },
      { type: "Reply", attemptId, reply: HistoryReply.cases.Closed.make({ sequence: current.sequence }) },
      { type: "Reply", attemptId, reply: HistoryReply.cases.Failed.make({ kind: "busy" }) },
      { type: "Exit", attemptId, code: 0 },
      { type: "Exit", attemptId, code: 23 },
    )
  }

  if (snapshot.value === "starting") values.push({ type: "StartupTimeout", attemptId })

  if (snapshot.value === "appending") {
    values.push(
      { type: "AppendTimeout", attemptId },
      { type: "Reply", attemptId, reply: HistoryReply.cases.Stored.make({ sequence: current.sequence }) },
      { type: "Reply", attemptId, reply: HistoryReply.cases.Stored.make({ sequence: current.sequence + 1 }) },
      ...(current.sequence > 1 ? [{ type: "Reply" as const, attemptId, reply: HistoryReply.cases.Stored.make({ sequence: current.sequence - 1 }) }] : []),
      { type: "Reply", attemptId, reply: HistoryReply.cases.Closed.make({ sequence: current.sequence }) },
      { type: "Reply", attemptId, reply: HistoryReply.cases.Failed.make({ kind: "busy" }) },
    )
  }

  if (snapshot.value === "closing") {
    values.push(
      { type: "Reply", attemptId, reply: HistoryReply.cases.Closed.make({ sequence: current.sequence }) },
      { type: "Reply", attemptId, reply: HistoryReply.cases.Closed.make({ sequence: current.sequence + 1 }) },
      { type: "Reply", attemptId, reply: HistoryReply.cases.Stored.make({ sequence: current.sequence }) },
      { type: "Reply", attemptId, reply: HistoryReply.cases.Failed.make({ kind: "busy" }) },
    )
  }

  if (snapshot.value === "backoff") values.push({ type: "BackoffElapsed", attemptId })

  if (current.stopping) {
    values.push(
      { type: "FinalizeTimeout", attemptId },
      { type: "BackoffElapsed", attemptId },
      { type: "Stop" },
    )
  }

  if (attemptId > 0) {
    values.push(
      { type: "WorkerReady", attemptId: attemptId - 1 },
      { type: "Failure", attemptId: attemptId - 1, kind: "busy" },
      { type: "StartupTimeout", attemptId: attemptId - 1 },
      { type: "AppendTimeout", attemptId: attemptId - 1 },
      { type: "BackoffElapsed", attemptId: attemptId - 1 },
      { type: "FinalizeTimeout", attemptId: attemptId - 1 },
      { type: "TerminationFailed", attemptId: attemptId - 1 },
      { type: "Exit", attemptId: attemptId - 1, code: 0 },
      { type: "Exit", attemptId: attemptId - 1, code: 23 },
      { type: "Reply", attemptId: attemptId - 1, reply: HistoryReply.cases.Stored.make({ sequence: current.sequence }) },
    )
  }

  const unique = new Map(values.map((value) => [JSON.stringify(value), value]))

  return [...unique.values()]
}

const ledgerKey = (ledger: Ledger) => JSON.stringify({
  opened: [...ledger.opened].sort((left, right) => left - right),
  closed: [...ledger.closed].sort((left, right) => left - right),
  disposed: [...ledger.disposed].sort((left, right) => left - right),
  lastSequence: [...ledger.lastSequence].sort(([left], [right]) => left - right),
  pending: [...ledger.pending].sort(([left], [right]) => left - right),
})

const keyOf = (snapshot: Snapshot, budget: Budget, ledger: Ledger) => JSON.stringify({
  value: snapshot.value, context: snapshot.context, budget, ledger: ledgerKey(ledger),
})

const explore = (lifetime: "invocation" | "host") => {
  const machine = createHistoryMachine({ lifetime, limits: { rows: 2, bytes: 4096, batchRows: 1, batchBytes: 4096 } })
  const [initial, effects] = initialTransition(machine, { lifetime, maxAttempts: 2 })
  const budget: Budget = { observes: 2 }

  const start: Node = {
    snapshot: initial,
    ledger: applyIntents(emptyLedger(), initial.context, intentsOf(effects)),
    budget,
    path: [],
  }

  const queue = [start]
  const seen = new Set([keyOf(initial, budget, start.ledger)])
  const states = new Set<string>([String(initial.value)])
  let explored = 0
  let transitions = 0

  while (queue.length > 0) {
    if (explored >= 20_000) throw violation("exploration limit reached")
    const node = queue.shift()

    if (node === undefined) break

    explored++

    for (const candidate of candidates(node.snapshot, node.budget)) {
      const path = [...node.path, candidate]

      try {
        const result = record(machine, node.snapshot, candidate, node.ledger)
        const nextBudget = { observes: candidate.type === "Observe" ? node.budget.observes - 1 : node.budget.observes }
        const key = keyOf(result.after, nextBudget, result.ledger)

        transitions++
        states.add(String(result.after.value))

        if (seen.has(key)) continue
        seen.add(key)
        queue.push({ snapshot: result.after, ledger: result.ledger, budget: nextBudget, path })
      } catch (error) {
        if (Schema.is(Violation)(error)) throw violation(`${error.message} at ${JSON.stringify(path)}`)
        throw error
      }
    }
  }

  return { explored, transitions, states: [...states].sort() }
}

const baseContext = (): HistoryContext => ({
  lifetime: "invocation",
  maxAttempts: 2,
  limits: { rows: 2, bytes: 4096, batchRows: 1, batchBytes: 4096 },
  attemptId: 1,
  sequence: 1,
  buffer: [],
  bufferBytes: 0,
  diagnostics: { writer: undefined, losses: [] },
  stopping: false,
  settled: false,
  attemptLive: true,
  closeAcknowledged: false,
})

const brokenCloseInFlight = () => {
  const emit = (_intent: HistoryIntent): void => {}

  return setup({
    schemas: { context: types<HistoryContext>(), events: { GO: types<{ readonly type: "GO" }>() } },
  }).createMachine({
    context: baseContext(),
    initial: "appending",
    states: {
      appending: {
        on: {
          GO: ({ context }, enq) => {
            enq(emit, { type: "Send", attemptId: 1, command: HistoryCommand.cases.Append.make({ sequence: 1, events: [event] }) })
            enq(emit, { type: "StartTimer", attemptId: 1, timer: "append", durationMs: 5000 })
            enq(emit, { type: "Send", attemptId: 1, command: HistoryCommand.cases.Close.make({ sequence: 2 }) })

            return { context }
          },
        },
      },
    },
  })
}

const brokenOutOfOrderAck = () => setup({
  schemas: {
    context: types<HistoryContext>(),
    events: { Reply: types<{ readonly type: "Reply"; readonly attemptId: number; readonly reply: HistoryReply }>() },
  },
}).createMachine({
  context: baseContext(),
  initial: "appending",
  states: {
    appending: {
      on: {
        Reply: ({ context }) => ({ context: { ...context, sequence: context.sequence + 1 } }),
      },
    },
  },
})

const brokenAppendWatchdog = () => {
  const emit = (_intent: HistoryIntent): void => {}

  return setup({
    schemas: { context: types<HistoryContext>(), events: { GO: types<{ readonly type: "GO" }>() } },
  }).createMachine({
    context: baseContext(),
    initial: "appending",
    states: {
      appending: {
        on: {
          GO: ({ context }, enq) => {
            enq(emit, { type: "Send", attemptId: 1, command: HistoryCommand.cases.Append.make({ sequence: 1, events: [event] }) })

            return { context }
          },
        },
      },
    },
  })
}

const hostInBackoff = () => {
  const machine = createHistoryMachine({ lifetime: "host", limits: { rows: 1 } })
  const [initial] = initialTransition(machine, { lifetime: "host", maxAttempts: 3 })
  const starting = advanceHistory(machine, initial, accepted()).next
  const appending = advanceHistory(machine, starting, { type: "WorkerReady", attemptId: 1 }).next
  const failed = advanceHistory(machine, appending, { type: "Failure", attemptId: 1, kind: "busy" })

  return { machine, failed }
}

describe("history protocol machine", () => {
  it.each(["invocation", "host"] as const)("explores bounded %s snapshots without a protocol violation", (lifetime) => {
    const result = explore(lifetime)

    const expected = lifetime === "invocation"
      ? ["starting", "idle", "appending", "closing", "stopped"]
      : ["dormant", "starting", "idle", "appending", "closing", "backoff", "stopped"]

    expect(result.explored).toBeGreaterThan(0)
    expect(result.transitions).toBeGreaterThan(0)
    expect(result.states).toEqual([...expected].sort())
  })

  it("rejects a transition that closes while an append is in flight", () => {
    const machine = brokenCloseInFlight()
    const [initial] = initialTransition(machine)
    const [, effects] = transition(machine, initial, { type: "GO" })
    expect(() => applyIntents(emptyLedger(), initial.context, intentsOf(effects))).toThrow(/more than one command in flight/)
  })

  it("rejects a wrong-sequence Stored that advances the attempt", () => {
    const machine = brokenOutOfOrderAck()
    const [initial] = initialTransition(machine)

    const event: HistoryEventPayload = {
      type: "Reply",
      attemptId: 1,
      reply: HistoryReply.cases.Stored.make({ sequence: 2 }),
    }

    const [after] = transition(machine, initial, event)

    expect(() => checkReply(initial, after, event)).toThrow(/wrong Stored sequence advanced/)
  })

  it("rejects an append without its watchdog", () => {
    const machine = brokenAppendWatchdog()
    const [initial] = initialTransition(machine)
    const [, effects] = transition(machine, initial, { type: "GO" })

    expect(() => applyIntents(emptyLedger(), initial.context, intentsOf(effects))).toThrow(/append without watchdog/)
  })

  it("ignores observations after terminal settlement", () => {
    const machine = createHistoryMachine({ lifetime: "invocation", limits: { rows: 2, bytes: 4096, batchRows: 1, batchBytes: 4096 } })
    const [initial] = initialTransition(machine, { lifetime: "invocation", maxAttempts: 2 })
    const [stopped] = transition(machine, initial, { type: "Failure", attemptId: 1, kind: "busy" })

    expect(stopped.value).toBe("stopped")

    const update = record(machine, stopped, accepted(), emptyLedger())

    expect(update.after.context.buffer).toHaveLength(0)
    expect(update.intents).toHaveLength(0)
  })

  it("rejects a report after a settled failure", () => {
    const settled = { stopping: true, settled: true }
    const report = { writer: "worker", losses: [] } satisfies HistoryDiagnostics
    expect(() => checkSettledFailure(settled, { type: "FinalizeTimeout", attemptId: 1 }, report)).toThrow(/settled failure also timed out/)
  })

  it("retains known losses and reports repeated writer faults after confirmed recovery", () => {
    const { machine, failed } = hostInBackoff()
    expect(failed.report).toEqual({ writer: "busy", losses: [] })
    const buffering = advanceHistory(machine, failed.next, accepted()).next
    const overflow = advanceHistory(machine, buffering, accepted())
    expect(overflow.report).toEqual({ writer: "busy", losses: ["overflow"] })

    const starting = advanceHistory(machine, overflow.next, { type: "BackoffElapsed", attemptId: 1 }).next
    const ready = advanceHistory(machine, starting, { type: "WorkerReady", attemptId: 2 })
    expect(ready.report).toBeUndefined()
    expect(ready.next.context.diagnostics.writer).toBe("busy")
    const wrong = HistoryReply.cases.Stored.make({ sequence: 2 })
    expect(advanceHistory(machine, ready.next, { type: "Reply", attemptId: 2, reply: wrong }).report)
      .toEqual({ writer: "worker", losses: ["overflow"] })
    const rejected = HistoryReply.cases.Failed.make({ kind: "oversized" })
    expect(advanceHistory(machine, ready.next, { type: "Reply", attemptId: 2, reply: rejected }).report)
      .toEqual({ writer: "oversized", losses: ["overflow", "oversized"] })
    const stored = HistoryReply.cases.Stored.make({ sequence: 1 })
    const stale = advanceHistory(machine, ready.next, { type: "Reply", attemptId: 1, reply: stored })
    expect(stale.report).toBeUndefined()
    const recovered = advanceHistory(machine, stale.next, { type: "Reply", attemptId: 2, reply: stored })
    expect(recovered.report).toEqual({ writer: undefined, losses: ["overflow"] })
    const cleanup = advanceHistory(machine, recovered.next, { type: "TerminationFailed", attemptId: 1 })
    expect(cleanup.report).toBeUndefined()
    const repeated = advanceHistory(machine, cleanup.next, { type: "Failure", attemptId: 2, kind: "busy" })
    expect(repeated.report).toEqual({ writer: "busy", losses: ["overflow"] })
  })

  it.each([false, true])("stops immediately during backoff with queued observations: %s", (queued) => {
    const { machine, failed } = hostInBackoff()
    const cleanup = advanceHistory(machine, failed.next, { type: "TerminationFailed", attemptId: 1 })
    expect(cleanup.report).toBeUndefined()
    const current = queued ? advanceHistory(machine, cleanup.next, accepted()).next : cleanup.next
    const stopped = advanceHistory(machine, current, { type: "Stop" })
    expect(stopped.next.context.settled).toBe(true)
    expect(stopped.next.context.buffer).toHaveLength(0)
    expect(stopped.intents).toEqual([{ type: "CancelTimer", attemptId: 1, timer: "backoff" }])
    expect(stopped.next.context.diagnostics).toEqual({ writer: "busy", losses: queued ? ["undrained"] : [] })
    expect(advanceHistory(machine, stopped.next, { type: "FinalizeTimeout", attemptId: 1 }).report).toBeUndefined()
  })
})
