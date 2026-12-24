import { Effect, FileSystem, Path, Schema } from "effect"
import { acquireConfigLease } from "./config-lease.ts"

export class ConfigFileError extends Schema.TaggedError<ConfigFileError, { readonly brand: unique symbol }>()("ConfigFileError", {
  operation: Schema.Literals(["read", "busy", "write"]),
}) {}

const UNFINISHED_WRITE = ".jevvy-write-"

/** Removes what a killed process left behind, since it can hold an API key. Call it only while holding the lease. */
export const removeUnfinishedWrites = Effect.fn("ConfigFile.removeUnfinishedWrites")(function*(directory: string) {
  const fs = yield* FileSystem.FileSystem
  const paths = yield* Path.Path
  const names = yield* fs.readDirectory(directory)

  yield* Effect.forEach(names.filter((name) => name.startsWith(UNFINISHED_WRITE)), (name) =>
    fs.remove(paths.join(directory, name), { recursive: true, force: true }), { discard: true })
}, (effect) => Effect.ignore(effect))

/** The file a link leads to, even when that file does not exist yet. */
export const linkTarget = Effect.fn("ConfigFile.linkTarget")(function*(path: string) {
  const fs = yield* FileSystem.FileSystem
  const paths = yield* Path.Path

  return yield* fs.realPath(path).pipe(
    Effect.catch(() => fs.readLink(path).pipe(Effect.map((link) => paths.resolve(paths.dirname(path), link)))),
    Effect.orElseSucceed(() => path),
  )
})

type Prepare = (temporary: string, content: string) => Effect.Effect<void, ConfigFileError>

export const createConfigFile = Effect.fn("ConfigFile.create")(function*(path: string, prepare?: Prepare) {
  const fs = yield* FileSystem.FileSystem
  const paths = yield* Path.Path

  const read = Effect.fn("ConfigFile.read")(function*() {
    return yield* fs.readFileString(path).pipe(
      Effect.catchReason("PlatformError", "NotFound", () => Effect.undefined),
      Effect.mapError(() => new ConfigFileError({ operation: "read" })),
    )
  })

  const update = Effect.fn("ConfigFile.update")(function*<A, E, R>(
    edit: (raw: string | undefined) => Effect.Effect<{ readonly content: string; readonly value: A }, E, R>,
  ) {
    return yield* Effect.scoped(Effect.gen(function*() {
      // A dotfile manager may link the configuration. Replacing the link would silently disconnect it.
      const target = yield* linkTarget(path)
      const directory = paths.dirname(target)

      yield* fs.makeDirectory(directory, { recursive: true, mode: 0o700 }).pipe(
        Effect.mapError(() => new ConfigFileError({ operation: "write" })),
      )

      // Replacing a file needs only a writable folder, so a read-only file must be refused here.
      yield* fs.access(target, { writable: true }).pipe(
        Effect.catchReason("PlatformError", "NotFound", () => Effect.void),
        Effect.mapError(() => new ConfigFileError({ operation: "write" })),
      )

      const lease = yield* acquireConfigLease(target).pipe(
        Effect.mapError((error) => new ConfigFileError({ operation: error.operation })),
      )

      const edited = yield* edit(yield* read())

      yield* removeUnfinishedWrites(directory)

      const temporary = yield* fs.makeTempFileScoped({ directory, prefix: UNFINISHED_WRITE }).pipe(
        Effect.mapError(() => new ConfigFileError({ operation: "write" })),
      )

      yield* fs.chmod(temporary, 0o600).pipe(Effect.mapError(() => new ConfigFileError({ operation: "write" })))
      yield* prepare === undefined
        ? fs.writeFileString(temporary, edited.content).pipe(Effect.mapError(() => new ConfigFileError({ operation: "write" })))
        : prepare(temporary, edited.content)
      yield* lease.replace(temporary).pipe(
        Effect.mapError((error) => new ConfigFileError({ operation: error.operation })),
      )

      return edited.value
    }))
  }, Effect.provideService(FileSystem.FileSystem, fs), Effect.provideService(Path.Path, paths), Effect.uninterruptible)

  return { read, update }
})

export type ConfigFile = Effect.Success<ReturnType<typeof createConfigFile>>
