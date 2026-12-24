import * as Console from "effect/Console"
import * as Context from "effect/Context"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Layer from "effect/Layer"
import * as Option from "effect/Option"
import * as Path from "effect/Path"
import * as Redacted from "effect/Redacted"
import * as Result from "effect/Result"
import * as Schema from "effect/Schema"
import type * as ChildProcess from "effect/process/ChildProcess"
import * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import { applyEdits, modify, parse } from "jsonc-parser"
import type { ParseError } from "jsonc-parser"
import { DEFAULT_LAYA_ENDPOINT, DEFAULT_LAYA_MODEL } from "../core.ts"
import type { CloudflareModel } from "../core.ts"
import { findConfigProblem, LayaPolicy } from "../config.ts"
import { createConfigFile } from "../config-file.ts"
import { inspectHarness } from "./preflight.ts"
import { harnessCommand, readHarness } from "./harness-command.ts"
import { claudeInstall, CLAUDE_MARKETPLACE, CLAUDE_PLUGIN, OPENCODE_PLUGIN, opencodePlugins } from "./installed.ts"
import { enableShellReview, inspectShellReview } from "./opencode-shell.ts"
import type { ShellReviewMode } from "../opencode/ask-rule.ts"

const CONFIG_SCHEMA = "https://raw.githubusercontent.com/PanAchy/jevvy/main/config.schema.json"

const CLAUDE_MARKETPLACE_SOURCE = "PanAchy/jevvy"

type InstallOperation =
  | "install-opencode"
  | "install-claude-marketplace"
  | "install-claude-plugin"

export const InitHarness = Schema.Literals(["opencode", "claude"])

export type InitHarness = typeof InitHarness.Type

export const harnessLabels = {
  opencode: "OpenCode",
  claude: "Claude Code",
} satisfies Readonly<Record<InitHarness, string>>

export type InitProvider =
  | {
      readonly provider: "zen" | "typesafe" | "openrouter" | "vercel" | "openai"
      readonly apiKey: Redacted.Redacted<string>
    }
  | {
      readonly provider: "cloudflare"
      readonly accountId: string
      readonly model: CloudflareModel
      readonly apiKey: Redacted.Redacted<string>
    }
  | {
      readonly provider: "laya"
      readonly endpoint?: string
      readonly model?: string
      readonly apiKey?: Redacted.Redacted<string>
    }
  | {
      readonly provider: "microsoft"
      readonly endpoint: string
      readonly model: string
      readonly apiKey: Redacted.Redacted<string>
    }
  | {
      readonly provider: "custom"
      readonly endpoint: string
      readonly model: string
      readonly apiKey?: Redacted.Redacted<string>
    }

/** Selects a provider whose saved settings stay exactly as they are. */
export interface SavedProvider {
  readonly provider: InitProvider["provider"]
  readonly saved: true
}

export interface InitPlan {
  readonly harnesses: readonly InitHarness[]
  readonly provider: InitProvider | SavedProvider
  readonly transcriptNotes?: boolean
  readonly enableShellReview?: boolean
}

export type ShellReviewResult = ShellReviewMode | "unknown"

export interface InitResult {
  readonly configPath: string
  readonly harnesses: readonly InitHarness[]
  readonly provider: InitProvider["provider"]
  readonly shellReview?: ShellReviewResult
}

export class InitError extends Schema.TaggedError<InitError, { readonly brand: unique symbol }>()("InitError", {
  operation: Schema.Literals([
    "read-config",
    "parse-config",
    "write-config",
    "install-opencode",
    "install-claude-marketplace",
    "install-claude-plugin",
    "validate-plan",
    "preflight",
  ]),
  message: Schema.String,
  cause: Schema.optional(Schema.Defect()),
}) {}

