import { Plugin } from "@opencode/plugin/effect"
import * as Effect from "effect/Effect"
import * as Layer from "effect/Layer"
import * as Schema from "effect/Schema"
import * as NodeFileSystem from "@effect/platform-node/NodeFileSystem"
import * as NodePath from "@effect/platform-node/NodePath"
import { globalJevvyConfigPath, loadJevvyConfig } from "../config.ts"
import { createPermissionReviewer } from "../engine.ts"
import { createConfiguredProvider, shippedPolicyProvenance } from "../providers.ts"
import { apiKeyFromCredential, withOpenCodeCredential } from "./credential.ts"
import { createEvaluate } from "./evaluate.ts"
import { createHistoryObserver } from "../history/observer.ts"
import { historyWorkersLayer } from "../history/history-transport.ts"
import { captureShellInvocation, commandFor, withShellCall } from "./command-capture.ts"
import { hasExplicitAsk, shellReviewMode } from "./ask-rule.ts"
import { createReviewControl } from "../review-control.ts"
import type { ReviewControlError, ReviewSnapshot } from "../review-control.ts"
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
} from "./setup.ts"

class PluginSetupError extends Schema.TaggedError<PluginSetupError, { readonly brand: unique symbol }>()("PluginSetupError", { message: Schema.String }) {}

export default Plugin.define({
  id: "jevvy.permissions",
  effect: Effect.fn("JevvyPlugin.setup")(function*(ctx) {
    const configPath = globalJevvyConfigPath()
    const control = yield* createReviewControl(configPath).pipe(Effect.provide(Layer.merge(NodeFileSystem.layer, NodePath.layer)))
    let setupProblem: string | undefined
    let historyProblem: string | undefined
    let reviewAskPatterns: readonly string[] = []
    const currentProblem = () => setupProblem ?? historyProblem

    const idleReason = Effect.suspend(() => ctx.agent.list({ location: { directory: ctx.location.directory } })).pipe(
      Effect.map((agents) => {
        const build = agents.data.find((agent) => agent.id === "build")

        return build === undefined ? undefined : idleMessage(shellReviewMode(build.permissions, reviewAskPatterns))
      }),
      Effect.orElseSucceed(() => undefined),
    )

    const withIdle = <A extends object>(state: A) => idleReason.pipe(
      Effect.map((reason) => reason === undefined ? state : { ...state, idle: true }),
    )

    const toggle = Effect.fn("JevvyPlugin.toggle")(function*(): Effect.fn.Return<ReviewSnapshot, ReviewControlError> {
      const state = yield* control.change("opencode")
      yield* registration.events.emit("changed", state).pipe(Effect.orDie)

      return state
    })

    const registration = yield* ctx.rpc.register(JevvyControl, {
      get: () => control.read("opencode").pipe(Effect.match({
        onFailure: () => ({ problem: setupProblem ?? `Jevvy could not read ${configPath}. Run npx @jevvy/permissions init or fix the configuration.` }),
        onSuccess: (state) => {
          const problem = currentProblem()

          return problem === undefined ? state : { enabled: state.enabled, problem }
        },
      }), Effect.flatMap(withIdle)),
      toggle: () => toggle().pipe(Effect.orDie, Effect.flatMap(withIdle)),
    }).pipe(Effect.orDie)

    yield* ctx.command.transform((editor) => {
      editor.add(createReviewCommand(toggle(), ctx.session, Effect.suspend(() => {
        const problem = currentProblem()

        return problem === undefined ? idleReason : Effect.succeed(problem)
      })))
    })

    yield* ctx.session.hook("context", hideTranscriptNotes)
    yield* ctx.session.hook("compaction", hideTranscriptNotes)
    yield* ctx.session.hook("generate", hideTranscriptNotes)
    yield* ctx.session.hook("title", hideTranscriptNotes)

    yield* Effect.gen(function*() {
    const permissionConfig = yield* loadJevvyConfig(configPath).pipe(Effect.provide(NodeFileSystem.layer))

    if (permissionConfig.kind === "invalid") {
      return yield* new PluginSetupError({ message: invalidConfigurationMessage(configPath, permissionConfig.message) })
    }

    if (permissionConfig.kind === "unconfigured") {
      return yield* new PluginSetupError({ message: missingConfigurationMessage(configPath) })
    }

    reviewAskPatterns = permissionConfig.reviewAskPatterns.opencode

    const selection = permissionConfig.selection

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

    if (selected === undefined) {
      const provider = resolved.provider

      if (provider === "custom") {
        return yield* new PluginSetupError({ message: "Jevvy could not construct the configured custom provider" })
      }

      if ("opencodeCredential" in resolved && resolved.opencodeCredential !== undefined) {
        return yield* new PluginSetupError({
          message: missingOpenCodeCredentialMessage(provider, resolved.opencodeCredential, configPath),
        })
      }

      return yield* new PluginSetupError({ message: missingCredentialMessage(provider, configPath) })
    }

    const questions = permissionConfig.kind === "custom-policy" ? permissionConfig.questions : undefined

    const reviewer = yield* createPermissionReviewer(selected.client, {
      questions,
      timeoutMs: permissionConfig.timeoutMs,
    }).pipe(Effect.orDie)

    const history = yield* createHistoryObserver({
      enabled: permissionConfig.historyEnabled,
      lifetime: "host",
      configPath,
      report: (message) => {
        if (message === historyProblem) return

        historyProblem = message

        if (message !== undefined) console.warn(message)
      },
    }).pipe(Effect.provide(historyWorkersLayer))

    yield* ctx.tool.transform((editor) => {
      editor.update("shell", (shell) => {
        const execute = shell.execute

        shell.execute = (input, call) => withShellCall(call, Effect.suspend(() => execute(input, call)))
      })
    })
    yield* ctx.shell.hook("create.before", captureShellInvocation)

    const evaluate = createEvaluate(reviewer, {
      history: history === undefined ? undefined : { observer: history, provider: selected.provider },
      control,
      note: permissionConfig.transcriptNotes ? createTranscriptNote(ctx.session, questions ?? defaultApprovalQuestions) : undefined,
      inspect: (event) => Effect.gen(function*() {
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
          ], permissionConfig.reviewAskPatterns.opencode),
        }
      }).pipe(Effect.orElseSucceed(() => undefined)),
      report: (entry) => {
        if (entry.failure !== undefined) {
          console.warn("[jevvy] provider failure, OpenCode's remaining permission flow is unchanged", entry)

          return
        }

        console.info("[jevvy] permission review", entry)
      },
    })

    yield* ctx.permission.hook("evaluate", evaluate)

    yield* Effect.sync(() => {
      console.info("[jevvy] loaded", {
        provider: selected.provider,
        model: selected.requestedModel,
        questions: permissionConfig.kind === "custom-policy"
          ? "custom"
          : shippedPolicyProvenance(selected),
        autoApproval: "enabled",
      })
    })
    }).pipe(Effect.catchTag("PluginSetupError", (error) => Effect.sync(() => {
      setupProblem = error.message
      console.warn(setupProblem)
    })))
  }),
})
