import * as Effect from "effect/Effect"
import * as Cause from "effect/Cause"
import type * as Scope from "effect/Scope"
import { globalJevvyConfigPath, loadJevvyConfig } from "../config.ts"
import { createPermissionReviewer } from "../engine.ts"
import type { PermissionReviewer } from "../engine.ts"
import {
  createConfiguredProvider,
  providerApiKeyEnvironment,
  providerDisplayName,
} from "../providers.ts"
import type { BuiltInProvider } from "../providers.ts"
import { inspectAskEligibility } from "./ask-rules.ts"
import { createProviderHealthStore } from "./provider-health-store.ts"
import { decodeClaudeHookEvent, permissionReviewOutput, sessionStartOutput } from "./evaluate.ts"
import type { HistoryObserver } from "../history.ts"
import { observeReview } from "../history.ts"
import type { JevProvider } from "../core.ts"
import type { ClaudeHookOutput } from "./evaluate.ts"
import { withReviewEnabled } from "../review-control.ts"
import type { ReviewControl } from "../review-control.ts"
import { defaultApprovalQuestions } from "../questions.ts"
import type { ApprovalQuestions } from "../questions.ts"
import { reviewNote } from "../review-note.ts"
import type { ReviewOutcome } from "../review-note.ts"

/** Claude Code stops the hook after 10 seconds. Ending sooner lets Jevvy record that the provider did not answer. */
const MAX_REVIEW_MS = 8000

export type ClaudeReviewerSetup =
  | { readonly kind: "ready"; readonly reviewer: PermissionReviewer }
  | { readonly kind: "unavailable"; readonly message: string }

export type ClaudeConfigurationLoader<C, E, R = never> = () => Effect.Effect<
  { readonly kind: "configured"; readonly reviewAskPatterns: readonly string[]; readonly configuration: C; readonly noteQuestions?: ApprovalQuestions; readonly history?: ClaudeHistoryConfiguration }
  | { readonly kind: "unavailable"; readonly message: string }, E, R>

export type ClaudeAskLoader<R = never> = (cwd: string) => Effect.Effect<readonly string[] | undefined, never, R>

export interface ClaudeHistoryConfiguration {
  readonly enabled: boolean
  readonly configPath: string
  readonly provider: JevProvider
}

export type ClaudeHistoryLoader = (configuration: ClaudeHistoryConfiguration) => Effect.Effect<HistoryObserver | undefined, never, Scope.Scope>

/** `message` is the session start block. `reason` is the same guidance on one line, for a notification. */
const unavailable = (summary: string, actions: readonly string[]) => ({
  kind: "unavailable",
  message: ["\n⚠ Jevvy setup required!", "", summary, ...actions, "", "Claude Code permissions are unchanged."].join("\n"),
  reason: [summary, ...actions].join(" "),
} as const)

export const missingClaudeConfiguration = (configPath: string) =>
  unavailable("Auto-approval is off because no provider is configured.", [
    "Run: npx @jevvy/permissions init",
    `Or configure ${configPath} manually.`,
  ])

export const invalidClaudeConfiguration = (configPath: string, detail: string) =>
  unavailable(`Auto-approval is off because ${configPath} is invalid: ${detail}.`, [
    "Fix the file before enabling auto-approval.",
  ])

export const missingClaudeCredential = (provider: BuiltInProvider, configPath: string) =>
  unavailable(`Auto-approval is off because ${providerDisplayName(provider)} has no credential available to Claude Code.`, [
    `Set ${providerApiKeyEnvironment(provider)} or add providers.${provider}.apiKey to ${configPath}.`,
    "Or run: npx @jevvy/permissions init",
  ])

export const loadClaudeConfiguration = Effect.fn("ClaudeCode.loadConfiguration")(function*() {
  const configPath = globalJevvyConfigPath()
  const config = yield* loadJevvyConfig(configPath)

  if (config.kind === "invalid") {
    return invalidClaudeConfiguration(configPath, config.message)
  }

  if (config.kind === "unconfigured") {
    return missingClaudeConfiguration(configPath)
  }

  const questions = config.kind === "custom-policy" ? config.questions : defaultApprovalQuestions

  return {
    kind: "configured",
    noteQuestions: config.transcriptNotes ? questions : undefined,
    reviewAskPatterns: config.reviewAskPatterns.claude,
    configuration: { config, configPath },
    history: { enabled: config.historyEnabled, configPath, provider: config.selection.provider },
  } as const
})

type ClaudeConfiguration = Extract<Effect.Success<ReturnType<typeof loadClaudeConfiguration>>, { kind: "configured" }>["configuration"]

const connectClaudeProvider = ({ config, configPath }: ClaudeConfiguration) => {
  const selected = createConfiguredProvider(config.selection)

  if (selected !== undefined) return { kind: "connected", selected } as const

  if (config.selection.provider === "custom") {
    return unavailable(`Auto-approval is off because the custom provider could not be initialized from ${configPath}.`, [
      "Fix the file, or run: npx @jevvy/permissions init",
    ])
  }

  return missingClaudeCredential(config.selection.provider, configPath)
}

