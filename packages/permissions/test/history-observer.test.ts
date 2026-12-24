import { Worker } from "node:worker_threads"
import { DatabaseSync } from "node:sqlite"
import { describe, expect, it } from "@effect/vitest"
import * as Deferred from "effect/Deferred"
import * as Effect from "effect/Effect"
import * as Exit from "effect/Exit"
import * as Scope from "effect/Scope"
import * as TestClock from "effect/testing/TestClock"
import { HISTORY_BATCH_ROWS, HISTORY_QUEUE_ROWS, HistoryStorageError, projectHistory } from "../src/history.ts"
import type { HistoryEvent, HistoryObservation } from "../src/history.ts"
import { openHistoryWriter } from "../src/history/history-writer.ts"
import type { HistoryWriter } from "../src/history/history-writer.ts"
import { createHistoryObserver, immediateWaitMs } from "../src/history/observer.ts"
import { makeHistoryFixture } from "./history-fixture.ts"

const observation = (command: string): HistoryObservation => ({ command, result: "explicit-ask", provider: "custom", tsMs: 0, latencyMs: null })

const settle = TestClock.adjust("1 millis")

const setup = Effect.fn("HistoryTest.setup")(function*(write: HistoryWriter) {
  const reports: (string | undefined)[] = []
  const scope = yield* Scope.make()

  const observer = yield* createHistoryObserver({
    enabled: true, configPath: "/unused", report: (message) => { reports.push(message) }, openWriter: () => Effect.succeed(write),
  }).pipe(Scope.provide(scope))

  if (observer === undefined) return yield* Effect.die("History is off")

  return {
    reports,
    observe: (...commands: string[]) => Effect.forEach(commands, (command) => observer.observe(observation(command)), { discard: true }),
    close: Scope.close(scope, Exit.void),
  }
})

const recorder = () => {
  const batches: string[][] = []
  const add = (events: readonly HistoryEvent[]) => { batches.push(events.map(({ command }) => command)) }

  return { batches, add }
}

const many = (prefix: string, count: number) => Array.from({ length: count }, (_, index) => `${prefix}-${index}`)

describe.skipIf(process.platform === "win32")("history observer", () => {
  it.effect("sends one batch at a time, in order, without delaying reviews", () => Effect.gen(function*() {
    const { batches, add } = recorder()
    const gate = yield* Deferred.make<void>()
    const { observe, close, reports } = yield* setup((events) => Effect.sync(() => add(events)).pipe(Effect.andThen(Deferred.await(gate))))
    yield* observe("first")
    yield* settle
    yield* observe(...many("next", 20))
    yield* settle
    expect(batches).toEqual([["first"]])
    yield* Deferred.succeed(gate, undefined)
    yield* settle
    expect(batches.flat()).toEqual(["first", ...many("next", 20)])
    expect(batches[1]).toHaveLength(HISTORY_BATCH_ROWS)
    yield* close
    expect(reports).toEqual([])
  }))

  it.effect("keeps a failed batch, warns, and clears the warning once it is stored", () => Effect.gen(function*() {
    const { batches, add } = recorder()
    let failing = true
    const { observe, close, reports } = yield* setup((events) => Effect.suspend(() => {
      if (failing) return new HistoryStorageError({ kind: "busy" })
      add(events)

      return Effect.void
    }))
    yield* observe("one")
    yield* settle
    expect(reports).toEqual([expect.stringContaining("(busy)")])
    failing = false
    yield* observe("two")
    yield* TestClock.adjust("29 seconds")
    expect(batches).toEqual([])
    yield* TestClock.adjust("1 seconds")
    expect(batches).toEqual([["one", "two"]])
    expect(reports.at(-1)).toBeUndefined()
    yield* close
    expect(reports).toHaveLength(2)
  }))

  it.effect("limits what it keeps in memory, and says that reviews are missing even after recovery", () => Effect.gen(function*() {
    const { batches, add } = recorder()
    let failing = true
    const { observe, close, reports } = yield* setup((events) => Effect.suspend(() => {
      if (failing) return new HistoryStorageError({ kind: "storage" })
      add(events)

      return Effect.void
    }))
    yield* observe(...many("kept", HISTORY_QUEUE_ROWS), "lost")
    failing = false
    yield* settle
    yield* TestClock.adjust("30 seconds")
    expect(batches.flat()).toEqual(many("kept", HISTORY_QUEUE_ROWS))
    expect(reports.at(-1)).toContain("incomplete (overflow)")
    yield* close
  }))

  it.effect("stores what is waiting when the plugin stops, also during a retry delay", () => Effect.gen(function*() {
    const { batches, add } = recorder()
    let failing = true
    const { observe, close } = yield* setup((events) => Effect.suspend(() => {
      if (failing) return new HistoryStorageError({ kind: "busy" })
      add(events)

      return Effect.void
    }))
    yield* observe(...many("late", 20))
    yield* settle
    failing = false
    yield* close
    expect(batches.flat()).toEqual(many("late", 20))
    yield* observe("after")
    expect(batches.flat()).toHaveLength(20)
  }))

  it.effect("stops within a second when storage does not answer", () => Effect.gen(function*() {
    const { observe, close, reports } = yield* setup(() => Effect.never)
    yield* observe("one")
    yield* settle
    const closing = yield* close.pipe(Effect.forkChild)
    yield* TestClock.adjust("1 seconds")
    expect(closing.pollUnsafe()).toBeDefined()
    expect(reports.at(-1)).toContain("undrained")
  }))
})