export class InitPlatform extends Context.Service<InitPlatform, {
  readonly readConfig: (path: string) => Effect.Effect<string | undefined, InitError>
  readonly updateConfig: (path: string, edit: (raw: string | undefined) => Effect.Effect<string, InitError>) => Effect.Effect<void, InitError>
  readonly installHarness: (harness: InitHarness) => Effect.Effect<void, InitError>
  readonly inspectHarness: (harness: InitHarness) => Effect.Effect<string | undefined, InitError>
  readonly inspectShellReview: (reviewAskPatterns: readonly string[]) => Effect.Effect<ShellReviewMode | undefined>
  readonly enableShellReview: Effect.Effect<boolean>
}>()("@jevvy/permissions/init/InitPlatform") {
  static readonly layer = Layer.effect(
    InitPlatform,
    Effect.gen(function*() {
      const fs = yield* FileSystem.FileSystem
      const paths = yield* Path.Path
      const spawner = yield* ChildProcessSpawner.ChildProcessSpawner

      const readConfig = Effect.fn("InitPlatform.readConfig")(function*(path: string) {
        const exists = yield* fs.exists(path)

        if (!exists) return undefined

        return yield* fs.readFileString(path)
      }, Effect.mapError((cause) => new InitError({
        operation: "read-config",
        message: "Jevvy configuration could not be read",
        cause,
      })))

      const updateConfig = Effect.fn("InitPlatform.updateConfig")(function*(
        path: string,
        edit: (raw: string | undefined) => Effect.Effect<string, InitError>,
      ) {
        const file = yield* createConfigFile(path).pipe(Effect.provide(Context.make(FileSystem.FileSystem, fs).pipe(Context.add(Path.Path, paths))))

        return yield* file.update((raw) => edit(raw).pipe(
          Effect.map((content) => ({ content, value: undefined })),
        )).pipe(Effect.catchTag("ConfigFileError", (cause) => new InitError({
          operation: cause.operation === "read" ? "read-config" : "write-config",
          message: "Jevvy configuration could not be updated",
          cause,
        })))
      })

      const runInstaller = Effect.fn("InitPlatform.runInstaller")(function*(
        operation: InstallOperation,
        failureMessage: string,
        command: ChildProcess.Command,
      ) {
        const code = yield* spawner.exitCode(command).pipe(
          Effect.mapError((cause) => new InitError({ operation, message: failureMessage, cause })),
        )

        if (code !== ChildProcessSpawner.ExitCode(0)) {
          return yield* new InitError({
            operation,
            message: `${failureMessage} because the command exited with code ${code}`,
          })
        }
      })

      const services = Context.make(FileSystem.FileSystem, fs).pipe(
        Context.add(Path.Path, paths), Context.add(ChildProcessSpawner.ChildProcessSpawner, spawner),
      )

      /** Hosts leave an existing install at its old version, so ask for the newest one. A failure keeps the working install. */
      const updateExisting = Effect.fn("InitPlatform.updateExisting")(function*(harness: InitHarness, args: readonly string[], retries: number) {
        const updated = yield* readHarness(harness, args, retries).pipe(Effect.provide(services))

        if (Option.isNone(updated)) yield* Console.log(`Could not check for a newer Jevvy version. To check yourself, run: ${harness} ${args.join(" ")}`)
      })

      const installHarness = Effect.fn("InitPlatform.installHarness")(function*(harness: InitHarness) {
        if (harness === "opencode") {
          const before = Option.getOrElse(yield* opencodePlugins().pipe(Effect.provide(services)), (): readonly string[] => [])

          yield* runInstaller(
            "install-opencode",
            "OpenCode could not install the Jevvy plugin",
            harnessCommand(
              "opencode",
              ["plugin", "add", OPENCODE_PLUGIN],
              { inherit: true },
            ),
          )

          for (const pinned of before.filter((spec) => spec !== OPENCODE_PLUGIN)) {
            yield* runInstaller(
              "install-opencode",
              `OpenCode could not remove the older ${pinned}`,
              harnessCommand("opencode", ["plugin", "remove", pinned], { inherit: true }),
            )
          }

          // OpenCode reports plugins as missing until it has loaded them, so this one needs retries.
          if (before.includes(OPENCODE_PLUGIN)) yield* updateExisting("opencode", ["plugin", "update", OPENCODE_PLUGIN], 4)

          return
        }

        const before = Option.getOrUndefined(yield* claudeInstall().pipe(Effect.provide(services)))

        yield* runInstaller(
          "install-claude-marketplace",
          "Claude Code could not add the Jevvy marketplace",
          harnessCommand(
            "claude",
            ["plugin", "marketplace", "add", "--scope", "user", CLAUDE_MARKETPLACE_SOURCE],
            { inherit: true },
          ),
        )

        // Adding a known marketplace does not refresh it.
        if (before?.marketplace === true) yield* updateExisting("claude", ["plugin", "marketplace", "update", CLAUDE_MARKETPLACE], 1)

        yield* runInstaller(
          "install-claude-plugin",
          "Claude Code could not install the Jevvy plugin",
          harnessCommand(
            "claude",
            ["plugin", "install", "--scope", "user", CLAUDE_PLUGIN],
            { inherit: true },
          ),
        )

        if (before?.plugin === true) yield* updateExisting("claude", ["plugin", "update", "--scope", "user", CLAUDE_PLUGIN], 1)
      })

      return InitPlatform.of({ readConfig, updateConfig, installHarness,
        inspectShellReview: (reviewAskPatterns) => inspectShellReview(reviewAskPatterns).pipe(Effect.provide(services)),
        enableShellReview: enableShellReview().pipe(Effect.provide(services)),
        inspectHarness: (harness) => inspectHarness(harness).pipe(
          Effect.provideService(ChildProcessSpawner.ChildProcessSpawner, spawner),
          Effect.mapError((error) => new InitError({ operation: "preflight", message: error.message })),
        ),
      })
    }),
  )
}

