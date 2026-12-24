import assert from "node:assert/strict"
import { lstatSync, readFileSync, readdirSync } from "node:fs"
import { createRequire } from "node:module"
import { join } from "node:path"
import { pathToFileURL } from "node:url"

export const loadHistoryCodec = async (packageRoot) => {
  const require = createRequire(join(packageRoot, "package.json"))
  const Schema = await import(pathToFileURL(require.resolve("effect/Schema")))
  const history = await import(pathToFileURL(join(packageRoot, "dist/history.js")))
  const { historySchema } = await import(pathToFileURL(join(packageRoot, "dist/history/schema.js")))
  const { historyMetadata } = await import(pathToFileURL(join(packageRoot, "dist/history/metadata-values.js")))

  return { ...history, historySchema, historyMetadata, decode: Schema.decodeUnknownSync(history.StoredHistoryRow, { onExcessProperty: "error" }) }
}

export const inspectHistory = (metrics, codec) => {
  const filename = join(metrics, "history.sqlite")

  const privatePath = (path, directory) => {
    const info = lstatSync(path)
    assert.equal(info.isSymbolicLink(), false)
    assert.equal(directory ? info.isDirectory() : info.isFile(), true)
    assert.equal(info.mode & 0o777, directory ? 0o700 : 0o600)

    if (!directory) assert.equal(info.nlink, 1)

    if (process.getuid) assert.equal(info.uid, process.getuid())
  }

  privatePath(metrics, true)
  assert.deepEqual(readdirSync(metrics).sort(), ["history.sqlite", ...Object.keys(codec.historyMetadata)].sort())

  for (const name of readdirSync(metrics)) privatePath(join(metrics, name), false)
  assert.ok(lstatSync(filename).size <= codec.HISTORY_DATABASE_BYTES)

  const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite")
  const database = new DatabaseSync(filename, { readOnly: true })

  try {
    assert.equal(database.prepare("PRAGMA integrity_check").get().integrity_check, "ok")
    const definitions = database.prepare("SELECT name, sql FROM sqlite_schema ORDER BY name").all()

    assert.equal(database.prepare("PRAGMA application_id").get().application_id, 1246058070)
    assert.equal(database.prepare("PRAGMA user_version").get().user_version, 1)
    assert.deepEqual(definitions.map((row) => row.name), ["events", "events_ts", "sqlite_autoindex_events_1"])
    assert.equal(definitions[0].sql, codec.historySchema.table)
    assert.equal(definitions[1].sql, codec.historySchema.index)

    for (const [name, content] of Object.entries(codec.historyMetadata)) assert.equal(readFileSync(join(metrics, name), "utf8"), content)
    const rows = database.prepare("SELECT * FROM events ORDER BY command").all().map(codec.decode)
    assert.ok(rows.length <= codec.HISTORY_ROWS)
    assert.ok(rows.reduce((sum, row) => sum + row.event_bytes, 0) <= codec.HISTORY_LOGICAL_BYTES)

    return { rows }
  } finally { database.close() }
}

/** Every review must have exactly one row. */
export const checkHistoryCoverage = ({ expected, store, validate = () => undefined }) => {
  for (const observation of expected) {
    const matched = store.rows.filter((row) => row.command === observation.command)
    assert.equal(matched.length, 1, `Expected one history row for: ${observation.command}`)
    validate(matched[0], observation)
  }
}
