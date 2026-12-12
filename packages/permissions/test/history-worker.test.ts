import { describe, expect, it } from "@effect/vitest"
import { Worker } from "node:worker_threads"
import { spawn } from "node:child_process"
import { once } from "node:events"
import { randomUUID } from "node:crypto"
import { DatabaseSync } from "node:sqlite"
import * as Effect from "effect/Effect"
import * as Option from "effect/Option"
import * as Queue from "effect/Queue"
import * as Schema from "effect/Schema"
import { projectHistory } from "../src/history.ts"
import { prepareHistoryStore } from "../src/history/history-files.ts"
import { HistoryCommand, HistoryReply } from "../src/history/history-protocol.ts"
import { withHistoryFixture as fixture } from "./history-fixture.ts"

const decodeFrame = Schema.decodeUnknownEffect(Schema.Union([
  Schema.Tuple([Schema.Literal(0)]),
  Schema.Tuple([Schema.Literal(1), HistoryReply]),
]), { onExcessProperty: "error" })

const start = (configPath: string) => Effect.gen(function*() {
  const messages = yield* Queue.unbounded<unknown>()
  const worker = yield* Effect.acquireRelease(
    Effect.sync(() => new Worker(new URL("../src/history/history-worker.ts", import.meta.url), { workerData: { configPath } })),
    (worker) => Effect.promise(() => worker.terminate()),
  )

  worker.on("message", (message) => { Queue.offerUnsafe(messages, message) })
  const receive = Queue.take(messages).pipe(Effect.flatMap(decodeFrame), Effect.map((frame) => frame[0] === 0 ? "ready" as const : frame[1]))

  return {
    send: (command: HistoryCommand) => worker.postMessage([0, command]),
    receive,
    expectReply: (expected: "ready" | HistoryReply) => receive.pipe(Effect.map((reply) => { expect(reply).toEqual(expected) })),
  }
})

const holdTransaction = (filename: string) => Effect.gen(function*() {
  const child = yield* Effect.acquireRelease(
    Effect.sync(() => spawn(process.execPath, ["--input-type=module", "-e", `
      import { DatabaseSync } from "node:sqlite"
      const db = new DatabaseSync(process.argv[1])
      db.exec("BEGIN IMMEDIATE")
      console.log("held")
      process.stdin.once("data", () => {
        db.exec("COMMIT")
        db.close()
      })
    `, filename])),
    (child) => Effect.sync(() => { if (child.exitCode === null && child.signalCode === null) child.kill("SIGKILL") }),
  )
  const [signal] = yield* Effect.promise(() => once(child.stdout, "data"))
  expect(String(signal)).toBe("held\n")

  const release = Effect.gen(function*() {
    expect(child.exitCode).toBeNull()
    expect(child.signalCode).toBeNull()
    const exited = once(child, "exit")
    child.stdin.end("release\n")
    const result = yield* Effect.promise(() => exited)
    expect(result).toEqual([0, null])
  })

  return { release }
})

const entry = () => {
  const event = projectHistory({ command: "printf 'synthetic-🔐'; echo '$(untrusted)'", result: "explicit-ask", provider: "custom", tsMs: 0, latencyMs: null }, randomUUID())

  if (event === undefined) throw new Error("invalid synthetic event")

  return event
}