const providerSettings = (provider: InitProvider): Readonly<Record<string, string>> | undefined => {
  const apiKey = provider.apiKey === undefined ? undefined : Redacted.value(provider.apiKey)

  if (provider.provider === "cloudflare") {
    return { accountId: provider.accountId, model: provider.model, apiKey: Redacted.value(provider.apiKey) }
  }

  if (provider.provider === "custom" || provider.provider === "microsoft") {
    return apiKey === undefined
      ? { endpoint: provider.endpoint, model: provider.model }
      : { endpoint: provider.endpoint, model: provider.model, apiKey }
  }

  if (provider.provider === "laya") {
    const settings: Record<string, string> = {}

    if (provider.endpoint !== undefined) settings.endpoint = provider.endpoint

    if (provider.model !== undefined) settings.model = provider.model

    if (apiKey !== undefined) settings.apiKey = apiKey

    return Object.keys(settings).length === 0 ? undefined : settings
  }

  return { apiKey: Redacted.value(provider.apiKey) }
}

const formattingOptions = {
  insertSpaces: true,
  tabSize: 2,
  eol: "\n",
} as const

const ConfigRoot = Schema.Record(Schema.String, Schema.Unknown)

type ConfigEditValue = string | boolean | { readonly [key: string]: string | boolean | { readonly enabled: boolean } } | undefined

const updateJsonc = (raw: string, path: readonly string[], value: ConfigEditValue): string =>
  applyEdits(raw, modify(raw, [...path], value, { formattingOptions }))

const TranscriptNotesConfig = Schema.Struct({
  permissions: Schema.Struct({ transcriptNotes: Schema.Struct({ enabled: Schema.Boolean }) }),
})

const savedTranscriptNotes = (document: unknown): boolean | undefined =>
  Option.getOrUndefined(Schema.decodeUnknownOption(TranscriptNotesConfig)(document))?.permissions.transcriptNotes.enabled

export const transcriptNotesDefault = (existing: string | undefined): boolean =>
  existing !== undefined && savedTranscriptNotes(parse(existing, [], { allowTrailingComma: true })) === true

const ReviewAskConfig = Schema.Struct({
  permissions: Schema.Struct({ reviewAskPatterns: Schema.Struct({ opencode: Schema.Array(Schema.String) }) }),
})

export const savedReviewAskPatterns = (existing: string | undefined): readonly string[] => existing === undefined
  ? []
  : Option.getOrUndefined(Schema.decodeUnknownOption(ReviewAskConfig)(parse(existing, [], { allowTrailingComma: true })))
    ?.permissions.reviewAskPatterns.opencode ?? []

