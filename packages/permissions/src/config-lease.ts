import * as fs from "node:fs"
import type { BigIntStats, PathLike } from "node:fs"
import * as Clock from "effect/Clock"
import * as Effect from "effect/Effect"
import * as Schema from "effect/Schema"
import lockfile from "proper-lockfile"

export class ConfigLeaseError extends Schema.TaggedError<ConfigLeaseError, { readonly brand: unique symbol }>()("ConfigLeaseError", {
  operation: Schema.Literals(["busy", "write"]),
}) {}

const STALE_MS = 10_000

/** A lock dated in the future was left behind before the clock moved back. A lock in use is refreshed every 2 seconds. */
const isStale = (lock: string): boolean => {
  const modifiedMs = fs.statSync(lock, { throwIfNoEntry: false })?.mtimeMs

  return modifiedMs !== undefined && Math.abs(Date.now() - modifiedMs) > STALE_MS
}

/**
 * Removes a lock that a crashed process left behind. Only one process may do so at a time and it checks again first,
 * so it cannot remove the lock that another process just took.
 */
const removeStaleLock = (lock: string) => {
  if (!isStale(lock)) return
  const takeover = `${lock}-takeover`

  if (isStale(takeover)) fs.rmdirSync(takeover)
  fs.mkdirSync(takeover, { mode: 0o700 })

  try {
    if (isStale(lock)) fs.rmdirSync(lock)
  } finally {
    fs.rmdirSync(takeover)
  }
}

const sameOwner = (owner: BigIntStats, current: BigIntStats) =>
  owner.dev === current.dev && owner.ino === current.ino && owner.birthtimeNs === current.birthtimeNs

export const acquireConfigLease = Effect.fn("ConfigLease.acquire")(function*(path: string, retries = 20) {
  const clock = yield* Clock.Clock
  const lockPath = `${path}.review-lock`
  let compromised = false
  let owner: BigIntStats | undefined

  const releaseDirectory = (target: PathLike) => {
    if (owner !== undefined && !sameOwner(owner, fs.statSync(target, { bigint: true }))) {
      throw new ConfigLeaseError({ operation: "write" })
    }

    fs.rmdirSync(target)
  }

  const leaseFileSystem = {
    ...fs,
    mkdir: (target: PathLike, callback: fs.NoParamCallback) => {
      try {
        removeStaleLock(lockPath)
      } catch {
        // Another process is removing it. The attempt below then fails and is retried.
      }

      fs.mkdir(target, { mode: 0o700 }, callback)
    },
    rmdirSync: releaseDirectory,
    rmdir: (target: PathLike, callback: (error?: NodeJS.ErrnoException | null) => void) => {
      try {
        releaseDirectory(target)
        callback(null)
      } catch {
        callback(new ConfigLeaseError({ operation: "write" }))
      }
    },
  }

  yield* Effect.acquireRelease(
    Effect.tryPromise({
      try: () => lockfile.lock(path, {
        realpath: false,
        lockfilePath: lockPath,
        // Stale locks are removed above, because the library can remove a lock that was just taken.
        stale: Number.MAX_SAFE_INTEGER,
        update: 2000,
        retries: { retries, minTimeout: 50, maxTimeout: 100, factor: 1.2 },
        onCompromised: () => { compromised = true },
        fs: leaseFileSystem,
      }),
      catch: () => new ConfigLeaseError({ operation: "busy" }),
    }),
    (release) => Effect.tryPromise({
      try: () => release(),
      catch: () => new ConfigLeaseError({ operation: "write" }),
    }).pipe(Effect.ignore),
  )
  owner = yield* Effect.try({
    try: () => fs.statSync(lockPath, { bigint: true }),
    catch: () => new ConfigLeaseError({ operation: "write" }),
  })

  const withOwnership = Effect.fn("ConfigLease.withOwnership")(function*<A>(operation: () => A) {
    return yield* Effect.try({
      try: () => {
        const current = fs.statSync(lockPath, { bigint: true })

        if (compromised || owner === undefined || !sameOwner(owner, current) || Number(current.mtimeNs / 1_000_000n) < clock.currentTimeMillisUnsafe() - STALE_MS) {
          throw new ConfigLeaseError({ operation: "write" })
        }

        return operation()
      },
      catch: () => new ConfigLeaseError({ operation: "write" }),
    })
  })

  const replace = (temporary: string) => withOwnership(() => fs.renameSync(temporary, path))

  return { replace, withOwnership }
})
