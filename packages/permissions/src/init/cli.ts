import * as Effect from "effect/Effect"
import * as Option from "effect/Option"
import * as Terminal from "effect/Terminal"
import * as Command from "effect/cli/Command"
import * as Flag from "effect/cli/Flag"
import type * as Prompt from "effect/cli/Prompt"
import { globalJevvyConfigPath } from "../config.ts"
import { JevProvider } from "../core.ts"
import { checkExistingConfig, InitError, InitHarness, initializeJevvy, InitPlatform, savedReviewAskPatterns } from "./index.ts"
import type { InitPlan, InitResult } from "./index.ts"
import { planFromOptions } from "./options.ts"
import type { InitOptions } from "./options.ts"
import { executeRemove, promptRemoval, removalFromOptions } from "./remove-cli.ts"
import {
  promptInitPlan,
  showInitError,
  showInitPlan,
  showInitProgress,
  showInitResult,
  confirmInitWarning,
  confirmShellReview,
  showInitCancelled,
} from "./prompt.ts"

export interface InitFrontend<R = never> {
  readonly prompt: (configPath: string, existing: string | undefined) => Effect.Effect<InitPlan | undefined, Terminal.QuitError | InitError, R>
  readonly showProgress: Effect.Effect<void, never, R>
  readonly showError: (message: string) => Effect.Effect<void, never, R>
  readonly showResult: (result: InitResult) => Effect.Effect<void, never, R>
  readonly confirmWarning: (message: string) => Effect.Effect<boolean, Terminal.QuitError | InitError, R>
  readonly confirmShellReview: Effect.Effect<boolean, Terminal.QuitError, R>
  readonly showCancelled: Effect.Effect<void, never, R>
}

const terminalFrontend: InitFrontend<Prompt.Environment> = {
  prompt: promptInitPlan,
  showProgress: showInitProgress,
  showError: showInitError,
  showResult: showInitResult,
  confirmWarning: confirmInitWarning,
  confirmShellReview,
  showCancelled: showInitCancelled,
}

export const executeInit = Effect.fn("InitCli.execute")(function*<R>(
  frontend: InitFrontend<R>,
  configPath: string,
) {
  const platform = yield* InitPlatform
  const existing = yield* platform.readConfig(configPath)
  yield* checkExistingConfig(existing)

  const plan = yield* frontend.prompt(configPath, existing)

  if (plan === undefined) return 0

  for (const harness of plan.harnesses) {
    const warning = yield* platform.inspectHarness(harness)

    if (warning !== undefined) {
      const proceed = yield* frontend.confirmWarning(warning)

      if (!proceed) return 0
    }
  }

  const shellReview = plan.harnesses.includes("opencode")
    ? (yield* platform.inspectShellReview(savedReviewAskPatterns(existing))) ?? "unknown"
    : undefined

  const enableShellReview = shellReview === "never-asks" && (yield* frontend.confirmShellReview)

  yield* frontend.showProgress

  const result = yield* initializeJevvy({ ...plan, enableShellReview }, configPath)

  yield* frontend.showResult(shellReview === undefined ? result : { shellReview, ...result })

  return 0
}, (effect, frontend) => effect.pipe(
  Effect.catchTag("QuitError", () => frontend.showCancelled.pipe(Effect.as(0))),
  Effect.catch((error) => frontend.showError(error.message).pipe(Effect.as(1))),
))

/** Runs setup from flags. It stops instead of asking, and changes OpenCode's rules only when told to. */
export const optionsFrontend = (
  options: InitOptions & { readonly shellAsk: boolean },
  environment: Readonly<Record<string, string | undefined>>,
): InitFrontend<Terminal.Terminal> => ({
  prompt: (configPath, existing) => planFromOptions(options, existing, environment).pipe(
    Effect.tap((plan) => showInitPlan(plan, configPath)),
  ),
  showProgress: showInitProgress,
  showError: showInitError,
  showResult: showInitResult,
  confirmWarning: (message) => new InitError({ operation: "preflight", message: `${message}\nNothing was changed.` }),
  confirmShellReview: Effect.succeed(options.shellAsk),
  showCancelled: showInitCancelled,
})

const setExitCode = (code: number) => Effect.sync(() => {
  if (code !== 0) process.exitCode = code
})