describe.skipIf(process.platform === "win32")("native history workers", () => {
  it.effect("initializes concurrently, inserts duplicate ids once, and acknowledges scoped close", () => fixture(({ paths, root }) => Effect.scoped(Effect.gen(function*() {
    const first = yield* start(paths.join(root, "jevvy.jsonc"))
    const second = yield* start(paths.join(root, "jevvy.jsonc"))
    yield* first.expectReply("ready")
    yield* second.expectReply("ready")
    const event = entry()
    first.send(HistoryCommand.cases.Append.make({ sequence: 1, events: [event] }))
    second.send(HistoryCommand.cases.Append.make({ sequence: 1, events: [event] }))
    yield* first.expectReply(HistoryReply.cases.Stored.make({ sequence: 1 }))
    yield* second.expectReply(HistoryReply.cases.Stored.make({ sequence: 1 }))
    const db = new DatabaseSync(paths.join(root, "metrics", "history.sqlite"), { readOnly: true })

    try {
      expect(db.prepare("SELECT count(*) AS count, command FROM events").get()).toMatchObject({ count: 1, command: event.command })
    } finally { db.close() }

    first.send(HistoryCommand.cases.Close.make({ sequence: 2 }))
    second.send(HistoryCommand.cases.Close.make({ sequence: 2 }))
    yield* first.expectReply(HistoryReply.cases.Closed.make({ sequence: 2 }))
    yield* second.expectReply(HistoryReply.cases.Closed.make({ sequence: 2 }))
  }))))

  it.effect("recovers a genuine private hot rollback journal after a killed writer", () => fixture(({ fs, paths, root }) => Effect.gen(function*() {
    const event = entry()
    yield* Effect.scoped(Effect.gen(function*() {
      const worker = yield* start(paths.join(root, "jevvy.jsonc"))
      yield* worker.expectReply("ready")
      worker.send(HistoryCommand.cases.Append.make({ sequence: 1, events: [event] }))
      yield* worker.expectReply(HistoryReply.cases.Stored.make({ sequence: 1 }))
      worker.send(HistoryCommand.cases.Close.make({ sequence: 2 }))
      yield* worker.expectReply(HistoryReply.cases.Closed.make({ sequence: 2 }))
    }))
    const filename = paths.join(root, "metrics", "history.sqlite")
    yield* Effect.acquireUseRelease(
      Effect.sync(() => spawn(process.execPath, ["--input-type=module", "-e", `import { DatabaseSync } from 'node:sqlite'; const db = new DatabaseSync(${JSON.stringify(filename)}); db.exec('PRAGMA cache_size=1; BEGIN IMMEDIATE'); db.prepare('UPDATE events SET command=?').run('synthetic-uncommitted-'+'z'.repeat(30000)); console.log('hot'); setInterval(()=>{},1000)`], { stdio: ["ignore", "pipe", "pipe"] })),
      (child) => Effect.gen(function*() {
        const stdout = child.stdout

        if (stdout === null) return yield* Effect.die(new Error("missing child stdout"))
        yield* Effect.promise(() => once(stdout, "data"))
        expect((yield* fs.lstat(`${filename}-journal`)).mode & 0o777).toBe(0o600)
        yield* Effect.sync(() => child.kill("SIGKILL"))
        yield* Effect.promise(() => once(child, "exit"))
      }),
      (child) => Effect.sync(() => { if (child.exitCode === null && child.signalCode === null) child.kill("SIGKILL") }),
    )
    yield* Effect.scoped(Effect.gen(function*() {
      const worker = yield* start(paths.join(root, "jevvy.jsonc"))
      yield* worker.expectReply("ready")
      worker.send(HistoryCommand.cases.Close.make({ sequence: 1 }))
      yield* worker.expectReply(HistoryReply.cases.Closed.make({ sequence: 1 }))
    }))
    const db = new DatabaseSync(filename, { readOnly: true })

    try {
      expect(db.prepare("SELECT command FROM events").get()).toMatchObject({ command: event.command })
      expect(db.prepare("PRAGMA quick_check").get()).toMatchObject({ quick_check: "ok" })
    } finally { db.close() }
  })))

  it.live.each(["startup", "append"] as const)("stores a row after brief contention during %s", (stage) => fixture(({ paths, root }) => Effect.gen(function*() {
    const configPath = paths.join(root, "jevvy.jsonc")
    const { filename } = yield* prepareHistoryStore(configPath)
    const startupLock = stage === "startup" ? yield* holdTransaction(filename) : undefined
    const worker = yield* start(configPath)
    yield* worker.expectReply("ready")

    if (stage === "append") {
      worker.send(HistoryCommand.cases.Append.make({ sequence: 1, events: [entry()] }))
      yield* worker.expectReply(HistoryReply.cases.Stored.make({ sequence: 1 }))
    }

    const { release } = startupLock ?? (yield* holdTransaction(filename))
    const sequence = stage === "startup" ? 1 : 2
    const event = entry()
    worker.send(HistoryCommand.cases.Append.make({ sequence, events: [event] }))
    const early = yield* worker.receive.pipe(Effect.timeoutOption("650 millis"))
    expect(early).toEqual(Option.none())
    yield* release
    yield* worker.expectReply(HistoryReply.cases.Stored.make({ sequence }))
    worker.send(HistoryCommand.cases.Close.make({ sequence: sequence + 1 }))
    yield* worker.expectReply(HistoryReply.cases.Closed.make({ sequence: sequence + 1 }))

    const db = new DatabaseSync(filename, { readOnly: true })

    try {
      expect(db.prepare("SELECT id FROM events WHERE id = ?").get(event.id)).toMatchObject({ id: event.id })
    } finally { db.close() }
  })))

  it.live("reports busy if the sibling never releases its transaction", () => fixture(({ paths, root }) => Effect.gen(function*() {
    const configPath = paths.join(root, "jevvy.jsonc")
    const { filename } = yield* prepareHistoryStore(configPath)
    const { release } = yield* holdTransaction(filename)
    const worker = yield* start(configPath)
    yield* worker.expectReply("ready")
    worker.send(HistoryCommand.cases.Append.make({ sequence: 1, events: [entry()] }))
    yield* worker.expectReply(HistoryReply.cases.Failed.make({ kind: "busy" }))
    yield* release
  })))

  it.effect("stores distinct appends from eight concurrent writers", () => fixture(({ paths, root }) => Effect.gen(function*() {
    const configPath = paths.join(root, "jevvy.jsonc")
    const workers = yield* Effect.all(Array.from({ length: 8 }, () => start(configPath)), { concurrency: "unbounded" })

    for (const worker of workers) yield* worker.expectReply("ready")
    for (const worker of workers) worker.send(HistoryCommand.cases.Append.make({ sequence: 1, events: [entry()] }))
    for (const worker of workers) yield* worker.expectReply(HistoryReply.cases.Stored.make({ sequence: 1 }))
    const db = new DatabaseSync(paths.join(root, "metrics", "history.sqlite"), { readOnly: true })

    try {
      expect(db.prepare("SELECT count(*) AS count FROM events").get()).toMatchObject({ count: workers.length })
      expect(db.prepare("PRAGMA quick_check").get()).toMatchObject({ quick_check: "ok" })
    } finally { db.close() }
  })))
})
