import { join } from "node:path"
import * as Effect from "effect/Effect"
import * as Option from "effect/Option"
import * as Schema from "effect/Schema"
import { HISTORY_LOGICAL_BYTES, HISTORY_ROWS, HistoryStorageError, eventBytes } from "../history.ts"
import type { HistoryEvent } from "../history.ts"
import { prepareHistoryFolder, refreshHistoryMetadata } from "./history-files.ts"
import { historySchema } from "./schema.ts"

/** What `node:sqlite` and `bun:sqlite` have in common. */
interface HistoryDatabase {
  readonly exec: (sql: string) => void
  readonly prepare: (sql: string) => {
    readonly all: (...values: (string | number | null)[]) => unknown[]
    readonly run: (...values: (string | number | null)[]) => unknown
    readonly finalize?: () => void
  }
  readonly close: () => void
}

const APPLICATION_ID = 1246058070

const SQLITE_BUSY = 5

const SQLITE_LOCKED = 6

const SQLITE_FULL = 13

const SQLITE_NOTADB = 26

const SqliteFailure = Schema.Union([Schema.Struct({ errcode: Schema.Int }), Schema.Struct({ errno: Schema.Int })])

/** Node reports `errcode` and Bun `errno`. The low byte is the primary result code. */
const sqliteCode = (error: unknown): number | undefined => {
  const failure = Option.getOrUndefined(Schema.decodeUnknownOption(SqliteFailure)(error))

  return failure === undefined ? undefined : ("errcode" in failure ? failure.errcode : failure.errno) & 255
}

const storageError = (error: unknown): HistoryStorageError => {
  if (Schema.is(HistoryStorageError)(error)) return error

  switch (sqliteCode(error)) {
    case SQLITE_BUSY:
    case SQLITE_LOCKED:
      return new HistoryStorageError({ kind: "busy" })
    case SQLITE_NOTADB:
      return new HistoryStorageError({ kind: "unsupported-schema" })
    default:
      return new HistoryStorageError({ kind: "storage" })
  }
}

const query = (database: HistoryDatabase, sql: string): unknown[] => {
  const statement = database.prepare(sql)

  try {
    return statement.all()
  } finally {
    statement.finalize?.()
  }
}

const Identity = Schema.Struct({
  application: Schema.Tuple([Schema.Struct({ application_id: Schema.Int })]),
  version: Schema.Tuple([Schema.Struct({ user_version: Schema.Int })]),
  journal: Schema.Tuple([Schema.Struct({ journal_mode: Schema.Literal("delete") })]),
  definitions: Schema.Array(Schema.Struct({ name: Schema.String, sql: Schema.NullOr(Schema.String) })),
})

const expectedDefinitions = new Map<string, string | null>([
  ["events", historySchema.table],
  ["events_ts", historySchema.index],
  ["sqlite_autoindex_events_1", null],
])

const ensureSchema = (database: HistoryDatabase) => {
  const identity = Option.getOrUndefined(Schema.decodeUnknownOption(Identity)({
    application: query(database, "PRAGMA application_id"),
    version: query(database, "PRAGMA user_version"),
    journal: query(database, "PRAGMA journal_mode"),
    definitions: query(database, "SELECT name, sql FROM sqlite_schema"),
  }))

  const application = identity?.application[0].application_id
  const version = identity?.version[0].user_version
  const definitions = identity?.definitions ?? []

  if (application === 0 && version === 0 && definitions.length === 0) {
    database.exec(`${historySchema.table}; ${historySchema.index}; PRAGMA application_id=${APPLICATION_ID}; PRAGMA user_version=1`)

    return
  }

  if (application !== APPLICATION_ID || version !== 1 || definitions.length !== expectedDefinitions.size ||
    definitions.some(({ name, sql }) => expectedDefinitions.get(name) !== sql)) throw new HistoryStorageError({ kind: "unsupported-schema" })
}

const insertEvents = (database: HistoryDatabase, events: readonly HistoryEvent[]) => {
  // A batch is sent again when its answer was lost.
  const statement = database.prepare(`INSERT OR IGNORE INTO events
    (id, ts, effect, reason, command, model, latency_ms, detail_json, event_bytes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)

  try {
    for (const event of events) {
      statement.run(event.id, event.ts, event.effect, event.reason, event.command, event.model, event.latencyMs, JSON.stringify(event.detail), eventBytes(event))
    }
  } finally {
    statement.finalize?.()
  }
}

/** Removes what was stored first. After a clock change, `ts` would remove new rows and keep old ones. */
const pruneCapacity = (database: HistoryDatabase) => {
  const within = query(database, `SELECT COUNT(*) FROM events HAVING COUNT(*) <= ${HISTORY_ROWS} AND SUM(event_bytes) <= ${HISTORY_LOGICAL_BYTES}`)

  if (within.length > 0) return

  database.exec(`DELETE FROM events WHERE rowid IN (
    SELECT position FROM (
      SELECT rowid AS position,
        ROW_NUMBER() OVER (ORDER BY rowid DESC) AS row_count,
        SUM(event_bytes) OVER (ORDER BY rowid DESC ROWS UNBOUNDED PRECEDING) AS bytes
      FROM events
    ) WHERE row_count > ${HISTORY_ROWS} OR bytes > ${HISTORY_LOGICAL_BYTES}
  )`)
}

const transaction = (database: HistoryDatabase, change: () => void) => {
  // Taking the write lock first lets SQLite wait for other processes instead of failing at once.
  database.exec("BEGIN IMMEDIATE")

  try {
    change()
    database.exec("COMMIT")
  } catch (error) {
    try {
      database.exec("ROLLBACK")
    } catch {
      // SQLite already rolled back.
    }

    throw error
  }
}

const storeEvents = (database: HistoryDatabase, events: readonly HistoryEvent[], waitMs: number) => {
  for (const setting of [
    `busy_timeout=${waitMs}`, "trusted_schema=OFF", "synchronous=FULL", "secure_delete=ON", "temp_store=MEMORY", "max_page_count=8192",
  ]) query(database, `PRAGMA ${setting}`)

  const store = () => transaction(database, () => {
    ensureSchema(database)
    insertEvents(database, events)
    pruneCapacity(database)
  })

  try {
    store()
  } catch (error) {
    if (sqliteCode(error) !== SQLITE_FULL) throw error

    transaction(database, () => {
      database.exec("DELETE FROM events WHERE rowid IN (SELECT rowid FROM events ORDER BY rowid LIMIT 256)")
    })
    store()
  }
}

const openDatabase = async (filename: string): Promise<HistoryDatabase> => {
  if (process.versions.bun !== undefined) return new (await import("bun:sqlite")).Database(filename)

  return new (await import("node:sqlite")).DatabaseSync(filename)
}

/** Stores one batch. It blocks its thread, for up to about `waitMs` while other processes are writing. */
export const writeHistory = Effect.fn("ReviewHistory.write")(function*(configPath: string, events: readonly HistoryEvent[], waitMs: number) {
  yield* Effect.tryPromise({
    try: async () => {
      const root = prepareHistoryFolder(configPath)
      const database = await openDatabase(join(root, "history.sqlite"))

      try {
        storeEvents(database, events, waitMs)
      } finally {
        database.close()
      }

      try {
        refreshHistoryMetadata(root)
      } catch {
        // The review is stored. The next write tries again.
      }
    },
    catch: storageError,
  })
}, Effect.uninterruptible)
