import * as Effect from "effect/Effect"
import type * as Terminal from "effect/Terminal"
import type * as Prompt from "effect/cli/Prompt"
import * as Controls from "./controls.ts"
import { harnessLabels } from "./index.ts"
import type { InitHarness } from "./index.ts"
import { RemoveError, remainingHarnesses, removeJevvy, RemovePlatform } from "./remove.ts"
import type { RemovalPlan, RemovalResult, RemovalState } from "./remove.ts"
import { showInitSection } from "./theme.ts"

export interface RemoveOptions {
  readonly harnesses: readonly InitHarness[]
  readonly deleteConfig: boolean
  readonly deleteHistory: boolean
  readonly removeShellAsk: boolean
}

type ChooseRemoval<R> = (state: RemovalState, configPath: string) => Effect.Effect<RemovalPlan | undefined, Terminal.QuitError | RemoveError, R>

const labels = (harnesses: readonly InitHarness[]): string => harnesses.map((harness) => harnessLabels[harness]).join(" and ")

const showCancelled = showInitSection("Nothing was removed")

export const removalFromOptions = (options: RemoveOptions): ChooseRemoval<never> => (state) => {
  const harnesses = options.harnesses.length === 0 ? state.installed : options.harnesses
  const unchecked = options.harnesses.filter((harness) => state.unchecked.includes(harness))

  if (unchecked.length > 0) {
    return new RemoveError({ message: `Could not check ${labels(unchecked)}. Make sure its command works, then try again. Nothing was removed.` })
  }

  const remaining = remainingHarnesses(state, harnesses)

  if (remaining.length > 0 && (options.deleteConfig || options.deleteHistory)) {
    return new RemoveError({ message: `${labels(remaining)} still uses Jevvy's settings and history. Remove it there too, or leave out --delete-config and --delete-history. Nothing was removed.` })
  }

  const failed = state.failed.filter((harness) => !harnesses.includes(harness))

  if (failed.length > 0 && (options.deleteConfig || options.deleteHistory)) {
    return new RemoveError({ message: `Could not check whether ${labels(failed)} still uses Jevvy's settings and history. Make sure its command works, or leave out --delete-config and --delete-history. Nothing was removed.` })
  }

  return Effect.succeed({ ...options, harnesses: harnesses.filter((harness) => state.installed.includes(harness)) })
}

export const promptRemoval: ChooseRemoval<Prompt.Environment> = Effect.fn("Remove.prompt")(function*(state, configPath) {
  const harnesses = state.installed.length === 0 ? [] : yield* Controls.multiSelect<InitHarness>({
    message: "Remove Jevvy Permissions from which harnesses?",
    choices: state.installed.map((value) => ({ value, title: harnessLabels[value], description: "installed", selected: true })),
    min: 1,
  })

  const shared = remainingHarnesses(state, harnesses).length > 0 || state.failed.length > 0

  const removeShellAsk = harnesses.includes("opencode") && state.hasShellAsk && (yield* Controls.confirm({
    message: "OpenCode is set to ask about every shell command. Let it run them without asking instead?", initial: false,
  }))

  const deleteConfig = !shared && state.hasConfig && (yield* Controls.confirm({
    message: "Delete Jevvy's settings, including any saved API key?", initial: false,
  }))

  const deleteHistory = !shared && state.hasHistory && (yield* Controls.confirm({
    message: "Delete the review history? It cannot be recovered.", initial: false,
  }))

  if (harnesses.length === 0 && !deleteConfig && !deleteHistory) return undefined

  yield* showInitSection("Review removal", [
    ...(harnesses.length === 0 ? [] : [`Uninstall from ${labels(harnesses)}`]),
    ...(removeShellAsk ? ["Stop OpenCode asking about every shell command"] : []),
    ...(deleteConfig ? [`Delete settings: ${configPath}`] : []),
    ...(deleteHistory ? ["Delete review history"] : []),
  ].join("\n"))

  return (yield* Controls.confirm({ message: "Continue?", initial: true }))
    ? { harnesses, removeShellAsk, deleteConfig, deleteHistory }
    : undefined
})

export const removalSummary = (result: RemovalResult, state: RemovalState, configPath: string): string => {
  const keepsConfig = state.hasConfig && !result.deleteConfig
  const keepsHistory = state.hasHistory && !result.deleteHistory

  return [
    ...(result.harnesses.length === 0 ? [] : [`Restart ${labels(result.harnesses)} to finish.`]),
    ...(result.removeShellAsk ? ["OpenCode no longer asks about every shell command."] : []),
    ...(result.shellAskRemains ? ['OpenCode still asks you about every shell command. To stop that, remove { "action": "shell", "resource": "*", "effect": "ask" } from permissions in its global config.'] : []),
    ...(keepsConfig ? [`Kept settings: ${configPath}`] : []),
    ...(keepsHistory ? ["Kept review history: the metrics folder beside those settings"] : []),
    ...(state.unchecked.length === 0 ? [] : [`Could not check ${labels(state.unchecked)}, because its command is missing or failed.`]),
  ].join("\n")
}

export const executeRemove = Effect.fn("RemoveCli.execute")(function*<R>(choose: ChooseRemoval<R>, configPath: string) {
  const platform = yield* RemovePlatform
  const state = yield* platform.inspect(configPath)
  const plan = yield* choose(state, configPath)

  if (plan === undefined) {
    yield* state.installed.length === 0
      ? showInitSection("Jevvy Permissions is not installed", state.unchecked.length === 0 ? undefined : `Could not check ${labels(state.unchecked)}, because its command is missing or failed.`)
      : showCancelled

    return 0
  }

  const result = yield* removeJevvy(plan, state, configPath)

  yield* showInitSection(
    result.harnesses.length === 0 ? "Jevvy Permissions was not installed" : `Removed Jevvy Permissions from ${labels(result.harnesses)}`,
    removalSummary(result, state, configPath) || undefined,
  )

  return 0
}, (effect) => effect.pipe(
  Effect.catchTag("QuitError", () => showCancelled.pipe(Effect.as(0))),
  Effect.catchTag("RemoveError", (error) => showInitSection("Jevvy Permissions was not fully removed", error.message).pipe(Effect.as(1))),
))