/** Why Jevvy cannot review Claude Code commands, or undefined when setup is complete. */
export const findClaudeSetupProblem = Effect.fn("ClaudeCode.findSetupProblem")(function*() {
  const loaded = yield* loadClaudeConfiguration()
  const setup = loaded.kind === "configured" ? connectClaudeProvider(loaded.configuration) : loaded

  return setup.kind === "unavailable" ? setup.reason : undefined
})

export const acquireClaudeReviewer = Effect.fn("ClaudeCode.acquireReviewer")(function*(configuration: ClaudeConfiguration) {
  const connected = connectClaudeProvider(configuration)

  if (connected.kind === "unavailable") return connected
  const { config } = configuration

  const reviewer = yield* createPermissionReviewer(connected.selected.client, {
    questions: config.kind === "custom-policy" ? config.questions : undefined,
    timeoutMs: Math.min(config.timeoutMs, MAX_REVIEW_MS),
    provider: connected.selected.provider,
    healthStore: yield* createProviderHealthStore(configuration.configPath, config.selection),
  })

  return { kind: "ready", reviewer } as const
})

export const createClaudeHookHandler = <C, E, R, ReviewerE, ReviewerR, AsksR>(
  loadConfiguration: ClaudeConfigurationLoader<C, E, R>,
  acquireReviewer: (configuration: C) => Effect.Effect<ClaudeReviewerSetup, ReviewerE, ReviewerR>,
  loadAsks: ClaudeAskLoader<AsksR>,
  control?: Pick<ReviewControl, "read">,
  loadHistory?: ClaudeHistoryLoader,
  checkHistory?: (configuration: ClaudeHistoryConfiguration) => Effect.Effect<string | undefined>,
): ((raw: string) => Effect.Effect<ClaudeHookOutput | undefined, never, R | ReviewerR | AsksR>) =>
  Effect.fn("ClaudeCode.handleHookEvent")(function*(raw) {
    const event = decodeClaudeHookEvent(raw)

    if (event === undefined) return undefined

    if (event.hook_event_name === "PermissionRequest" && event.jevvy_reviewed === true) return undefined

    const review = Effect.scoped(Effect.gen(function*() {
      const asks = event.hook_event_name === "PermissionRequest" ? yield* loadAsks(event.cwd) : []

      if (asks === undefined) return undefined

      const loaded = yield* loadConfiguration().pipe(
        Effect.match({
          onFailure: () => undefined,
          onSuccess: (loaded) => loaded,
        }),
      )

      if (loaded === undefined) return undefined

      const noteQuestions = loaded.kind === "configured" ? loaded.noteQuestions : undefined
      const noteFor = (outcome: ReviewOutcome) => noteQuestions === undefined ? undefined : reviewNote(outcome, noteQuestions)

      const eligibility = loaded.kind === "configured" && event.hook_event_name === "PermissionRequest"
        ? inspectAskEligibility(event.tool_input.command, asks, loaded.reviewAskPatterns)
        : "review"

      if (eligibility === "unreliable") return permissionReviewOutput(undefined, noteFor("unidentified"))

      const historyConfig = loaded.kind === "configured" ? loaded.history : undefined

      const observer = event.hook_event_name === "PermissionRequest" && historyConfig?.enabled === true && loadHistory !== undefined
        ? yield* Effect.suspend(() => loadHistory(historyConfig)).pipe(
          Effect.catchCauseIf((cause) => !Cause.hasInterrupts(cause), () => Effect.undefined),
        )
        : undefined

      const history = observer !== undefined && historyConfig !== undefined ? { observer, provider: historyConfig.provider } : undefined

      if (eligibility === "host-ask") {
        if (event.hook_event_name === "PermissionRequest") {
          yield* observeReview(event.tool_input.command, Effect.succeed("explicit-ask" as const), history)
        }

        return permissionReviewOutput(undefined, noteFor("explicit-ask"))
      }

      const setup = loaded.kind === "unavailable" ? loaded : yield* acquireReviewer(loaded.configuration).pipe(
        Effect.match({ onFailure: () => undefined, onSuccess: (ready) => ready }),
      )

      if (setup === undefined) return undefined

      if (event.hook_event_name === "SessionStart") {
        const historyProblem = historyConfig?.enabled === true && checkHistory !== undefined ? yield* checkHistory(historyConfig) : undefined
        const messages = [setup.kind === "unavailable" ? setup.message : undefined, historyProblem].filter((message) => message !== undefined)

        return sessionStartOutput(messages.length === 0 ? undefined : messages.join("\n\n"))
      }

      if (setup.kind === "unavailable") return undefined

      const result = yield* observeReview(event.tool_input.command,
        setup.reviewer.review({ action: "shell", resources: [event.tool_input.command] }), history)

      return permissionReviewOutput(result, noteFor(result))
    }))

    if (event.hook_event_name === "PermissionRequest" && control !== undefined) {
      return yield* withReviewEnabled(control, "claude", review)
    }

    return yield* review
  })
