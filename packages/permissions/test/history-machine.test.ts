import { expect, describe, it } from "vitest"
import { initialTransition, setup, transition, types, type SnapshotFrom } from "xstate"
import { eventBytes, projectHistory, type HistoryProblem } from "../src/history.ts"
import {
  createHistoryMachine, intentsOf, type HistoryContext, type HistoryEventPayload, type HistoryIntent,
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
  lastReport: HistoryProblem | undefined
}

class Violation extends Error {
  readonly rule: string

  constructor(rule: string) {
    super(rule)
    this.rule = rule
  }
}

const emptyLedger = (): Ledger => ({
  opened: new Set(),
  closed: new Set(),
  disposed: new Set(),
  lastSequence: new Map(),
  pending: new Map(),
  lastReport: undefined,
})

const cloneLedger = (ledger: Ledger): Ledger => ({
  opened: new Set(ledger.opened),
  closed: new Set(ledger.closed),
  disposed: new Set(ledger.disposed),
  lastSequence: new Map(ledger.lastSequence),
  pending: new Map(ledger.pending),
  lastReport: ledger.lastReport,
})

const applyIntents = (ledger: Ledger, context: HistoryContext, intents: readonly HistoryIntent[]): Ledger => {
  const next = cloneLedger(ledger)

  for (const intent of intents) {
    switch (intent.type) {
      case "Open":
        if (next.opened.has(intent.attemptId)) throw new Violation("attempt opened twice")
        next.opened.add(intent.attemptId)
        next.pending.set(intent.attemptId, undefined)
        break
      case "Report":
        if (next.lastReport === intent.problem) throw new Violation("duplicate report")
        next.lastReport = intent.problem
        break
      case "Dispose":
        next.disposed.add(intent.attemptId)
        next.pending.set(intent.attemptId, undefined)
        break
      case "Send": {
        const { attemptId, command } = intent

        if (HistoryCommand.guards.Append(command) &&
          !intents.some((value) => value.type === "StartTimer" && value.attemptId === attemptId && value.timer === "append")) {
          throw new Violation("append without watchdog")
        }

        if (attemptId !== context.attemptId) throw new Violation("send for a stale attempt")

        if (next.disposed.has(attemptId)) throw new Violation("send after dispose")

        if (next.pending.get(attemptId) !== undefined) throw new Violation("more than one command in flight")

        const last = next.lastSequence.get(attemptId) ?? 0

        if (command.sequence !== last + 1) throw new Violation("non-monotonic sequence")

        if (HistoryCommand.guards.Close(command)) {
          if (next.closed.has(attemptId)) throw new Violation("more than one close")
          next.closed.add(attemptId)
        }

        if (HistoryCommand.guards.Append(command) && next.closed.has(attemptId)) throw new Violation("append after close")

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
    after.context.reported !== before.context.reported ||
    after.context.closeAcknowledged !== before.context.closeAcknowledged ||
    after.context.buffer.length !== before.context.buffer.length) {
    throw new Violation("stale event changed the current attempt")
  }

  if (intents.some((intent) => intent.type !== "Report")) throw new Violation("stale event emitted protocol effects")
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
      if (after.context.sequence !== current.sequence) throw new Violation("wrong Stored sequence advanced the attempt")

      if (after.context.attemptLive) throw new Violation("wrong Stored sequence kept the attempt live")
    } else if (before.value === "appending" && after.context.sequence !== current.sequence + 1) {
      throw new Violation("matching Stored did not advance the sequence")
    } else if (before.value !== "appending" && after.context.sequence !== current.sequence) {
      throw new Violation("unsolicited Stored advanced the sequence")
    }
  }

  if (HistoryReply.guards.Closed(event.reply)) {
    if (before.value === "closing" && event.reply.sequence === current.sequence) {
      if (!after.context.closeAcknowledged || !after.context.settled) throw new Violation("matching Closed did not settle")
    } else if (after.context.closeAcknowledged && !current.closeAcknowledged) {
      throw new Violation("unsolicited Closed acknowledged the close")
    }
  }
}

