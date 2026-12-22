import * as Context from "effect/Context"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Layer from "effect/Layer"
import * as Option from "effect/Option"
import * as Path from "effect/Path"
import * as Schema from "effect/Schema"
import * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import { parse } from "jsonc-parser"
import { historyFileNames } from "../history/history-files.ts"
import { harnessCommand, readHarness } from "./harness-command.ts"
import type { InitHarness } from "./index.ts"
import { disableShellReview, hasShellAsk, opencodeConfigDirectory } from "./opencode-shell.ts"

const CLAUDE_MARKETPLACE = "jevvy"

const CLAUDE_PLUGIN = "jevvy-permissions@jevvy"

export class RemoveError extends Schema.TaggedError<RemoveError, { readonly brand: unique symbol }>()("RemoveError", {
  message: Schema.String,
}) {}

export interface RemovalState {
  readonly installed: readonly InitHarness[]
  /** Harnesses whose CLI is missing or failed, so Jevvy may still be installed there. */
  readonly unchecked: readonly InitHarness[]
  readonly hasConfig: boolean
  readonly hasHistory: boolean
  /** OpenCode's global config has the rule that makes it ask about every shell command. */
  readonly hasShellAsk: boolean
}

export interface RemovalPlan {
  readonly harnesses: readonly InitHarness[]
  readonly deleteConfig: boolean
  readonly deleteHistory: boolean
  readonly removeShellAsk: boolean
}

export interface RemovalResult extends RemovalPlan {
  readonly shellAskRemains: boolean
}

export class RemovePlatform extends Context.Service<RemovePlatform, {
  readonly inspect: (configPath: string) => Effect.Effect<RemovalState, RemoveError>
  readonly uninstall: (harness: InitHarness) => Effect.Effect<void, RemoveError>
  readonly removeShellAsk: Effect.Effect<boolean>
  readonly deleteConfig: (configPath: string) => Effect.Effect<void, RemoveError>
  readonly deleteHistory: (configPath: string) => Effect.Effect<void, RemoveError>
}>()("@jevvy/permissions/init/RemovePlatform") {
  static readonly layer = Layer.effect(RemovePlatform, Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem
    const paths = yield* Path.Path
    const spawner = yield* ChildProcessSpawner.ChildProcessSpawner

    const services = Context.make(FileSystem.FileSystem, fs).pipe(
      Context.add(Path.Path, paths), Context.add(ChildProcessSpawner.ChildProcessSpawner, spawner),
    )

    const run = Effect.fn("RemovePlatform.run")(function*(harness: InitHarness, args: readonly string[]) {
      const code = yield* spawner.exitCode(harnessCommand(harness, args, { inherit: true })).pipe(Effect.orElseSucceed(() => undefined))

      if (code !== 0) return yield* new RemoveError({ message: `${harness} ${args.join(" ")} failed. Your Jevvy settings and history were not deleted.` })
    })

    const metrics = (configPath: string) => paths.join(paths.dirname(configPath), "metrics")

    const removeEmptyDirectory = Effect.fn("RemovePlatform.removeEmptyDirectory")(function*(directory: string) {
      if ((yield* fs.readDirectory(directory)).length === 0) yield* fs.remove(directory, { recursive: true })
    }, (effect) => Effect.ignore(effect))

    return RemovePlatform.of({
      inspect: Effect.fn("RemovePlatform.inspect")(function*(configPath: string) {
        const [plugins, claude, shellAsk] = yield* Effect.all([opencodePlugins(), claudeInstall(), hasShellAsk()], { concurrency: "unbounded" }).pipe(Effect.provide(services))
        const found = { opencode: Option.map(plugins, (specs) => specs.length > 0), claude: Option.map(claude, ({ marketplace, plugin }) => marketplace || plugin) }
        const harnesses = ["opencode", "claude"] as const

        return {
          installed: harnesses.filter((harness) => Option.contains(found[harness], true)),
          unchecked: harnesses.filter((harness) => Option.isNone(found[harness])),
          hasConfig: yield* fs.exists(configPath),
          hasHistory: yield* fs.exists(paths.join(metrics(configPath), "history.sqlite")),
          hasShellAsk: shellAsk,
        }
      }, Effect.mapError(() => new RemoveError({ message: "Could not read Jevvy's configuration directory. Nothing was removed." }))),

      uninstall: Effect.fn("RemovePlatform.uninstall")(function*(harness: InitHarness) {
        if (harness === "opencode") {
          const specs = Option.getOrElse(yield* opencodePlugins().pipe(Effect.provide(services)), () => [])

          return yield* Effect.forEach(specs, (spec) => run("opencode", ["plugin", "remove", spec]), { concurrency: 1, discard: true })
        }

        const before = Option.getOrUndefined(yield* claudeInstall().pipe(Effect.provide(services)))

        // Removing the marketplace also uninstalls its plugin.
        if (before?.marketplace === true) yield* run("claude", ["plugin", "marketplace", "remove", CLAUDE_MARKETPLACE])

        const after = Option.getOrUndefined(yield* claudeInstall().pipe(Effect.provide(services)))

        if (after?.plugin === true) yield* run("claude", ["plugin", "uninstall", "--scope", "user", CLAUDE_PLUGIN])
      }),

      removeShellAsk: disableShellReview().pipe(Effect.provide(services)),

      deleteConfig: Effect.fn("RemovePlatform.deleteConfig")(function*(configPath: string) {
        yield* fs.remove(configPath, { force: true })
        yield* removeEmptyDirectory(paths.dirname(configPath))
      }, Effect.mapError(() => new RemoveError({ message: "Jevvy was uninstalled, but its settings could not be deleted." }))),

      deleteHistory: Effect.fn("RemovePlatform.deleteHistory")(function*(configPath: string) {
        const directory = metrics(configPath)
        yield* Effect.forEach(historyFileNames, (name) => fs.remove(paths.join(directory, name), { force: true }), { discard: true })
        yield* removeEmptyDirectory(directory)
      }, Effect.mapError(() => new RemoveError({ message: "Jevvy was uninstalled, but its review history could not be deleted." }))),
    })
  }))
}

