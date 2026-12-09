import { describe, expect, it } from "@effect/vitest"
import { Worker } from "node:worker_threads"
import { spawn } from "node:child_process"
import type { ChildProcessWithoutNullStreams } from "node:child_process"
import { once } from "node:events"
import { randomUUID } from "node:crypto"
import { DatabaseSync } from "node:sqlite"
import * as Effect from "effect/Effect"
import * as Schema from "effect/Schema"
import { projectHistory } from "../src/history.ts"
import { HistoryCommand, HistoryReply } from "../src/history/history-protocol.ts"
import { withHistoryFixture as fixture } from "./history-fixture.ts"

const receive = (worker: Worker) => Effect.gen(function*() {
  const [raw] = yield* Effect.promise(() => once(worker, "message"))

  const frame = yield* Schema.decodeUnknownEffect(Schema.Union([Schema.Tuple([Schema.Literal(0)]), Schema.Tuple([Schema.Literal(1), HistoryReply])]), { onExcessProperty: "error" })(raw)

  return frame[0] === 0 ? "ready" : frame[1]
})

const start = (configPath: string) => Effect.acquireRelease(
  Effect.sync(() => new Worker(new URL("../src/history/history-worker.ts", import.meta.url), { workerData: { configPath } })),
  (worker) => Effect.promise(() => worker.terminate()),
)

const open = (configPath: string) => Effect.acquireRelease(
  Effect.sync(() => {
    const worker = new Worker(new URL("../src/history/history-worker.ts", import.meta.url), { workerData: { configPath } })

    return { worker, inbox: listen(worker) }
  }),
  ({ worker }) => Effect.promise(() => worker.terminate()),
)

const listen = (worker: Worker) => {
  const pending: unknown[] = []
  const waiters: Array<(message: unknown) => void> = []

  worker.on("message", (message) => {
    const waiter = waiters.shift()

    if (waiter === undefined) pending.push(message)
    else waiter(message)
  })

  return {
    queued: () => pending.length,
    take: () => pending.length > 0 ? Promise.resolve(pending.shift()) : new Promise<unknown>((resolve) => { waiters.push(resolve) }),
  }
}

const decode = (raw: unknown) => Effect.gen(function*() {
  const frame = yield* Schema.decodeUnknownEffect(Schema.Union([Schema.Tuple([Schema.Literal(0)]), Schema.Tuple([Schema.Literal(1), HistoryReply])]), { onExcessProperty: "error" })(raw)

  return frame[0] === 0 ? "ready" as const : frame[1]
})

const holdTransaction = (filename: string) => Effect.acquireRelease(
  Effect.gen(function*() {
    const child = yield* Effect.sync(() => spawn(process.execPath, ["--input-type=module", "-e", `import { DatabaseSync } from 'node:sqlite'; const db = new DatabaseSync(${JSON.stringify(filename)}); db.exec('PRAGMA busy_timeout=8000'); db.exec('BEGIN IMMEDIATE'); console.log('held'); await new Promise((resolve) => process.stdin.once('data', resolve)); db.exec('COMMIT')`], { stdio: ["pipe", "pipe", "pipe"] }))
    const stdout = child.stdout

    if (stdout === null) return yield* Effect.die(new Error("missing child stdout"))
    yield* Effect.promise(() => once(stdout, "data"))

    return child
  }),
  (child) => Effect.sync(() => { if (child.exitCode === null && child.signalCode === null) child.kill("SIGKILL") }),
)

