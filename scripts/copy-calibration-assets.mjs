#!/usr/bin/env node

import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Layer from "effect/Layer"
import * as Path from "effect/Path"
import * as NodeFileSystem from "@effect/platform-node/NodeFileSystem"
import * as NodePath from "@effect/platform-node/NodePath"

await Effect.runPromise(
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const paths = yield* Path.Path
    const root = paths.dirname(paths.dirname(yield* paths.fromFileUrl(new URL(import.meta.url))))
    const destination = paths.join(root, "packages", "permissions", "dist", "calibration", "commands.json")
    yield* fs.makeDirectory(paths.dirname(destination), { recursive: true })
    yield* fs.copyFile(paths.join(root, "eval", "commands.json"), destination)
  }).pipe(Effect.provide(Layer.merge(NodeFileSystem.layer, NodePath.layer))),
)
