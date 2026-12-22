import * as Effect from "effect/Effect"
import * as Terminal from "effect/Terminal"
import * as Command from "effect/cli/Command"
import type * as Prompt from "effect/cli/Prompt"
import { globalJevvyConfigPath } from "../config.ts"
import { initializeJevvy, InitPlatform, savedReviewAskPatterns } from "./index.ts"
import type { InitPlan, InitResult } from "./index.ts"
import {
  promptInitPlan,
  showInitError,
  showInitProgress,
  showInitResult,
  confirmInitWarning,
  confirmShellReview,
  showInitCancelled,
} from "./prompt.ts"

export interface InitFrontend<R = never> {
  readonly prompt: (configPath: string, existing: string | undefined) => Effect.Effect<InitPlan | undefined, Terminal.QuitError, R>
  readonly showProgress: Effect.Effect<void, never, R>
  readonly showError: (message: string) => Effect.Effect<void, never, R>
  readonly showResult: (result: InitResult) => Effect.Effect<void, never, R>
  readonly confirmWarning: (message: string) => Effect.Effect<boolean, Terminal.QuitError, R>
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

const runInit = Effect.fn("InitCli.run")(function*() {
  const code = yield* executeInit(terminalFrontend, globalJevvyConfigPath())

  if (code !== 0) process.exitCode = code
})

const initCommand = Command.make("init", {}, runInit).pipe(
  Command.withDescription("Configure Jevvy Permissions and install it in selected agent harnesses"),
)

export const jevvyCommand = Command.make("jevvy").pipe(
  Command.withDescription("Configure Jevvy Permissions"),
  Command.withSubcommands([initCommand]),
)
