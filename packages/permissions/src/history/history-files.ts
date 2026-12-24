import * as fs from "node:fs"
import * as Effect from "effect/Effect"
import { dirname, join, resolve } from "node:path"
import { HistoryStorageError } from "../history.ts"
import { historyMetadata } from "./metadata-values.ts"

export const historyFileNames = ["history.sqlite", "history.sqlite-journal", ...Object.keys(historyMetadata)]

const isOwn = (info: fs.Stats): boolean => info.uid === process.getuid?.()

const isPrivateFile = (info: fs.Stats): boolean =>
  info.isFile() && isOwn(info) && (info.mode & 0o777) === 0o600 && info.nlink <= 1

const isPrivateFolder = (info: fs.Stats): boolean => info.isDirectory() && isOwn(info) && (info.mode & 0o777) === 0o700

/** Nobody but its owner and root may replace what is in it. A sticky folder such as /tmp protects its entries. */
const isTrustedAncestor = (info: fs.Stats): boolean =>
  info.isDirectory() && (info.uid === 0 || isOwn(info)) && ((info.mode & 0o022) === 0 || (info.mode & 0o1000) !== 0)

const inspect = (path: string) => fs.lstatSync(path, { throwIfNoEntry: false })

/** Why the history cannot be private here. Other files in the folder are ignored. It changes and opens nothing. */
export const findHistoryProblem = (configPath: string, platform: string = process.platform) => {
  if (platform === "win32") return "unsupported-platform"

  const parent = resolve(dirname(configPath))
  const parentInfo = fs.lstatSync(parent)

  if (!isOwn(parentInfo) || (parentInfo.mode & 0o022) !== 0) return "unsafe-path"

  for (let folder = parent; ; folder = dirname(folder)) {
    if (!isTrustedAncestor(fs.lstatSync(folder))) return "unsafe-path"

    if (dirname(folder) === folder) break
  }

  const root = join(parent, "metrics")
  const rootInfo = inspect(root)

  if (rootInfo === undefined) return undefined

  if (!isPrivateFolder(rootInfo)) return "unsafe-path"

  // Never open the database outside SQLite. Closing it would drop the locks that SQLite holds in this process.
  const files = historyFileNames.map((name) => inspect(join(root, name)))

  return files.every((info) => info === undefined || isPrivateFile(info)) ? undefined : "unsafe-path"
}

const ignoreExisting = (create: () => void) => {
  try {
    create()
  } catch (error) {
    if (!(error instanceof Error && "code" in error && error.code === "EEXIST")) throw error
  }
}

/** Creates the private folder and an empty database where they are missing. Returns the folder. */
export const prepareHistoryFolder = (configPath: string): string => {
  const root = join(resolve(dirname(configPath)), "metrics")
  const before = findHistoryProblem(configPath)

  if (before !== undefined) throw new HistoryStorageError({ kind: before })

  ignoreExisting(() => fs.mkdirSync(root, { mode: 0o700 }))
  ignoreExisting(() => fs.writeFileSync(join(root, "history.sqlite"), "", { mode: 0o600, flag: "wx" }))

  const after = findHistoryProblem(configPath)

  if (after !== undefined) throw new HistoryStorageError({ kind: after })

  return root
}

/** Writes the instructions for reading the history, also over an older version or a file that a crash cut short. */
export const refreshHistoryMetadata = (root: string) => {
  const { O_CREAT, O_NOFOLLOW, O_TRUNC, O_WRONLY } = fs.constants

  for (const [name, content] of Object.entries(historyMetadata)) {
    const path = join(root, name)

    if (inspect(path) !== undefined && fs.readFileSync(path, "utf8") === content) continue
    const file = fs.openSync(path, O_WRONLY | O_CREAT | O_TRUNC | O_NOFOLLOW, 0o600)

    try {
      fs.writeFileSync(file, content)
    } finally {
      fs.closeSync(file)
    }
  }
}

export const preflightHistoryStore = Effect.fn("ReviewHistory.preflight")(function*(configPath: string) {
  const kind = yield* Effect.try({
    try: () => findHistoryProblem(configPath),
    catch: () => new HistoryStorageError({ kind: "storage" }),
  })

  if (kind !== undefined) return yield* new HistoryStorageError({ kind })
})
