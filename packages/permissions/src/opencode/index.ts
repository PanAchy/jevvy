import { Plugin } from "@opencode/plugin/effect"
import * as Effect from "effect/Effect"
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
import { apiKeyFromCredential, withOpenCodeCredential } from "./credential.ts"
import { createEvaluate } from "./evaluate.ts"
import type { EvaluationEvent } from "./evaluate.ts"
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
  readonly scope: Scope.Closeable
  readonly evaluate: (event: EvaluationEvent) => Effect.Effect<void>
  readonly reviewAskPatterns: readonly string[]
  readonly setupProblem?: string
  readonly historyProblem?: string
}

export default Plugin.define({
  id: "jevvy.permissions",
  effect: Effect.fn("JevvyPlugin.setup")(function*(ctx) {
    const configPath = globalJevvyConfigPath()
    const control = yield* createReviewControl(configPath).pipe(Effect.provide(Layer.merge(NodeFileSystem.layer, NodePath.layer)))
    const pluginScope = yield* Effect.scope
    const loading = yield* Semaphore.make(1)
    let loaded: JevvyConfig | undefined
    let active: ActiveReview | undefined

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

    const connect = Effect.fn("JevvyPlugin.connect")(function*(config: JevvyConfig) {
      if (config.kind === "invalid") {
        return yield* new PluginSetupError({ message: invalidConfigurationMessage(configPath, config.message) })
      }

      if (config.kind === "unconfigured") {
        return yield* new PluginSetupError({ message: missingConfigurationMessage(configPath) })
      }

      const selection = config.selection

      const resolved = selection.provider === "laya" || selection.provider === "custom" || selection.provider === "openai" || selection.provider === "microsoft" || selection.provider === "cloudflare"
        ? selection
        : yield* withOpenCodeCredential(selection, (integrationID) => Effect.gen(function*() {
          const connection = yield* ctx.integration.connection.active(integrationID)

          if (connection === undefined) return undefined

          if (connection.type === "credential" && connection.method === "oauth") return undefined

          const credential = yield* ctx.integration.connection.resolve(connection)

          return apiKeyFromCredential(credential)
        }))

      const selected = createConfiguredProvider(resolved)

      if (selected !== undefined) return { config, selected }

      if (resolved.provider === "custom") {
        return yield* new PluginSetupError({ message: "Jevvy could not construct the configured custom provider" })
      }

      if ("opencodeCredential" in resolved && resolved.opencodeCredential !== undefined) {
        return yield* new PluginSetupError({
          message: missingOpenCodeCredentialMessage(resolved.provider, resolved.opencodeCredential, configPath),
        })
      }

      return yield* new PluginSetupError({ message: missingCredentialMessage(resolved.provider, configPath) })
    })

    const build = Effect.fn("JevvyPlugin.build")(function*(current: JevvyConfig, scope: Scope.Closeable) {
      const { config, selected } = yield* connect(current)
      const questions = config.kind === "custom-policy" ? config.questions : undefined
      const reviewAskPatterns = config.reviewAskPatterns.opencode

      const reviewer = yield* createPermissionReviewer(selected.client, {
        questions,
        timeoutMs: config.timeoutMs,
        provider: selected.provider,
      }).pipe(Effect.orDie)

      let historyProblem: string | undefined

      const history = yield* createHistoryObserver({
        enabled: config.historyEnabled,
        lifetime: "host",
        configPath,
        report: (message) => {
          if (message === historyProblem) return

          historyProblem = message

          if (message !== undefined) console.warn(message)
        },
      }).pipe(Effect.provide(historyWorkersLayer), Scope.provide(scope))

      console.info("[jevvy] loaded", {
        provider: selected.provider,
        model: selected.requestedModel,
        questions: config.kind === "custom-policy" ? "custom" : shippedPolicyProvenance(selected),
        autoApproval: "enabled",
      })

      const review: ActiveReview = {
        scope,
        reviewAskPatterns,
        get historyProblem() { return historyProblem },
        evaluate: createEvaluate(reviewer, {
          history: history === undefined ? undefined : { observer: history, provider: selected.provider },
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

    /** Follows the configuration file, so a change made while OpenCode runs applies to the next review. */
    const currentReview = Effect.fn("JevvyPlugin.currentReview")(function*() {
      const config = yield* loadJevvyConfig(configPath).pipe(Effect.provide(NodeFileSystem.layer))

      // A setup problem can also clear without a file change, such as when an OpenCode integration connects.
      if (active !== undefined && active.setupProblem === undefined && Equal.equals(config, loaded)) return active

      const previous = active
      const scope = yield* Scope.fork(pluginScope)

      const next = yield* build(config, scope).pipe(
        Effect.catchTag("PluginSetupError", ({ message }) => Effect.sync((): ActiveReview => {
          if (message !== previous?.setupProblem) console.warn(message)

          return { scope, reviewAskPatterns: [], evaluate: () => Effect.void, setupProblem: message }
        })),
      )

      loaded = config
      active = next

      if (previous !== undefined) yield* Scope.close(previous.scope, Exit.void).pipe(Effect.forkIn(pluginScope))

      return next
    }, Effect.uninterruptible, loading.withPermits(1))

    const idleReason = (reviewAskPatterns: readonly string[]) => Effect.suspend(() => ctx.agent.list({ location: { directory: ctx.location.directory } })).pipe(
      Effect.map((agents) => {
        const build = agents.data.find((agent) => agent.id === "build")

        return build === undefined ? undefined : idleMessage(shellReviewMode(build.permissions, reviewAskPatterns))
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

      return review.historyProblem === undefined ? state : { enabled: true, warning: review.historyProblem }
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
      ? Effect.flatMap(currentReview(), (review) => review.evaluate(event))
      : Effect.void)

    yield* currentReview()
  }),
})
