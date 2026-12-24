import { DatabaseSync } from "node:sqlite"
import { spawn } from "node:child_process"
import { randomUUID } from "node:crypto"
import { describe, expect, it } from "@effect/vitest"
import * as Effect from "effect/Effect"
import { HISTORY_LOGICAL_BYTES, HISTORY_ROWS, HistoryStorageError, decodeHistoryRow, projectHistory } from "../src/history.ts"
import type { HistoryEvent } from "../src/history.ts"
import { historyMetadata } from "../src/history/metadata-values.ts"
import { writeHistory } from "../src/history/history-store.ts"
import { makeHistoryFixture } from "./history-fixture.ts"

const event = (command: string, tsMs = 0): HistoryEvent => {
  const projected = projectHistory({ command, result: "explicit-ask", provider: "custom", tsMs, latencyMs: null }, randomUUID())

  if (projected === undefined) throw new Error("Invalid fixture event")

  return projected
}

const fixture = Effect.gen(function*() {
  const { fs, paths, root } = yield* makeHistoryFixture
  const metrics = paths.join(root, "metrics")
  const filename = paths.join(metrics, "history.sqlite")
  const configPath = paths.join(root, "jevvy.jsonc")

  const open = Effect.acquireRelease(Effect.sync(() => new DatabaseSync(filename)), (database) => Effect.sync(() => { database.close() }))
  const rows = Effect.scoped(Effect.map(open, (database) => database.prepare("SELECT * FROM events ORDER BY rowid").all()))

  return {
    fs, paths, root, metrics, filename, configPath, open,
    write: (events: readonly HistoryEvent[], waitMs = 1000) => writeHistory(configPath, events, waitMs),
    rows,
    commands: Effect.map(rows, (all) => all.map((row) => row.command)),
  }
})

const fill = (database: DatabaseSync, count: number, bytes: number, ts: string) => {
  database.exec(`WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < ${count})
    INSERT INTO events SELECT 'old-' || i, '${ts}', 'ask', 'explicit-ask', 'old', NULL, NULL, '{}', ${bytes} FROM n`)
}

