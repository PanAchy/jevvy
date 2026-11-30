#!/usr/bin/env node

import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Layer from "effect/Layer"
import * as Path from "effect/Path"
import * as NodeFileSystem from "@effect/platform-node/NodeFileSystem"
import * as NodePath from "@effect/platform-node/NodePath"

const replaceOne = (content, relative, absolute) => {
  const occurrences = content.split(relative).length - 1

  if (occurrences !== 1) throw new Error(`expected one README reference to ${relative}, found ${occurrences}`)

  return content.replace(relative, absolute)
}

const createReadme = (rootReadme) => {
  const withOpenCodeDemo = replaceOne(
    rootReadme,
    "./assets/jevvy-demo.gif",
    "https://raw.githubusercontent.com/PanAchy/jevvy/main/assets/jevvy-demo.gif",
  )

  const withClaudeDemo = replaceOne(
    withOpenCodeDemo,
    "./assets/jevvy-claude-demo.gif",
    "https://raw.githubusercontent.com/PanAchy/jevvy/main/assets/jevvy-claude-demo.gif",
  )

  const withDarkPermissionFlow = replaceOne(
    withClaudeDemo,
    "./assets/jevvy-permission-flow-dark.png",
    "https://raw.githubusercontent.com/PanAchy/jevvy/main/assets/jevvy-permission-flow-dark.png",
  )

  const withLightPermissionFlow = replaceOne(
    withDarkPermissionFlow,
    "./assets/jevvy-permission-flow-light.png",
    "https://raw.githubusercontent.com/PanAchy/jevvy/main/assets/jevvy-permission-flow-light.png",
  )

  const withToggleDemo = replaceOne(
    withLightPermissionFlow,
    "./assets/jevvy-toggle.gif",
    "https://raw.githubusercontent.com/PanAchy/jevvy/main/assets/jevvy-toggle.gif",
  )

  return replaceOne(
    withToggleDemo,
    "./assets/jevvy-indicator.svg",
    "https://raw.githubusercontent.com/PanAchy/jevvy/main/assets/jevvy-indicator.svg",
  )
}

const command = process.argv[2]

await Effect.runPromise(
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const paths = yield* Path.Path
    const root = paths.dirname(paths.dirname(yield* paths.fromFileUrl(new URL(import.meta.url))))
    const source = paths.join(root, "README.md")
    const destination = paths.join(root, "packages", "permissions", "README.md")
    const packageReadme = createReadme(yield* fs.readFileString(source))

    if (command === "prepare") {
      if ((yield* fs.exists(destination)) && (yield* fs.readFileString(destination)) !== packageReadme) {
        throw new Error(`refusing to overwrite ${destination}`)
      }

      yield* fs.writeFileString(destination, packageReadme)
    } else if (command === "clean") {
      if (!(yield* fs.exists(destination))) return

      if ((yield* fs.readFileString(destination)) !== packageReadme) {
        throw new Error(`refusing to remove modified ${destination}`)
      }

      yield* fs.remove(destination)
    } else {
      throw new Error("usage: package-readme.mjs <prepare|clean>")
    }
  }).pipe(Effect.provide(Layer.merge(NodeFileSystem.layer, NodePath.layer))),
)
