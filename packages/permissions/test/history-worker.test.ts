import { describe, expect, it } from "@effect/vitest"
import { Worker } from "node:worker_threads"
import { spawn } from "node:child_process"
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
})