const updateTranscriptNotes = Effect.fn("Init.updateTranscriptNotes")(function*(
  raw: string,
  document: typeof ConfigRoot.Type,
  enabled: boolean,
): Effect.fn.Return<string, InitError> {
  if ((savedTranscriptNotes(document) ?? false) === enabled) return raw

  if (document.permissions === undefined) return updateJsonc(raw, ["permissions"], { transcriptNotes: { enabled } })

  if (!Schema.is(ConfigRoot)(document.permissions)) {
    return yield* new InitError({
      operation: "validate-plan",
      message: "Existing permissions setting must be an object; fix it before running init. Your config was not changed",
    })
  }

  return Schema.is(ConfigRoot)(document.permissions.transcriptNotes)
    ? updateJsonc(raw, ["permissions", "transcriptNotes", "enabled"], enabled)
    : updateJsonc(raw, ["permissions", "transcriptNotes"], { enabled })
})

const invalidExistingConfig = (problem: string) => new InitError({
  operation: "parse-config",
  message: `Your saved Jevvy config has a problem: ${problem}. Fix it, then run setup again. Your config was not changed`,
})

export const renderJevvyConfig = Effect.fn("Init.renderJevvyConfig")(function*(
  existing: string | undefined,
  provider: InitProvider | SavedProvider,
  transcriptNotes?: boolean,
): Effect.fn.Return<string, InitError> {
  const settings = "saved" in provider ? undefined : providerSettings(provider)

  if (existing === undefined) {
    const document = {
      $schema: CONFIG_SCHEMA,
      provider: provider.provider,
      ...(settings === undefined ? {} : { providers: { [provider.provider]: settings } }),
      ...(transcriptNotes === true ? { permissions: { transcriptNotes: { enabled: true } } } : {}),
    }

    return `${JSON.stringify(document, null, 2)}\n`
  }

  const errors: ParseError[] = []
  const decoded: unknown = parse(existing, errors, { allowTrailingComma: true, disallowComments: false })

  if (errors.length > 0) {
    return yield* new InitError({
      operation: "parse-config",
      message: "Existing jevvy.jsonc is not valid JSONC",
    })
  }

  const document = yield* Schema.decodeUnknownEffect(ConfigRoot)(decoded).pipe(
    Effect.mapError((cause) => new InitError({
      operation: "parse-config",
      message: "Existing jevvy.jsonc must contain an object",
      cause,
    })),
  )

  const hasQuestions = Schema.is(ConfigRoot)(document.permissions) && "questions" in document.permissions

  if (hasQuestions && (provider.provider === "laya" || document.provider === "laya")) {
    const message = document.provider === "laya" && provider.provider !== "laya"
      ? "Move the old top-level Laya questions to providers.laya.policy before switching providers; your config was not changed"
      : "Move or remove top-level permission questions before selecting Laya; its policy belongs under providers.laya.policy. Your config was not changed"

    return yield* new InitError({
      operation: "validate-plan",
      message,
    })
  }

  if (document.providers !== undefined && !Schema.is(ConfigRoot)(document.providers)) return yield* invalidExistingConfig("providers has an invalid value")

  const savedProvider = Schema.is(ConfigRoot)(document.providers) ? document.providers[provider.provider] : undefined

  if (savedProvider !== undefined && !Schema.is(ConfigRoot)(savedProvider)) return yield* invalidExistingConfig(`providers.${provider.provider} has an invalid value`)

  let preserveLayaPolicy = false

  if (!("saved" in provider) && provider.provider === "laya") {
    const providers = Schema.is(ConfigRoot)(document.providers) ? document.providers : undefined
    const previous = Schema.is(ConfigRoot)(providers?.laya) ? providers.laya : undefined

    if (previous !== undefined && "policy" in previous) {
      if (!Schema.is(LayaPolicy)(previous.policy)) {
        return yield* new InitError({
          operation: "validate-plan",
          message: "Existing Laya policy is malformed; fix it before running init. Your config was not changed",
        })
      }

      const priorEndpoint = previous.endpoint ?? DEFAULT_LAYA_ENDPOINT
      const nextEndpoint = provider.endpoint ?? DEFAULT_LAYA_ENDPOINT
      const priorModel = previous.model ?? DEFAULT_LAYA_MODEL
      const nextModel = provider.model ?? DEFAULT_LAYA_MODEL

      if (priorEndpoint !== nextEndpoint || priorModel !== nextModel) {
        return yield* new InitError({
          operation: "validate-plan",
          message: "Laya server or checkpoint changed. Move the existing policy aside and recalibrate before running init; your config was not changed",
        })
      }

      preserveLayaPolicy = true
    }
  }

  let updated = updateJsonc(existing, ["$schema"], CONFIG_SCHEMA)
  updated = updateJsonc(updated, ["provider"], provider.provider)

  if ("saved" in provider) {
    // The saved settings already fit this provider.
  } else if (provider.provider === "laya" && preserveLayaPolicy) {
    for (const field of ["endpoint", "model", "apiKey"] as const) {
      updated = updateJsonc(updated, ["providers", "laya", field], settings?.[field])
    }
  } else if (provider.provider === "zen" || provider.provider === "typesafe" || provider.provider === "openrouter" || provider.provider === "vercel") {
    updated = updateJsonc(updated, ["providers", provider.provider, "apiKey"], settings?.apiKey)
  } else {
    if (savedProvider !== undefined) {
      // One field at a time keeps the user's comments.
      for (const field of new Set([...Object.keys(savedProvider), ...Object.keys(settings ?? {})])) {
        updated = updateJsonc(updated, ["providers", provider.provider, field], settings?.[field])
      }
    } else updated = updateJsonc(updated, ["providers", provider.provider], provider.provider === "laya" ? settings ?? {} : settings)
  }

  if (transcriptNotes !== undefined) updated = yield* updateTranscriptNotes(updated, document, transcriptNotes)

  const problem = yield* findConfigProblem(updated)

  if (problem !== undefined) return yield* invalidExistingConfig(problem.message)

  return updated.endsWith("\n") ? updated : `${updated}\n`
})