it.each([[300, 5000], [8000, 1000], [9500, 0]])("a hook that ran for %s ms waits at most %s ms for the history, so Claude Code still gets its answer", (elapsedMs, waitMs) => {
  expect(immediateWaitMs(elapsedMs)).toBe(waitMs)
})

const realWorker = (configPath: string) => new Worker(new URL("../src/history/history-worker.ts", import.meta.url), { workerData: { configPath }, execArgv: ["--no-warnings"] })

const scripted = (script: string) => () => new Worker(`const { parentPort } = require("node:worker_threads"); ${script}`, { eval: true })

const event = (command: string) => {
  const projected = projectHistory(observation(command), "00000000-0000-4000-8000-000000000001")

  if (projected === undefined) throw new Error("Invalid fixture event")

  return projected
}

describe.skipIf(process.platform === "win32")("history worker", () => {
  it.live("stores batches and reports what is wrong", () => Effect.gen(function*() {
    const { fs, paths, root } = yield* makeHistoryFixture
    const write = yield* openHistoryWriter(paths.join(root, "jevvy.jsonc"), realWorker)
    yield* write([event("one")])
    const database = new DatabaseSync(paths.join(root, "metrics", "history.sqlite"), { readOnly: true })
    expect(database.prepare("SELECT command FROM events").all()).toEqual([{ command: "one" }])
    database.close()
    yield* fs.chmod(root, 0o777)
    expect(yield* write([event("two")]).pipe(Effect.flip)).toEqual(new HistoryStorageError({ kind: "unsafe-path" }))
  }).pipe(Effect.scoped))

  it.live.each([
    ["crashes", "parentPort.on('message', () => { throw new Error('crash') })"],
    ["exits", "parentPort.on('message', () => process.exit(0))"],
    ["answers nonsense", "parentPort.on('message', () => parentPort.postMessage('nonsense'))"],
    ["cannot start", "throw new Error('no start')"],
  ])("starts a new worker after one that %s", ([, script]) => Effect.gen(function*() {
    let spawned = 0
    const good = scripted("parentPort.on('message', ({ id }) => parentPort.postMessage({ id, problem: null }))")
    const write = yield* openHistoryWriter("/unused", () => spawned++ === 0 ? scripted(script)() : good())
    expect(yield* write([event("one")]).pipe(Effect.flip)).toEqual(new HistoryStorageError({ kind: "worker" }))
    yield* write([event("one")])
    expect(spawned).toBe(2)
  }).pipe(Effect.scoped))

  it.live("does not end the host when an idle worker crashes", () => Effect.gen(function*() {
    let spawned = 0
    const write = yield* openHistoryWriter("/unused", () => {
      spawned++

      return scripted("parentPort.on('message', ({ id }) => { parentPort.postMessage({ id, problem: null }); setTimeout(() => { throw new Error('idle') }, 20) })")()
    })
    yield* write([event("one")])
    yield* Effect.sleep("300 millis")
    yield* write([event("two")])
    expect(spawned).toBe(2)
  }).pipe(Effect.scoped))
})
