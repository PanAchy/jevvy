import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Option from "effect/Option"
import * as Path from "effect/Path"
import * as Schema from "effect/Schema"
import { parse } from "jsonc-parser"
import { readHarness } from "./harness-command.ts"
import { opencodeConfigDirectory } from "./opencode-shell.ts"

export const OPENCODE_PLUGIN = "@jevvy/permissions"

export const CLAUDE_MARKETPLACE = "jevvy"

export const CLAUDE_PLUGIN = "jevvy-permissions@jevvy"

const PluginEntry = Schema.Union([Schema.String, Schema.Struct({ package: Schema.String })])

const PluginConfig = Schema.Struct({ plugins: Schema.Array(Schema.Unknown) })

/** Every way this config names Jevvy. OpenCode removes only exact matches, so a pinned version is a separate entry. */
export const jevvyPluginSpecs = (raw: string): readonly string[] =>
  Option.match(Schema.decodeUnknownOption(PluginConfig)(parse(raw, [], { allowTrailingComma: true })), {
    onNone: () => [],
    onSome: ({ plugins }) => plugins.flatMap((entry) => Option.toArray(Schema.decodeUnknownOption(PluginEntry)(entry)))
      .map((entry) => typeof entry === "string" ? entry : entry.package)
      .filter((spec) => spec === OPENCODE_PLUGIN || spec.startsWith(`${OPENCODE_PLUGIN}@`)),
  })

/** Jevvy entries in OpenCode's global config. `None` means OpenCode could not say. */
export const opencodePlugins = Effect.fn("Init.opencodePlugins")(function*() {
  const fs = yield* FileSystem.FileSystem
  const paths = yield* Path.Path
  const directory = yield* opencodeConfigDirectory

  if (Option.isNone(directory)) return Option.none<readonly string[]>()

  const names = yield* fs.readDirectory(directory.value).pipe(Effect.orElseSucceed(() => []))

  const specs = yield* Effect.forEach(names.filter((name) => /\.jsonc?$/u.test(name)), (name) =>
    fs.readFileString(paths.join(directory.value, name)).pipe(Effect.map(jevvyPluginSpecs), Effect.orElseSucceed(() => [])))

  return Option.some<readonly string[]>([...new Set(specs.flat())])
})

const decodePlugins = Schema.decodeUnknownOption(Schema.fromJsonString(Schema.Array(Schema.Struct({ id: Schema.String }))))

const decodeMarketplaces = Schema.decodeUnknownOption(Schema.fromJsonString(Schema.Array(Schema.Struct({ name: Schema.String }))))

/** What Claude Code has of Jevvy. `None` means Claude Code could not say. */
export const claudeInstall = Effect.fn("Init.claudeInstall")(function*() {
  const plugins = (yield* readHarness("claude", ["plugin", "list", "--json"])).pipe(Option.flatMap(decodePlugins))
  const marketplaces = (yield* readHarness("claude", ["plugin", "marketplace", "list", "--json"])).pipe(Option.flatMap(decodeMarketplaces))

  return Option.all({ plugins, marketplaces }).pipe(Option.map((found) => ({
    plugin: found.plugins.some(({ id }) => id === CLAUDE_PLUGIN),
    marketplace: found.marketplaces.some(({ name }) => name === CLAUDE_MARKETPLACE),
  })))
})
