import { describe, expect, it } from "@effect/vitest"
import { DatabaseSync } from "node:sqlite"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Option from "effect/Option"
import * as Path from "effect/Path"
import * as Stream from "effect/Stream"
import * as ChildProcess from "effect/process/ChildProcess"
import * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import * as NodeServices from "@effect/platform-node/NodeServices"
import { captureHistoryFailure, prepareHistoryTrace } from "../scripts/history-smoke-evidence.mjs"

const fixture = (use) => Effect.gen(function*() {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  const directory = yield* fs.makeTempDirectoryScoped({ prefix: "jevvy-evidence-test-" })

  return yield* use({ fs, path, directory })
}).pipe(Effect.scoped, Effect.provide(NodeServices.layer))

const runProcess = (args, env, timeoutMs) => Effect.gen(function*() {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner
  const command = ChildProcess.make(process.execPath, args, { env, extendEnv: true, detached: false })

  return yield* Effect.gen(function*() {
    const handle = yield* spawner.spawn(command)

    return yield* Effect.all({
      status: handle.exitCode,
      stdout: handle.stdout.pipe(Stream.decodeText(), Stream.mkString),
      stderr: handle.stderr.pipe(Stream.decodeText(), Stream.mkString),
    }, { concurrency: "unbounded" })
  }).pipe(Effect.scoped, Effect.timeout(timeoutMs))
})

it.effect("leaves tracing disabled without copying a preload or changing child options", () => fixture(({ fs, directory }) => Effect.gen(function*() {
  expect(prepareHistoryTrace(directory, false)).toEqual({ args: [], env: {}, file: undefined })
  expect(yield* fs.readDirectory(directory)).toEqual([])
})))

it.live("does not patch workers or write a side file when an explicit preload has its flag OFF", () => fixture(({ fs, directory }) => Effect.gen(function*() {
  const trace = prepareHistoryTrace(directory, true)

  const result = yield* runProcess([...trace.args, "--input-type=module", "-e", "import { Worker } from 'node:worker_threads'; process.stdout.write(Worker.name)"], { JEVVY_SMOKE_TRACE: "0" }, 5000)
  expect(result.status).toBe(0)
  expect(result.stdout).toBe("Worker")
  expect(result.stderr).toBe("")
  expect(yield* fs.exists(trace.file)).toBe(false)
})))

it.effect("preserves database and journal bytes before read-only inspection fails", () => fixture(({ fs, path, directory }) => Effect.gen(function*() {
  const metrics = path.join(directory, "metrics")
  yield* fs.makeDirectory(metrics)
  yield* fs.writeFileString(path.join(metrics, "history.sqlite"), "synthetic-invalid-database")
  yield* fs.writeFileString(path.join(metrics, "history.sqlite-journal"), "synthetic-journal")
  const original = new Error("original synthetic query failure", { cause: new Error("inner boundary cause") })
  const owner = process.getuid ? { uid: process.getuid(), gid: process.getgid() } : undefined
  const artifacts = yield* Effect.promise(() => captureHistoryFailure({ metricsPath: metrics, outputRoot: path.join(directory, "artifacts"), owner, invocations: [{ command: "echo synthetic", stdoutBytes: 0, stderrBytes: 0 }] }, original))
  const summary = JSON.parse(yield* fs.readFileString(path.join(artifacts, "summary.json"), "utf8"))
  expect(summary.failure.stack).toBe(original.stack)
  expect(summary.failure.cause.message).toBe("inner boundary cause")
  expect((summary.databaseError ?? summary.database.rowsError).message).toMatch(/database/)

  if (owner) expect(Option.getOrThrow((yield* fs.lstat(artifacts)).uid)).toBe(owner.uid)

  for (const name of ["history.sqlite", "history.sqlite-journal"]) {
    expect(summary.files[name].copied).toBe(true)
    expect(yield* fs.readFile(path.join(artifacts, "metrics", name))).toEqual(yield* fs.readFile(path.join(metrics, name)))
  }
})))