const checkExit = (before: SnapshotView, after: SnapshotView, event: HistoryEventPayload, intents: readonly HistoryIntent[]) => {
  if (event.type !== "Exit" || event.attemptId !== before.context.attemptId) return

  const current = before.context

  if (current.closeAcknowledged && event.code === 0) {
    if (after.value !== before.value || after.context.reported !== current.reported) throw new Violation("normal exit after close changed the attempt")

    if (intents.length > 0) throw new Violation("normal exit after close emitted effects")

    return
  }

  if (current.closeAcknowledged) {
    if (after.context.reported !== "worker") throw new Violation("abnormal exit after close was not reported")

    return
  }

  if (current.settled || !current.attemptLive) {
    if (after.value !== before.value || intents.length > 0) throw new Violation("owner termination changed the attempt")

    return
  }

  if (after.context.attemptLive) throw new Violation("active exit kept the attempt live")
}

const checkAdmission = (before: SnapshotView, after: SnapshotView, event: HistoryEventPayload, intents: readonly HistoryIntent[]) => {
  if (event.type !== "Observe" || before.value !== "stopped") return

  if (after.context.buffer.length !== before.context.buffer.length ||
    after.context.reported !== before.context.reported ||
    intents.length > 0) {
    throw new Violation("terminal admission changed history")
  }
}

const checkSettledFailure = (context: Pick<HistoryContext, "stopping" | "settled">, event: HistoryEventPayload, intents: readonly HistoryIntent[]) => {
  if (event.type !== "FinalizeTimeout" || !context.stopping || !context.settled) return

  if (intents.some((intent) => intent.type === "Report")) throw new Violation("settled failure also timed out")
}

const clearReply = (ledger: Ledger, before: Snapshot, event: HistoryEventPayload): Ledger => {
  if (event.type !== "Reply" || event.attemptId !== before.context.attemptId) return ledger
  const next = cloneLedger(ledger)
  next.pending.set(event.attemptId, undefined)

  return next
}

const record = (machine: Machine, before: Snapshot, event: HistoryEventPayload, ledger: Ledger) => {
  const [after, effects] = transition(machine, before, event)
  const intents = intentsOf(effects)
  checkStale(before, after, event, intents)
  checkReply(before, after, event)
  checkExit(before, after, event, intents)
  checkAdmission(before, after, event, intents)
  checkSettledFailure(before.context, event, intents)

  return { after, intents, ledger: applyIntents(clearReply(ledger, before, event), before.context, intents) }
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
  lastReport: ledger.lastReport ?? null,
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
    if (explored >= 20_000) throw new Violation("exploration limit reached")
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
        if (error instanceof Violation) throw new Violation(`${error.rule} at ${JSON.stringify(path)}`)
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
  reported: undefined,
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

const brokenLateFinalize = () => {
  const emit = (_intent: HistoryIntent): void => {}

  return setup({
    schemas: { context: types<HistoryContext>(), events: { FinalizeTimeout: types<{ readonly type: "FinalizeTimeout"; readonly attemptId: number }>() } },
  }).createMachine({
    context: { ...baseContext(), stopping: true, settled: true, attemptLive: false },
    initial: "stopped",
    states: {
      stopped: {
        on: {
          FinalizeTimeout: ({ context }, enq) => {
            enq(emit, { type: "Report", problem: "worker" })

            return { context }
          },
        },
      },
    },
  })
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
    const machine = brokenLateFinalize()
    const [initial] = initialTransition(machine)
    const [after, effects] = transition(machine, initial, { type: "FinalizeTimeout", attemptId: 1 })
    expect(after.context.settled).toBe(true)
    expect(() => checkSettledFailure(initial.context, { type: "FinalizeTimeout", attemptId: 1 }, intentsOf(effects))).toThrow(/settled failure also timed out/)
  })
})