/** Stops before any question when setup could not save the answers. Setup itself replaces provider settings. */
export const checkExistingConfig = Effect.fn("Init.checkExistingConfig")(function*(existing: string | undefined): Effect.fn.Return<void, InitError> {
  const problem = existing === undefined ? undefined : yield* findConfigProblem(existing)

  if (problem !== undefined && problem.path[0] !== "provider" && problem.path[0] !== "providers") return yield* invalidExistingConfig(problem.message)
})

export const initializeJevvy = Effect.fn("Init.initializeJevvy")(function*(
  plan: InitPlan,
  configPath: string,
): Effect.fn.Return<InitResult, InitError, InitPlatform> {
  if (plan.harnesses.length === 0) {
    return yield* new InitError({
      operation: "validate-plan",
      message: "Select at least one harness",
    })
  }

  const platform = yield* InitPlatform
  yield* platform.updateConfig(configPath, (existing) => renderJevvyConfig(existing, plan.provider, plan.transcriptNotes))

  const installs = yield* Effect.forEach(plan.harnesses, (harness) => platform.installHarness(harness).pipe(
    Effect.result, Effect.map((outcome) => ({ harness, outcome })),
  ), { concurrency: 1 })

  const installed = installs.filter(({ outcome }) => Result.isSuccess(outcome)).map(({ harness }) => harness)

  const shellReview = plan.enableShellReview === true && installed.includes("opencode")
    ? (yield* platform.enableShellReview) ? "reviewed" as const : "unknown" as const
    : undefined

  for (const { outcome } of installs) {
    if (Result.isSuccess(outcome)) continue

    return yield* new InitError({
      operation: outcome.failure.operation,
      cause: outcome.failure.cause,
      message: [
        ...installs.flatMap((install) => Result.isFailure(install.outcome) ? [`${install.outcome.failure.message}.`] : []),
        ...installed.map((harness) => `${harnessLabels[harness]} is set up.`),
        "Your settings are saved, so after fixing the problem above, run setup again to finish.",
      ].join("\n"),
    })
  }

  const result = { configPath, harnesses: plan.harnesses, provider: plan.provider.provider }

  return shellReview === undefined ? result : { ...result, shellReview }
})