it.effect("retains schema inspection and the original no-table query error separately", () => fixture(({ fs, path, directory }) => Effect.gen(function*() {
  const metrics = path.join(directory, "metrics")
  yield* fs.makeDirectory(metrics)
  const database = new DatabaseSync(path.join(metrics, "history.sqlite"))
  database.exec("PRAGMA application_id=1246058070; PRAGMA user_version=1")
  database.close()
  const before = yield* fs.readFile(path.join(metrics, "history.sqlite"))
  const artifacts = yield* Effect.promise(() => captureHistoryFailure({ metricsPath: metrics, outputRoot: path.join(directory, "artifacts") }, new Error("no such table: events")))
  const summary = JSON.parse(yield* fs.readFileString(path.join(artifacts, "summary.json"), "utf8"))
  expect(summary.database.applicationId).toEqual([{ application_id: 1246058070 }])
  expect(summary.database.userVersion).toEqual([{ user_version: 1 }])
  expect(summary.database.objects).toEqual([])
  expect(summary.database.rowsError.message).toContain("no such table: events")
  expect(yield* fs.readFile(path.join(metrics, "history.sqlite"))).toEqual(before)
})))

it.effect("bounds row previews and copies only allowlisted fixture data", () => fixture(({ fs, path, directory }) => Effect.gen(function*() {
  const metrics = path.join(directory, "metrics")
  yield* fs.makeDirectory(metrics)
  const database = new DatabaseSync(path.join(metrics, "history.sqlite"))
  database.exec("CREATE TABLE events(id,ts,effect,reason,command,model,latency_ms,detail_json,event_bytes)")
  const insert = database.prepare("INSERT INTO events VALUES(?,?,?,?,?,?,?,?,?)")

  for (let index = 0; index < 40; index++) insert.run(String(index), "synthetic", "ask", "explicit-ask", "x".repeat(5000), null, null, "y".repeat(9000), 1)
  database.close()
  yield* fs.writeFileString(path.join(metrics, "unknown"), "unknown-file-secret")
  yield* fs.writeFileString(path.join(directory, "jevvy.jsonc"), "configuration-secret")
  const artifacts = yield* Effect.promise(() => captureHistoryFailure({ metricsPath: metrics, outputRoot: path.join(directory, "artifacts") }, new Error("synthetic")))
  const text = yield* fs.readFileString(path.join(artifacts, "summary.json"), "utf8")
  const summary = JSON.parse(text)
  expect(summary.database.rows).toHaveLength(32)
  expect(summary.database.rows[0].command).toHaveLength(4096)
  expect(summary.database.rows[0].detail_json).toHaveLength(8192)
  expect(summary.files.unknown.unsupported).toBe(true)
  expect(yield* fs.readDirectory(path.join(artifacts, "metrics"))).toEqual(["history.sqlite"])
  expect(text).not.toContain("unknown-file-secret")
  expect(text).not.toContain("configuration-secret")
})))

describe.skipIf(process.platform === "win32")("evidence pathname guards", () => {
  it.effect("does not follow symlinks or hardlinks or copy oversized known files", () => fixture(({ fs, path, directory }) => Effect.gen(function*() {
    const metrics = path.join(directory, "metrics")
    yield* fs.makeDirectory(metrics)
    const secret = path.join(directory, "auth.json")
    yield* fs.writeFileString(secret, "never-copy-this-secret")
    yield* fs.symlink(secret, path.join(metrics, "AGENTS.md"))
    yield* fs.link(secret, path.join(metrics, "schema.sql"))
    yield* fs.writeFileString(path.join(metrics, "event.schema.json"), "")
    yield* fs.truncate(path.join(metrics, "event.schema.json"), 65_537)
    const artifacts = yield* Effect.promise(() => captureHistoryFailure({ metricsPath: metrics, outputRoot: path.join(directory, "artifacts") }, new Error("synthetic")))
    const text = yield* fs.readFileString(path.join(artifacts, "summary.json"), "utf8")
    const summary = JSON.parse(text)
    expect(yield* fs.readDirectory(path.join(artifacts, "metrics"))).toEqual([])
    expect(summary.files["AGENTS.md"]).toMatchObject({ symlink: true, copied: false })
    expect(summary.files["schema.sql"]).toMatchObject({ links: 2, copied: false })
    expect(summary.files["event.schema.json"]).toMatchObject({ size: 65_537, copied: false })
    expect(text).not.toContain("never-copy-this-secret")
  })))

  it.effect("does not traverse a symlinked metrics directory", () => fixture(({ fs, path, directory }) => Effect.gen(function*() {
    const source = path.join(directory, "outside")
    yield* fs.makeDirectory(source)
    yield* fs.writeFileString(path.join(source, "AGENTS.md"), "never-follow-directory-secret")
    const metrics = path.join(directory, "metrics")
    yield* fs.symlink(source, metrics)
    const artifacts = yield* Effect.promise(() => captureHistoryFailure({ metricsPath: metrics, outputRoot: path.join(directory, "artifacts") }, new Error("synthetic")))
    expect(yield* fs.readDirectory(path.join(artifacts, "metrics"))).toEqual([])
    expect(yield* fs.readFileString(path.join(artifacts, "summary.json"), "utf8")).not.toContain("never-follow-directory-secret")
  })))
})