const releaseTransaction = (child: ChildProcessWithoutNullStreams) => Effect.gen(function*() {
  child.stdin.end("release\n")
  yield* Effect.promise(() => once(child, "exit"))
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
    const ready = yield* Effect.all([receive(first), receive(second)], { concurrency: "unbounded" })
    expect(ready).toEqual(["ready", "ready"])
    const event = entry()
    first.postMessage([0, HistoryCommand.cases.Append.make({ sequence: 1, events: [event] })])
    second.postMessage([0, HistoryCommand.cases.Append.make({ sequence: 1, events: [event] })])
    expect(yield* Effect.all([receive(first), receive(second)], { concurrency: "unbounded" })).toEqual([HistoryReply.cases.Stored.make({ sequence: 1 }), HistoryReply.cases.Stored.make({ sequence: 1 })])
    const db = new DatabaseSync(paths.join(root, "metrics", "history.sqlite"), { readOnly: true })

    try {
      expect(db.prepare("SELECT count(*) AS count, command FROM events").get()).toMatchObject({ count: 1, command: event.command })
    } finally { db.close() }

    first.postMessage([0, HistoryCommand.cases.Close.make({ sequence: 2 })])
    second.postMessage([0, HistoryCommand.cases.Close.make({ sequence: 2 })])
    expect(yield* Effect.all([receive(first), receive(second)], { concurrency: "unbounded" })).toEqual([HistoryReply.cases.Closed.make({ sequence: 2 }), HistoryReply.cases.Closed.make({ sequence: 2 })])
  }))))

  it.effect("recovers a genuine private hot rollback journal after a killed writer", () => fixture(({ fs, paths, root }) => Effect.gen(function*() {
    const event = entry()
    yield* Effect.scoped(Effect.gen(function*() {
      const worker = yield* start(paths.join(root, "jevvy.jsonc"))
      expect(yield* receive(worker)).toBe("ready")
      worker.postMessage([0, HistoryCommand.cases.Append.make({ sequence: 1, events: [event] })])
      expect(yield* receive(worker)).toEqual(HistoryReply.cases.Stored.make({ sequence: 1 }))
      worker.postMessage([0, HistoryCommand.cases.Close.make({ sequence: 2 })])
      expect(yield* receive(worker)).toEqual(HistoryReply.cases.Closed.make({ sequence: 2 }))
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
      expect(yield* receive(worker)).toBe("ready")
      worker.postMessage([0, HistoryCommand.cases.Close.make({ sequence: 1 })])
      expect(yield* receive(worker)).toEqual(HistoryReply.cases.Closed.make({ sequence: 1 }))
    }))
    const db = new DatabaseSync(filename, { readOnly: true })

    try {
      expect(db.prepare("SELECT command FROM events").get()).toMatchObject({ command: event.command })
      expect(db.prepare("PRAGMA quick_check").get()).toMatchObject({ quick_check: "ok" })
    } finally { db.close() }
  })))

  it.live("announces readiness while a sibling transaction still holds the database", () => fixture(({ paths, root }) => Effect.gen(function*() {
    const configPath = paths.join(root, "jevvy.jsonc")

    yield* Effect.scoped(Effect.gen(function*() {
      const worker = yield* start(configPath)
      expect(yield* receive(worker)).toBe("ready")
      worker.postMessage([0, HistoryCommand.cases.Close.make({ sequence: 1 })])
      expect(yield* receive(worker)).toEqual(HistoryReply.cases.Closed.make({ sequence: 1 }))
    }))

    const filename = paths.join(root, "metrics", "history.sqlite")
    const child = yield* holdTransaction(filename)
    const { worker, inbox } = yield* open(configPath)
    const first = yield* Effect.raceFirst(
      Effect.promise(() => inbox.take()).pipe(Effect.flatMap(decode)),
      Effect.sleep("2 seconds").pipe(Effect.as("stalled" as const)),
    )
    expect(first).toBe("ready")
    expect(child.exitCode).toBeNull()
    expect(child.signalCode).toBeNull()
    expect(inbox.queued()).toBe(0)
    yield* releaseTransaction(child)
    worker.postMessage([0, HistoryCommand.cases.Close.make({ sequence: 1 })])
    expect(yield* Effect.promise(() => inbox.take()).pipe(Effect.flatMap(decode))).toEqual(HistoryReply.cases.Closed.make({ sequence: 1 }))
  })))

  it.live("stores an append that overlaps a sibling transaction past the old busy budget", () => fixture(({ paths, root }) => Effect.scoped(Effect.gen(function*() {
    const configPath = paths.join(root, "jevvy.jsonc")
    const { worker, inbox } = yield* open(configPath)
    expect(yield* Effect.promise(() => inbox.take()).pipe(Effect.flatMap(decode))).toBe("ready")
    const child = yield* holdTransaction(paths.join(root, "metrics", "history.sqlite"))
    const event = entry()
    worker.postMessage([0, HistoryCommand.cases.Append.make({ sequence: 1, events: [event] })])
    yield* Effect.sleep("400 millis")
    expect(child.exitCode).toBeNull()
    expect(child.signalCode).toBeNull()
    expect(inbox.queued()).toBe(0)
    yield* releaseTransaction(child)
    expect(yield* Effect.promise(() => inbox.take()).pipe(Effect.flatMap(decode))).toEqual(HistoryReply.cases.Stored.make({ sequence: 1 }))
    worker.postMessage([0, HistoryCommand.cases.Close.make({ sequence: 2 })])
    expect(yield* Effect.promise(() => inbox.take()).pipe(Effect.flatMap(decode))).toEqual(HistoryReply.cases.Closed.make({ sequence: 2 }))
  }))))

  it.effect("stores concurrent appends from many writers", () => fixture(({ paths, root }) => Effect.scoped(Effect.gen(function*() {
    const configPath = paths.join(root, "jevvy.jsonc")
    const opened = yield* Effect.all(Array.from({ length: 8 }, () => open(configPath)), { concurrency: "unbounded" })
    const take = (inbox: ReturnType<typeof listen>) => Effect.promise(() => inbox.take()).pipe(Effect.flatMap(decode))
    expect(yield* Effect.forEach(opened, ({ inbox }) => take(inbox), { concurrency: "unbounded" })).toEqual(Array.from({ length: 8 }, () => "ready"))
    const event = entry()
    opened.forEach(({ worker }) => { worker.postMessage([0, HistoryCommand.cases.Append.make({ sequence: 1, events: [event] })]) })
    expect(yield* Effect.forEach(opened, ({ inbox }) => take(inbox), { concurrency: "unbounded" })).toEqual(Array.from({ length: 8 }, () => HistoryReply.cases.Stored.make({ sequence: 1 })))
    const db = new DatabaseSync(paths.join(root, "metrics", "history.sqlite"), { readOnly: true })

    try {
      expect(db.prepare("SELECT count(*) AS count FROM events").get()).toMatchObject({ count: 1 })
    } finally { db.close() }
  }))))
})