describe.skipIf(process.platform === "win32")("private history store", () => {
  it.effect("stores rows once, in files only the user can read", () => Effect.gen(function*() {
    const { fs, paths, metrics, write, rows } = yield* fixture
    const first = event("echo 'one' && cd /x")
    yield* write([first])
    yield* write([first, event("two")])
    const stored = yield* rows
    expect(stored.map((row) => row.command)).toEqual([first.command, "two"])

    for (const row of stored) yield* decodeHistoryRow(row)
    expect((yield* fs.stat(metrics)).mode & 0o777).toBe(0o700)
    expect((yield* fs.readDirectory(metrics)).sort()).toEqual(["AGENTS.md", "event.schema.json", "history.sqlite", "schema.sql"])

    for (const name of yield* fs.readDirectory(metrics)) expect((yield* fs.stat(paths.join(metrics, name))).mode & 0o777).toBe(0o600)
  }).pipe(Effect.scoped))

  it.effect.each(["older version", ""])("replaces instructions left as %j by another version or a crash", (content) => Effect.gen(function*() {
    const { fs, paths, metrics, write, commands } = yield* fixture
    yield* write([event("one")])
    const instructions = paths.join(metrics, "AGENTS.md")
    yield* fs.writeFileString(instructions, content)
    yield* write([event("two")])
    expect(yield* commands).toEqual(["one", "two"])
    expect(yield* fs.readFileString(instructions)).toBe(historyMetadata["AGENTS.md"])
  }).pipe(Effect.scoped))

  it.effect.each([["an empty", ""], ["a cut short", "short"], ["a blank", "\0".repeat(600)]] as const)("continues after a crash left %s journal", ([, journal]) => Effect.gen(function*() {
    const { fs, filename, write, commands } = yield* fixture
    yield* write([event("one")])
    yield* fs.writeFileString(`${filename}-journal`, journal, { mode: 0o600 })
    yield* write([event("two")])
    expect(yield* commands).toEqual(["one", "two"])
  }).pipe(Effect.scoped))

  it.live("rolls back a transaction that a killed process left behind", () => Effect.gen(function*() {
    const { fs, filename, write, commands } = yield* fixture
    yield* write([event("one")])

    yield* Effect.promise(() => new Promise((done) => {
      spawn(process.execPath, ["--no-warnings", "--input-type=module", "-e", `
        import { DatabaseSync } from "node:sqlite"
        const database = new DatabaseSync(process.argv[1])
        database.exec("PRAGMA cache_size=1; BEGIN IMMEDIATE; UPDATE events SET command = 'torn'; CREATE TABLE torn (x)")
        for (let i = 0; i < 500; i++) database.exec("INSERT INTO torn VALUES (randomblob(4000))")
        process.kill(process.pid, "SIGKILL")
      `, filename]).on("exit", done)
    }))

    expect(yield* fs.exists(`${filename}-journal`)).toBe(true)
    yield* write([event("two")])
    expect(yield* commands).toEqual(["one", "two"])
  }).pipe(Effect.scoped))

  it.effect.each(["rows", "bytes"] as const)("removes the rows stored first when too many %s are kept, whatever the clock said", (limit) => Effect.gen(function*() {
    const { open, write, commands } = yield* fixture
    yield* write([event("seed")])
    const count = limit === "rows" ? HISTORY_ROWS : 300
    yield* Effect.scoped(Effect.map(open, (database) => fill(database, count, limit === "rows" ? 100 : 60_000, "2099-01-01T00:00:00.000Z")))
    yield* write([event("new", 1000)])
    const kept = yield* commands
    expect(kept.at(-1)).toBe("new")
    expect(kept).not.toContain("seed")
    expect(kept).toHaveLength(limit === "rows" ? HISTORY_ROWS : Math.floor(HISTORY_LOGICAL_BYTES / 60_000) + 1)
  }).pipe(Effect.scoped))

  it.effect("makes room once when the database file is full", () => Effect.gen(function*() {
    const { open, write, rows } = yield* fixture
    yield* write([event("seed")])
    yield* Effect.scoped(Effect.map(open, (database) => {
      database.exec("PRAGMA max_page_count=8192")
      expect(() => database.exec(`WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n)
        INSERT OR FAIL INTO events SELECT 'big-' || i, '2026-01-01T00:00:00.000Z', 'ask', 'explicit-ask', hex(zeroblob(8000)), NULL, NULL, '{}', 1 FROM n`)).toThrow(/full/)
    }))
    yield* write([event("x".repeat(60_000))])
    expect((yield* rows).at(-1)?.command).toHaveLength(60_000)
  }).pipe(Effect.scoped))

  it.effect.each(["other-tables", "other-version", "not-a-database"] as const)("leaves a database alone that is %s", (kind) => Effect.gen(function*() {
    const { fs, filename, write, open } = yield* fixture
    yield* write([event("one")])

    if (kind === "not-a-database") yield* fs.writeFileString(filename, "my notes, which are not a database".repeat(50))
    else yield* Effect.scoped(Effect.map(open, (database) => database.exec(kind === "other-version" ? "PRAGMA user_version=2" : "CREATE TABLE mine (x)")))
    const before = yield* fs.readFile(filename)
    expect(yield* write([event("two")]).pipe(Effect.flip)).toEqual(new HistoryStorageError({ kind: "unsupported-schema" }))
    expect(yield* fs.readFile(filename)).toEqual(before)
  }).pipe(Effect.scoped))

  it.effect("reports a database that stays locked, and stores nothing", () => Effect.gen(function*() {
    const { open, write, commands } = yield* fixture
    yield* write([event("one")])
    yield* Effect.scoped(Effect.gen(function*() {
      const other = yield* open
      other.exec("BEGIN IMMEDIATE")
      expect(yield* write([event("two")], 50).pipe(Effect.flip)).toEqual(new HistoryStorageError({ kind: "busy" }))
    }))
    expect(yield* commands).toEqual(["one"])
  }).pipe(Effect.scoped))

  it.effect("waits for a locked database once, not once per step", () => Effect.gen(function*() {
    const { open, write } = yield* fixture
    yield* write([event("one")])
    const other = yield* open
    other.exec("BEGIN EXCLUSIVE")
    const started = performance.now()
    yield* write([event("two")], 400).pipe(Effect.flip)
    expect(performance.now() - started).toBeLessThan(750)
  }).pipe(Effect.scoped))

  it.effect("writes nothing through a linked metrics folder", () => Effect.gen(function*() {
    const { fs, paths, root, metrics, write } = yield* fixture
    const target = paths.join(root, "elsewhere")
    yield* fs.makeDirectory(target, { mode: 0o700 })
    yield* fs.symlink(target, metrics)
    expect(yield* write([event("one")]).pipe(Effect.flip)).toEqual(new HistoryStorageError({ kind: "unsafe-path" }))
    expect(yield* fs.readDirectory(target)).toEqual([])
  }).pipe(Effect.scoped))
})
