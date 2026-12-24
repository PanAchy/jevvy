import * as Context from "effect/Context"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Layer from "effect/Layer"
import * as Option from "effect/Option"
import * as Path from "effect/Path"
import * as Schema from "effect/Schema"
import * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import { providerHealthPath } from "../config-path.ts"
import { historyFileNames } from "../history/history-files.ts"
import { linkTarget, removeUnfinishedWrites } from "../config-file.ts"
import { harnessCommand, hasHarnessCommand } from "./harness-command.ts"
import type { InitHarness } from "./index.ts"
import { claudeInstall, CLAUDE_MARKETPLACE, CLAUDE_PLUGIN, opencodePlugins } from "./installed.ts"
import { disableShellReview, hasShellAsk } from "./opencode-shell.ts"

export class RemoveError extends Schema.TaggedError<RemoveError, { readonly brand: unique symbol }>()("RemoveError", {
  message: Schema.String,
}) {}

export interface RemovalState {
  readonly installed: readonly InitHarness[]
  /** Harnesses whose CLI is missing or failed, so Jevvy may still be installed there. */
  readonly unchecked: readonly InitHarness[]
  /** The unchecked harnesses whose command exists. Those may still use Jevvy's settings. */
  readonly failed: readonly InitHarness[]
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
        const unchecked = harnesses.filter((harness) => Option.isNone(found[harness]))

        return {
          installed: harnesses.filter((harness) => Option.contains(found[harness], true)),
          unchecked,
          failed: yield* Effect.filter(unchecked, (harness) => hasHarnessCommand(harness)).pipe(Effect.provide(services)),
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
        const target = yield* linkTarget(configPath).pipe(Effect.provide(services))

        for (const path of new Set([target, configPath])) {
          yield* fs.remove(path, { force: true })
          yield* removeUnfinishedWrites(paths.dirname(path)).pipe(Effect.provide(services))
        }

        yield* fs.remove(providerHealthPath(configPath), { force: true })
        yield* removeEmptyDirectory(paths.dirname(configPath))
      }, Effect.mapError(() => new RemoveError({ message: "Jevvy was uninstalled, but its settings could not be deleted." }))),

      deleteHistory: Effect.fn("RemovePlatform.deleteHistory")(function*(configPath: string) {
        const directory = metrics(configPath)

        // Without a history, a folder with this name is not Jevvy's.
        if (!(yield* fs.exists(paths.join(directory, "history.sqlite")))) return
        yield* Effect.forEach(historyFileNames, (name) => fs.remove(paths.join(directory, name), { force: true }), { discard: true })
        yield* removeEmptyDirectory(directory)
      }, Effect.mapError(() => new RemoveError({ message: "Jevvy was uninstalled, but its review history could not be deleted." }))),
    })
  }))
}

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
