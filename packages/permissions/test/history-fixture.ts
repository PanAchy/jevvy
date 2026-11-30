import * as NodeServices from "@effect/platform-node/NodeServices"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Path from "effect/Path"

export const makeHistoryFixture = Effect.gen(function*() {
  const fs = yield* FileSystem.FileSystem
  const paths = yield* Path.Path
  const directory = yield* fs.makeTempDirectoryScoped({ prefix: "jevvy-history-test-" })
  const root = yield* fs.realPath(directory)

  return { fs, paths, root }
}).pipe(Effect.provide(NodeServices.layer))

export const withHistoryFixture = <A, E, R>(
  use: (fixture: Effect.Success<typeof makeHistoryFixture>) => Effect.Effect<A, E, R>,
) => makeHistoryFixture.pipe(Effect.flatMap(use), Effect.scoped)