it.effect("capture failure never replaces the primary exception", () => fixture(({ fs, path, directory }) => Effect.gen(function*() {
  const outputRoot = path.join(directory, "not-a-directory")
  yield* fs.writeFileString(outputRoot, "preserve")
  const primary = new Error("primary failure")

  const invoke = Effect.gen(function*() {
    yield* Effect.promise(() => captureHistoryFailure({ metricsPath: path.join(directory, "missing"), outputRoot }, primary))

    return yield* Effect.fail(primary)
  })

  expect(yield* Effect.flip(invoke)).toBe(primary)
  expect(yield* fs.readFileString(outputRoot, "utf8")).toBe("preserve")
})))

it.live("observes worker errors without suppressing native unhandled-error behavior", () => fixture(({ fs, directory }) => Effect.gen(function*() {
  const trace = prepareHistoryTrace(directory, true)

  const program = "import { Worker } from 'node:worker_threads'; const worker = new Worker(new URL('data:text/javascript,setInterval(() => {}, 1000)'), { execArgv: [] }); worker.emit('error', new Error('synthetic-unhandled-worker-error'))"

  const result = yield* runProcess([...trace.args, "--input-type=module", "-e", program], trace.env, 5000)
  expect(result.status).toBe(1)
  expect(result.stdout).toBe("")
  expect(result.stderr).toContain("synthetic-unhandled-worker-error")

  const text = yield* fs.readFileString(trace.file, "utf8")
  expect(text).toContain('"event":"error"')
  expect(text).not.toContain("synthetic-unhandled-worker-error")
})))

it.live("records synchronous native send failure without consuming the thrown error or its payload", () => fixture(({ fs, directory }) => Effect.gen(function*() {
  const trace = prepareHistoryTrace(directory, true)
  const program = "import { Worker } from 'node:worker_threads'; const worker = new Worker(new URL('data:text/javascript,setInterval(() => {}, 1000)'), { execArgv: [] }); try { worker.postMessage([0, { _tag: 'Append', sequence: 1, events: [{ id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', secret: () => 'never-trace-function-body' }] }]); throw new Error('send must throw') } catch (error) { if (error.name !== 'DataCloneError') throw error } finally { await worker.terminate() }"
  const result = yield* runProcess([...trace.args, "--input-type=module", "-e", program], trace.env, 5000)
  expect(result.status).toBe(0)
  expect(result.stdout).toBe("")
  expect(result.stderr).toBe("")
  const text = yield* fs.readFileString(trace.file, "utf8")
  expect(text).toContain('"event":"error"')
  expect(text).not.toContain("DataCloneError")
  expect(text).not.toContain("never-trace-function-body")
})))