const harnessFlag = Flag.Literals("harness", InitHarness.literals).pipe(Flag.atLeast(0))

const switchFlag = (name: string, description: string) => Flag.Boolean(name).pipe(Flag.withDescription(description), Flag.withDefault(false))

const yesFlag = (action: string) => switchFlag("yes", `${action} without asking. Required with any other option`).pipe(Flag.withAlias("y"))

const optionalText = (name: string, description: string) => Flag.String(name).pipe(Flag.withDescription(description), Flag.optional)

const initCommand = Command.make("init", {
  yes: yesFlag("Set up"),
  harness: harnessFlag.pipe(Flag.withDescription("Where to install Jevvy. Repeat for both")),
  provider: Flag.Literals("provider", JevProvider.literals).pipe(Flag.withDescription("Decision provider. Defaults to the saved one"), Flag.optional),
  apiKeyEnv: optionalText("api-key-env", "Environment variable that holds the API key. Defaults to the saved key, then the provider's usual variable"),
  endpoint: optionalText("endpoint", "Server URL for custom, microsoft, or laya"),
  model: optionalText("model", "Model for custom, microsoft, cloudflare, or laya"),
  accountId: optionalText("account-id", "Cloudflare account ID"),
  transcriptNotes: Flag.Boolean("transcript-notes").pipe(Flag.withDescription("Show a transcript note for each review"), Flag.optional),
  shellAsk: switchFlag("shell-ask", "If OpenCode never asks about shell commands, make it ask so Jevvy can review them"),
}, Effect.fn("InitCli.run")(function*(flags) {
  const options = {
    harnesses: [...new Set(flags.harness)],
    provider: Option.getOrUndefined(flags.provider),
    apiKeyEnv: Option.getOrUndefined(flags.apiKeyEnv),
    endpoint: Option.getOrUndefined(flags.endpoint),
    model: Option.getOrUndefined(flags.model),
    accountId: Option.getOrUndefined(flags.accountId),
    transcriptNotes: Option.getOrUndefined(flags.transcriptNotes),
    shellAsk: flags.shellAsk,
  }

  if (flags.yes) return yield* setExitCode(yield* executeInit(optionsFrontend(options, process.env), globalJevvyConfigPath()))

  if (Object.values(options).some((value) => Array.isArray(value) ? value.length > 0 : value !== undefined && value !== false)) {
    yield* showInitError("Add --yes to set up with options, or use no options to answer prompts. Nothing was changed.")

    return yield* setExitCode(1)
  }

  return yield* setExitCode(yield* executeInit(terminalFrontend, globalJevvyConfigPath()))
})).pipe(Command.withDescription("Configure Jevvy Permissions and install it in selected agent harnesses"))

const removeCommand = Command.make("remove", {
  yes: yesFlag("Remove"),
  harness: harnessFlag.pipe(Flag.withDescription("Where to remove Jevvy. Defaults to everywhere it is installed")),
  deleteConfig: switchFlag("delete-config", "Also delete Jevvy's settings and saved API key"),
  deleteHistory: switchFlag("delete-history", "Also delete the review history. It cannot be recovered"),
  removeShellAsk: switchFlag("remove-shell-ask", "Also remove the OpenCode rule that asks about every shell command, so OpenCode may run them without asking"),
}, Effect.fn("RemoveCli.run")(function*({ yes, harness, ...flags }) {
  const options = { ...flags, harnesses: [...new Set(harness)] }

  if (yes) return yield* setExitCode(yield* executeRemove(removalFromOptions(options), globalJevvyConfigPath()))

  if (options.harnesses.length > 0 || options.deleteConfig || options.deleteHistory || options.removeShellAsk) {
    yield* showInitError("Add --yes to remove with options, or use no options to answer prompts. Nothing was changed.")

    return yield* setExitCode(1)
  }

  return yield* setExitCode(yield* executeRemove(promptRemoval, globalJevvyConfigPath()))
})).pipe(Command.withDescription("Uninstall Jevvy Permissions. Settings and history are kept unless you choose to delete them"))

export const jevvyCommand = Command.make("jevvy").pipe(
  Command.withDescription("Configure Jevvy Permissions"),
  Command.withSubcommands([initCommand, removeCommand]),
)