const PluginEntry = Schema.Union([Schema.String, Schema.Struct({ package: Schema.String })])

const PluginConfig = Schema.Struct({ plugins: Schema.Array(Schema.Unknown) })

/** Every way this config names Jevvy. OpenCode removes only exact matches, so a pinned version is a separate entry. */
export const jevvyPluginSpecs = (raw: string): readonly string[] =>
  Option.match(Schema.decodeUnknownOption(PluginConfig)(parse(raw, [], { allowTrailingComma: true })), {
    onNone: () => [],
    onSome: ({ plugins }) => plugins.flatMap((entry) => Option.toArray(Schema.decodeUnknownOption(PluginEntry)(entry)))
      .map((entry) => typeof entry === "string" ? entry : entry.package)
      .filter((spec) => spec === "@jevvy/permissions" || spec.startsWith("@jevvy/permissions@")),
  })

const opencodePlugins = Effect.fn("Remove.opencodePlugins")(function*() {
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

const claudeInstall = Effect.fn("Remove.claudeInstall")(function*() {
  const plugins = (yield* readHarness("claude", ["plugin", "list", "--json"])).pipe(Option.flatMap(decodePlugins))
  const marketplaces = (yield* readHarness("claude", ["plugin", "marketplace", "list", "--json"])).pipe(Option.flatMap(decodeMarketplaces))

  return Option.all({ plugins, marketplaces }).pipe(Option.map((found) => ({
    plugin: found.plugins.some(({ id }) => id === CLAUDE_PLUGIN),
    marketplace: found.marketplaces.some(({ name }) => name === CLAUDE_MARKETPLACE),
  })))
})

/** Settings and history are shared, so they may go only when no harness still uses them. */
export const remainingHarnesses = (state: RemovalState, harnesses: readonly InitHarness[]): readonly InitHarness[] =>
  state.installed.filter((harness) => !harnesses.includes(harness))

export const removeJevvy = Effect.fn("Remove.removeJevvy")(function*(
  plan: RemovalPlan,
  state: RemovalState,
  configPath: string,
): Effect.fn.Return<RemovalResult, RemoveError, RemovePlatform> {
  const platform = yield* RemovePlatform
  yield* Effect.forEach(plan.harnesses, platform.uninstall, { concurrency: 1, discard: true })

  const removedShellAsk = plan.removeShellAsk && (yield* platform.removeShellAsk)

  if (plan.deleteHistory) yield* platform.deleteHistory(configPath)

  if (plan.deleteConfig) yield* platform.deleteConfig(configPath)

  return { ...plan, removeShellAsk: removedShellAsk, shellAskRemains: plan.harnesses.includes("opencode") && state.hasShellAsk && !removedShellAsk }
})