it.live("identifies the constant history role and marks unknown frames, extra Failed fields and invalid Append IDs", () => fixture(({ fs, path, directory }) => Effect.gen(function*() {
  const trace = prepareHistoryTrace(directory, true)
  yield* fs.writeFileString(path.join(directory, "package.json"), JSON.stringify({ type: "module" }))
  const worker = path.join(directory, "history-worker.js")
  yield* fs.writeFileString(worker, "import { parentPort } from 'node:worker_threads'; parentPort.postMessage([1, { _tag: 'NeverTraceUnknownPayload', secret: 'never-trace-payload' }]); parentPort.postMessage([0]); parentPort.on('message', () => parentPort.postMessage([1, { _tag: 'Failed', kind: 'busy', message: 'never-trace-payload' }]))")
  const program = `import { Worker } from 'node:worker_threads'; const worker = new Worker(${JSON.stringify(worker)}, { execArgv: ${JSON.stringify(trace.args)} }); worker.on('message', async (value) => { if (value.length === 1) worker.postMessage([0, { _tag: 'Append', sequence: 1, events: [{ id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' }, { id: 'never-trace-invalid-id' }] }]); else if (value[1]._tag === 'Failed') await worker.terminate() })`
  const result = yield* runProcess([...trace.args, "--input-type=module", "-e", program], trace.env, 5000)
  expect(result.status).toBe(0)
  expect(result.stdout).toBe("")
  expect(result.stderr).toBe("")
  const text = yield* fs.readFileString(trace.file, "utf8")
  const events = text.trim().split("\n").map((line) => JSON.parse(line))
  expect(events.find((entry) => entry.event === "spawn").role).toBe("history")
  expect(events.filter((entry) => entry.event === "invalid-frame")).toHaveLength(3)

  for (const excluded of [directory, "NeverTraceUnknownPayload", "never-trace-payload", "never-trace-invalid-id"]) expect(text).not.toContain(excluded)
})))

it.live("traces actual worker protocol timing without frames, commands, keys or recursive worker patches", () => fixture(({ fs, directory }) => Effect.gen(function*() {
  const trace = prepareHistoryTrace(directory, true)

  const program = `
    import { Worker } from 'node:worker_threads'
    const worker = new Worker(new URL('data:text/javascript,' + encodeURIComponent(\`import { parentPort } from 'node:worker_threads'; parentPort.postMessage({ secret: 'private-frame-key' }); parentPort.postMessage([0]); parentPort.on('message', ([, body]) => { if (body._tag === 'Close') parentPort.postMessage([1, { _tag: 'Failed', kind: 'busy', message: 'private-frame-key' }]); parentPort.postMessage([1, body._tag === 'Append' ? { _tag: 'Stored', sequence: body.sequence, secret: 'private-frame-key' } : { _tag: 'Closed', sequence: body.sequence }]) })\`)), { execArgv: ${JSON.stringify(trace.args)} })
    worker.on('message', async (value) => {
      if (!Array.isArray(value)) return
      if (value[0] === 0) worker.postMessage([0, { _tag: 'Append', sequence: 1, events: [{ id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', command: 'never-trace-command' }], key: 'private-frame-key' }])
      else if (value[1]._tag === 'Stored') worker.postMessage([0, { _tag: 'Close', sequence: 2 }])
      else if (value[1]._tag === 'Closed') await worker.terminate()
    })
  `

  const result = yield* runProcess([...trace.args, "--input-type=module", "-e", program], trace.env, 10_000)
  expect(result.status).toBe(0)
  expect(result.stdout).toBe("")
  expect(result.stderr).toBe("")
  const text = yield* fs.readFileString(trace.file, "utf8")
  const events = text.trim().split("\n").map((line) => JSON.parse(line))
  expect(events.filter((entry) => entry.event === "spawn")).toHaveLength(1)
  expect(events.find((entry) => entry.event === "spawn").role).toBe("other")
  expect(events.some((entry) => entry.event === "preload" && entry.thread > 0)).toBe(true)
  expect(events.some((entry) => entry.event === "invalid-frame")).toBe(true)
  expect(events.find((entry) => entry.tag === "Failed").kind).toBe("busy")
  const stages = ["spawn", "online", "platform-ready", "Append", "Stored", "Close", "Closed", "terminate"].map((stage) => events.find((entry) => entry.event === stage || entry.tag === stage))
  expect(stages.every(Boolean)).toBe(true)
  expect(stages.map((entry) => entry.timeMs)).toEqual(stages.map((entry) => entry.timeMs).toSorted((left, right) => left - right))
  expect(text).not.toContain("never-trace-command")
  expect(text).not.toContain("private-frame-key")
})))
