#!/usr/bin/env node

import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { NodeRuntime, NodeServices } from "@effect/platform-node"
import { Effect, Layer } from "effect"
import { Command } from "effect/cli"
import { jevvyCommand } from "../dist/init/cli.js"
import { InitPlatform } from "../dist/init/index.js"
import { RemovePlatform } from "../dist/init/remove.js"

const here = dirname(fileURLToPath(import.meta.url))

const manifest = JSON.parse(readFileSync(join(here, "..", "package.json"), "utf8"))

jevvyCommand.pipe(
  Command.run({ version: manifest.version }),
  Effect.provide(Layer.provideMerge(Layer.merge(InitPlatform.layer, RemovePlatform.layer), NodeServices.layer)),
  NodeRuntime.runMain,
)
