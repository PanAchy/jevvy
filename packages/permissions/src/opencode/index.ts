import { Plugin } from "@opencode/plugin/effect"
import * as Effect from "effect/Effect"
import * as Cause from "effect/Cause"
import * as Equal from "effect/Equal"
import * as Exit from "effect/Exit"
import * as Layer from "effect/Layer"
import * as Schema from "effect/Schema"
import * as Scope from "effect/Scope"
import * as Semaphore from "effect/Semaphore"
import * as NodeFileSystem from "@effect/platform-node/NodeFileSystem"
import * as NodePath from "@effect/platform-node/NodePath"
import { globalJevvyConfigPath, loadJevvyConfig } from "../config.ts"
import type { JevvyConfig } from "../config.ts"
import { createPermissionReviewer } from "../engine.ts"
import { createConfiguredProvider, shippedPolicyProvenance } from "../providers.ts"
import type { ProviderSelection } from "../providers.ts"
import { apiKeyFromCredential, withOpenCodeCredential } from "./credential.ts"
import { createEvaluate } from "./evaluate.ts"
import type { EvaluationEvent } from "./evaluate.ts"
import type { HistoryObserver } from "../history.ts"
import { createHistoryObserver } from "../history/observer.ts"
import { historyWorkersLayer } from "../history/history-transport.ts"
import { captureShellInvocation, commandFor, withShellCall } from "./command-capture.ts"
import { hasExplicitAsk, shellReviewMode } from "./ask-rule.ts"
import { createReviewControl } from "../review-control.ts"
import type { ReviewControlError } from "../review-control.ts"
import { inactiveReason } from "../review-state.ts"
import type { ReviewStatus } from "../review-state.ts"
import { JevvyControl } from "./rpc.ts"
import { createReviewCommand } from "./command.ts"
import { createTranscriptNote, hideTranscriptNotes } from "./transcript-note.ts"
import { defaultApprovalQuestions } from "../questions.ts"
import {
  idleMessage,
  invalidConfigurationMessage,
  missingConfigurationMessage,
  missingCredentialMessage,
  missingOpenCodeCredentialMessage,
  unreadableConfigurationMessage,
} from "./setup.ts"

class PluginSetupError extends Schema.TaggedError<PluginSetupError, { readonly brand: unique symbol }>()("PluginSetupError", { message: Schema.String }) {}

/** Everything built from one version of the configuration. */
interface ActiveReview {
  readonly selection?: ProviderSelection
  readonly evaluate: (event: EvaluationEvent) => Effect.Effect<void>
  readonly reviewAskPatterns: readonly string[]
  readonly setupProblem?: string
}

type ConfiguredJevvy = Exclude<JevvyConfig, { readonly kind: "invalid" | "unconfigured" }>

const LOOKUP_TIMEOUT = "2 seconds"

