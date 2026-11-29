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
    after.context.buffer.length !== before.context.buffer.length) {
    throw new Violation("stale event changed the current attempt")
  }

  if (intents.some((intent) => intent.type !== "Report")) throw new Violation("stale event emitted protocol effects")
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
      { type: "Reply", attemptId: attemptId - 1, reply: HistoryReply.cases.Stored.make({ sequence: current.sequence }) },
    )
  }

  const unique = new Map(values.map((value) => [JSON.stringify(value), value]))

  return [...unique.values()]
}

const keyOf = (snapshot: Snapshot, budget: Budget) => JSON.stringify({ value: snapshot.value, context: snapshot.context, budget })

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
  const seen = new Set([keyOf(initial, budget)])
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
        const key = keyOf(result.after, nextBudget)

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
  dropped: false,
  reported: undefined,
  stopping: false,
  settled: false,
  attemptLive: true,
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
            enq(emit, { type: "Send", attemptId: 1, command: HistoryCommand.cases.Close.make({ sequence: 2 }) })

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

  it("rejects a report after a settled failure", () => {
    const machine = brokenLateFinalize()
    const [initial] = initialTransition(machine)
    const [after, effects] = transition(machine, initial, { type: "FinalizeTimeout", attemptId: 1 })
    expect(after.context.settled).toBe(true)
    expect(() => checkSettledFailure(initial.context, { type: "FinalizeTimeout", attemptId: 1 }, intentsOf(effects))).toThrow(/settled failure also timed out/)
  })
})