export default Plugin.define({
  id: "jevvy.permissions",
  effect: Effect.fn("JevvyPlugin.setup")(function*(ctx) {
    const configPath = globalJevvyConfigPath()
    const control = yield* createReviewControl(configPath).pipe(Effect.provide(Layer.merge(NodeFileSystem.layer, NodePath.layer)))
    const pluginScope = yield* Effect.scope
    const loading = yield* Semaphore.make(1)
    let loaded: JevvyConfig | undefined
    let active: ActiveReview | undefined
    let history: { readonly scope: Scope.Closeable; readonly observer: HistoryObserver | undefined } | undefined
    let historyProblem: string | undefined

    const inspectWith = (reviewAskPatterns: readonly string[]) => (event: EvaluationEvent) => Effect.gen(function*() {
      const command = yield* commandFor(event)

      if (command === undefined) return undefined

      const session = yield* ctx.session.get({ sessionID: event.sessionID })
      const agentID = event.agent ?? session.agent

      if (agentID === undefined) return undefined

      const agent = yield* ctx.agent.get({ agentID, location: { directory: session.location.directory } })

      return {
        command,
        explicitAsk: hasExplicitAsk(event.action, event.resources, [
          ...agent.data.permissions,
          ...session.permissions ?? [],
        ], reviewAskPatterns, event.metadata?.reason === undefined),
      }
    }).pipe(Effect.orElseSucceed(() => undefined))

    /** The selection with its current OpenCode key, or undefined when OpenCode could not say. */
    const withCurrentKey = Effect.fn("JevvyPlugin.withCurrentKey")(function*(selection: ProviderSelection) {
      if (selection.provider === "laya" || selection.provider === "custom" || selection.provider === "openai" || selection.provider === "microsoft" || selection.provider === "cloudflare") return selection

      return yield* withOpenCodeCredential(selection, (integrationID) => Effect.gen(function*() {
        const connection = yield* ctx.integration.connection.active(integrationID)

        if (connection === undefined) return undefined

        if (connection.type === "credential" && connection.method === "oauth") return undefined

        const credential = yield* ctx.integration.connection.resolve(connection)

        return apiKeyFromCredential(credential)
      })).pipe(
        Effect.catchCauseIf((cause) => !Cause.hasInterrupts(cause), () => Effect.undefined),
        Effect.timeoutOrElse({ duration: LOOKUP_TIMEOUT, orElse: () => Effect.undefined }),
      )
    })

    const connect = Effect.fn("JevvyPlugin.connect")(function*(selection: ProviderSelection) {
      const selected = createConfiguredProvider(selection)

      if (selected !== undefined) return selected

      if (selection.provider === "custom") {
        return yield* new PluginSetupError({ message: "Jevvy could not construct the configured custom provider" })
      }

      if ("opencodeCredential" in selection && selection.opencodeCredential !== undefined) {
        return yield* new PluginSetupError({
          message: missingOpenCodeCredentialMessage(selection.provider, selection.opencodeCredential, configPath),
        })
      }

      return yield* new PluginSetupError({ message: missingCredentialMessage(selection.provider, configPath) })
    })

    /** Kept while the rest of the configuration changes, so reviews under way are still recorded. */
    const historyFor = Effect.fn("JevvyPlugin.historyFor")(function*(enabled: boolean) {
      if (enabled && history !== undefined) return history.observer

      if (!enabled) {
        const previous = history
        history = undefined
        historyProblem = undefined

        if (previous !== undefined) yield* Scope.close(previous.scope, Exit.void).pipe(Effect.forkIn(pluginScope))

        return undefined
      }

      const scope = yield* Scope.fork(pluginScope)

      const observer = yield* createHistoryObserver({
        enabled,
        lifetime: "host",
        configPath,
        report: (message) => {
          if (history !== undefined && history.scope !== scope) return

          if (message === historyProblem) return

          historyProblem = message

          if (message !== undefined) console.warn(message)
        },
      }).pipe(Effect.provide(historyWorkersLayer), Scope.provide(scope))

      history = { scope, observer }

      return observer
    })

    const build = Effect.fn("JevvyPlugin.build")(function*(config: ConfiguredJevvy, selection: ProviderSelection) {
      const selected = yield* connect(selection)
      const questions = config.kind === "custom-policy" ? config.questions : undefined
      const reviewAskPatterns = config.reviewAskPatterns.opencode

      const reviewer = yield* createPermissionReviewer(selected.client, {
        questions,
        timeoutMs: config.timeoutMs,
        provider: selected.provider,
      }).pipe(Effect.orDie)

      const observer = yield* historyFor(config.historyEnabled)

      console.info("[jevvy] loaded", {
        provider: selected.provider,
        model: selected.requestedModel,
        questions: config.kind === "custom-policy" ? "custom" : shippedPolicyProvenance(selected),
        autoApproval: "enabled",
      })

      const review: ActiveReview = {
        selection,
        reviewAskPatterns,
        evaluate: createEvaluate(reviewer, {
          history: observer === undefined ? undefined : { observer, provider: selected.provider },
          control,
          note: config.transcriptNotes ? createTranscriptNote(ctx.session, questions ?? defaultApprovalQuestions) : undefined,
          inspect: inspectWith(reviewAskPatterns),
          report: (entry) => {
            if (entry.failure !== undefined) {
              console.warn("[jevvy] provider failure, OpenCode permissions are unchanged", entry)

              return
            }

            console.info("[jevvy] permission review", entry)
          },
        }),
      }

      return review
    })

    /** Follows the configuration file and OpenCode's key, so a change to either applies to the next review. */
    const currentReview = Effect.fn("JevvyPlugin.currentReview")(function*() {
      const config = yield* loadJevvyConfig(configPath).pipe(Effect.provide(NodeFileSystem.layer))
      const usable = config.kind === "invalid" || config.kind === "unconfigured" ? undefined : config
      // Looked up outside the lock, so a slow answer does not make other commands wait in line.
      const selection = usable === undefined ? undefined : yield* withCurrentKey(usable.selection)

      return yield* Effect.gen(function*() {
        if (active !== undefined && Equal.equals(config, loaded)) {
          const unknownKey = usable !== undefined && selection === undefined

          if (active.setupProblem === undefined && (unknownKey || Equal.equals(selection, active.selection))) return active
        }

        const previous = active

        const next = yield* (config.kind === "invalid"
          ? new PluginSetupError({ message: invalidConfigurationMessage(configPath, config.message) })
          : config.kind === "unconfigured"
            ? new PluginSetupError({ message: missingConfigurationMessage(configPath) })
            : build(config, selection ?? config.selection)).pipe(
          Effect.catchTag("PluginSetupError", ({ message }) => Effect.sync((): ActiveReview => {
            if (message !== previous?.setupProblem) console.warn(message)

            return { reviewAskPatterns: [], evaluate: () => Effect.void, setupProblem: message }
          })),
        )

        loaded = config
        active = next

        return next
      }).pipe(Effect.uninterruptible, loading.withPermits(1))
    })

    const idleReason = (reviewAskPatterns: readonly string[]) => Effect.suspend(() => ctx.agent.list({ location: { directory: ctx.location.directory } })).pipe(
      Effect.map((agents) => {
        const build = agents.data.find((agent) => agent.id === "build")

        // Another agent may still ask, and its commands reach Jevvy.
        if (build === undefined || agents.data.some((agent) => shellReviewMode(agent.permissions, reviewAskPatterns) === "reviewed")) return undefined

        return idleMessage(shellReviewMode(build.permissions, reviewAskPatterns))
      }),
      Effect.orElseSucceed(() => undefined),
    )

    const status = Effect.fn("JevvyPlugin.status")(function*(): Effect.fn.Return<ReviewStatus> {
      const review = yield* currentReview()
      const state = yield* control.read("opencode").pipe(Effect.orElseSucceed(() => undefined))

      if (state === undefined) return { problem: review.setupProblem ?? unreadableConfigurationMessage(configPath) }

      if (!state.enabled) return state

      if (review.setupProblem !== undefined) return { enabled: true, problem: review.setupProblem }

      const idle = yield* idleReason(review.reviewAskPatterns)

      if (idle !== undefined) return { enabled: true, idle }

      return historyProblem === undefined ? state : { enabled: true, warning: historyProblem }
    })

    const toggle = Effect.fn("JevvyPlugin.toggle")(function*(): Effect.fn.Return<{ readonly changed: boolean; readonly status: ReviewStatus }, ReviewControlError> {
      const before = yield* status()

      // Turning off a review that cannot run would hide the reason, so explain it instead.
      if (inactiveReason(before) !== undefined) return { changed: false, status: before }

      const state = yield* control.change("opencode")
      yield* registration.events.emit("changed", state).pipe(Effect.orDie)

      return { changed: true, status: yield* status() }
    })

    const registration = yield* ctx.rpc.register(JevvyControl, {
      get: () => status(),
      toggle: () => toggle().pipe(Effect.orDie, Effect.map((result) => result.status)),
    }).pipe(Effect.orDie)

    yield* ctx.command.transform((editor) => {
      editor.add(createReviewCommand(toggle(), ctx.session))
    })

    yield* ctx.session.hook("context", hideTranscriptNotes)
    yield* ctx.session.hook("compaction", hideTranscriptNotes)
    yield* ctx.session.hook("generate", hideTranscriptNotes)
    yield* ctx.session.hook("title", hideTranscriptNotes)

    yield* ctx.tool.transform((editor) => {
      editor.update("shell", (shell) => {
        const execute = shell.execute

        shell.execute = (input, call) => withShellCall(call, Effect.suspend(() => execute(input, call)))
      })
    })
    yield* ctx.shell.hook("create.before", captureShellInvocation)

    yield* ctx.permission.hook("evaluate", (event) => event.effect === "ask" && event.action === "shell"
      ? Effect.flatMap(currentReview(), (review) => review.evaluate(event)).pipe(
        // An unexpected failure here must leave the request to OpenCode, not break the shell command.
        Effect.catchCauseIf((cause) => !Cause.hasInterrupts(cause), () => Effect.sync(() => {
          console.warn("[jevvy] review failed unexpectedly, OpenCode permissions are unchanged")
        })),
      )
      : Effect.void)

    yield* currentReview()
  }),
})
