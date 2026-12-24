import * as Config from "effect/Config"
import * as ConfigProvider from "effect/ConfigProvider"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Option from "effect/Option"
import * as Redacted from "effect/Redacted"
import * as Schema from "effect/Schema"
import * as SchemaIssue from "effect/SchemaIssue"
import { parse } from "jsonc-parser"
import type { ParseError } from "jsonc-parser"
import { CloudflareAccountID, CloudflareModel, DEFAULT_LAYA_MODEL, JevProvider } from "./core.ts"
import { ApprovalQuestions } from "./questions.ts"
import { HarnessReviewConfig } from "./review-control.ts"
import { providerApiKeyEnvironment } from "./providers.ts"
import type { BuiltInProvider, ProviderSelection } from "./providers.ts"
import { globalJevvyConfigPath } from "./config-path.ts"

export { globalJevvyConfigPath } from "./config-path.ts"

const ProviderCredentialSchema = Schema.Struct({
  apiKey: Schema.NonEmptyString,
})

const CloudflareProviderSchema = Schema.Struct({
  accountId: CloudflareAccountID,
  model: Schema.optionalKey(CloudflareModel),
  apiKey: Schema.optionalKey(Schema.NonEmptyString),
})

const SystemOnePresetSettings = Schema.Struct({
  apiKey: Schema.optionalKey(Schema.NonEmptyString),
  model: Schema.optionalKey(Schema.NonEmptyString),
  opencodeCredential: Schema.optionalKey(Schema.NonEmptyString),
})

const EndpointProviderSchema = Schema.Struct({
  endpoint: Schema.URLFromString,
  model: Schema.NonEmptyString,
  apiKey: Schema.optionalKey(Schema.NonEmptyString),
})

export const LayaPolicy = Schema.Struct({
  checkpoint: Schema.Literals(["english", "multilingual", "typed-decisions"]),
  questions: ApprovalQuestions,
})

export interface LayaPolicy extends Schema.Schema.Type<typeof LayaPolicy> {}

const LayaProviderSchema = Schema.Struct({
  endpoint: Schema.optionalKey(Schema.URLFromString),
  model: Schema.optionalKey(Schema.Literals(["english", "multilingual", "typed-decisions"])),
  apiKey: Schema.optionalKey(Schema.NonEmptyString),
  policy: Schema.optionalKey(LayaPolicy),
})

const ReviewAskPatternSettings = Schema.Struct({
  opencode: Schema.Array(Schema.NonEmptyString).pipe(Schema.withDecodingDefaultKey(Effect.sync(() => []))),
  claude: Schema.Array(Schema.NonEmptyString).pipe(Schema.withDecodingDefaultKey(Effect.sync(() => []))),
})

interface ReviewAskPatterns extends Schema.Schema.Type<typeof ReviewAskPatternSettings> {}

const JevvyConfigSchema = Schema.Struct({
  $schema: Schema.optionalKey(Schema.String),
  provider: JevProvider,
  metrics: Schema.optionalKey(Schema.Struct({
    enabled: Schema.optionalKey(Schema.Boolean),
  })),
  providers: Schema.optionalKey(Schema.Struct({
    zen: Schema.optionalKey(SystemOnePresetSettings),
    typesafe: Schema.optionalKey(SystemOnePresetSettings),
    openrouter: Schema.optionalKey(SystemOnePresetSettings),
    vercel: Schema.optionalKey(SystemOnePresetSettings),
    openai: Schema.optionalKey(ProviderCredentialSchema),
    microsoft: Schema.optionalKey(EndpointProviderSchema),
    cloudflare: Schema.optionalKey(CloudflareProviderSchema),
    laya: Schema.optionalKey(LayaProviderSchema),
    custom: Schema.optionalKey(EndpointProviderSchema),
  })),
  permissions: Schema.Struct({
    timeoutMs: Schema.optionalKey(Schema.Number.check(Schema.isFinite(), Schema.isGreaterThan(0))),
    reviewAskPatterns: ReviewAskPatternSettings.pipe(Schema.withDecodingDefaultKey(Effect.sync(() => ({})))),
    transcriptNotes: Schema.optionalKey(Schema.Struct({ enabled: Schema.optionalKey(Schema.Boolean) })),
    questions: Schema.optionalKey(ApprovalQuestions),
    opencode: Schema.optionalKey(HarnessReviewConfig),
    claude: Schema.optionalKey(HarnessReviewConfig),
  }).pipe(Schema.withDecodingDefaultKey(Effect.sync(() => ({})))),
})

interface ConfigDocument extends Schema.Schema.Type<typeof JevvyConfigSchema> {}

export type JevvyConfig =
  | { readonly kind: "unconfigured" }
  | { readonly kind: "shipped-policy"; readonly selection: ProviderSelection; readonly timeoutMs: number; readonly historyEnabled: boolean; readonly transcriptNotes: boolean; readonly reviewAskPatterns: ReviewAskPatterns }
  | {
      readonly kind: "custom-policy"
      readonly selection: ProviderSelection
      readonly questions: ApprovalQuestions
      readonly timeoutMs: number
      readonly historyEnabled: boolean
      readonly transcriptNotes: boolean
      readonly reviewAskPatterns: ReviewAskPatterns
    }
  | { readonly kind: "invalid"; readonly message: string }

class ConfigMissing extends Schema.TaggedError<ConfigMissing, { readonly brand: unique symbol }>()("ConfigMissing", {}) {}

class JevvyConfigError extends Schema.TaggedError<JevvyConfigError, { readonly brand: unique symbol }>()("JevvyConfigError", {
  reason: Schema.Literals(["read", "schema", "permissions", "policy"]),
  detail: Schema.optionalKey(Schema.String),
}) {}

const knownReasons = { MissingKey: "is required", UnexpectedKey: "is not a known setting" } as const

const formatIssue = SchemaIssue.makeFormatterStandardSchemaV1({
  leafHook: ({ _tag }) => _tag === "MissingKey" || _tag === "UnexpectedKey" ? knownReasons[_tag] : "",
  checkHook: () => "",
})

/** Names what is wrong but never the value, because the file can hold API keys. */
const issueReason = (message: string | undefined): string =>
  Object.values(knownReasons).find((reason) => reason === message) ?? "has an invalid value"

/** A setting that keeps Jevvy from using its configuration. */
export interface ConfigProblem {
  readonly path: readonly string[]
  readonly message: string
}

const providerProblem = (document: ConfigDocument): ConfigProblem | undefined => {
  const { provider } = document

  if (provider !== "cloudflare" && provider !== "custom" && provider !== "microsoft" && provider !== "laya") return undefined

  const path = ["providers", provider]

  if (document.providers?.[provider] === undefined) return provider === "laya" ? undefined : { path, message: `${path.join(".")} is required` }

  if (provider === "cloudflare") return undefined

  const endpoint = document.providers[provider]?.endpoint

  if (endpoint === undefined) return undefined

  const secure = endpoint.protocol === "https:" && endpoint.username === "" && endpoint.password === ""

  if (provider === "microsoft" ? secure : endpoint.protocol === "http:" || endpoint.protocol === "https:") return undefined

  return { path: [...path, "endpoint"], message: `${path.join(".")}.endpoint must be ${provider === "microsoft" ? "an https URL without a user name or password" : "an http or https URL"}` }
}

const decodeDocument = Effect.fn("JevvyConfig.decodeDocument")(function*(raw: string) {
  const errors: ParseError[] = []
  const decoded: unknown = parse(raw, errors, { allowTrailingComma: true, disallowComments: false })
  const [syntax] = errors

  if (syntax !== undefined) {
    const line = raw.slice(0, syntax.offset).split("\n").length

    return yield* Effect.fail<ConfigProblem>({ path: [], message: `jevvy.jsonc is not valid JSONC near line ${line}` })
  }

  const document = yield* Schema.decodeUnknownEffect(JevvyConfigSchema, { onExcessProperty: "error" })(decoded).pipe(
    Effect.mapError(({ issue }): ConfigProblem => {
      const [first] = formatIssue(issue).issues
      const path = (first?.path ?? []).map((segment) => String(typeof segment === "object" ? segment.key : segment))

      return { path, message: path.length === 0 ? "jevvy.jsonc must contain an object" : `${path.join(".")} ${issueReason(first?.message)}` }
    }),
  )

  const problem = providerProblem(document)

  return problem === undefined ? document : yield* Effect.fail(problem)
})

export const findConfigProblem = (raw: string): Effect.Effect<ConfigProblem | undefined> =>
  decodeDocument(raw).pipe(Effect.as(undefined), Effect.catch(Effect.succeed))

const EnvironmentApiKeys = Config.all({
  zen: Config.option(Config.Redacted(providerApiKeyEnvironment("zen"))),
  typesafe: Config.option(Config.Redacted(providerApiKeyEnvironment("typesafe"))),
  openrouter: Config.option(Config.Redacted(providerApiKeyEnvironment("openrouter"))),
  vercel: Config.option(Config.Redacted(providerApiKeyEnvironment("vercel"))),
  openai: Config.option(Config.Redacted(providerApiKeyEnvironment("openai"))),
  microsoft: Config.option(Config.Redacted(providerApiKeyEnvironment("microsoft"))),
  cloudflare: Config.option(Config.Redacted(providerApiKeyEnvironment("cloudflare"))),
  laya: Config.option(Config.Redacted(providerApiKeyEnvironment("laya"))),
})

type EnvironmentApiKeys = Config.Success<typeof EnvironmentApiKeys>

const hasCredentials = (document: ConfigDocument): boolean =>
  document.providers?.zen?.apiKey !== undefined ||
  document.providers?.typesafe?.apiKey !== undefined ||
  document.providers?.openrouter?.apiKey !== undefined ||
  document.providers?.vercel?.apiKey !== undefined ||
  document.providers?.openai?.apiKey !== undefined ||
  document.providers?.microsoft?.apiKey !== undefined ||
  document.providers?.cloudflare?.apiKey !== undefined ||
  document.providers?.laya?.apiKey !== undefined ||
  document.providers?.custom?.apiKey !== undefined

const readDocument = Effect.fn("JevvyConfig.readDocument")(function*(path: string) {
  const fs = yield* FileSystem.FileSystem

  const raw = yield* fs.readFileString(path).pipe(
    Effect.catchReason("PlatformError", "NotFound", () => new ConfigMissing()),
    Effect.mapError((error) => Schema.is(ConfigMissing)(error) ? error : new JevvyConfigError({ reason: "read" })),
  )

  const document = yield* decodeDocument(raw).pipe(
    Effect.mapError(({ message }) => new JevvyConfigError({ reason: "schema", detail: message })),
  )

  if (process.platform !== "win32" && hasCredentials(document)) {
    const info = yield* fs.stat(path).pipe(Effect.mapError(() => new JevvyConfigError({ reason: "read" })))

    if ((info.mode & 0o777) !== 0o600) {
      yield* fs.chmod(path, 0o600).pipe(Effect.mapError(() => new JevvyConfigError({ reason: "permissions" })))
    }
  }

  return document
})

const invalidMessage = ({ reason, detail }: JevvyConfigError): string => {
  if (reason === "policy") {
    return "Laya requires providers.laya.policy with matching checkpoint and questions; calibrate it before enabling auto-approval (top-level permissions.questions cannot configure Laya)"
  }

  if (reason === "permissions") return "credential-bearing jevvy.jsonc could not be secured"

  if (reason === "read") return "jevvy.jsonc could not be read"

  return detail ?? "jevvy.jsonc does not match the configuration schema"
}

const environmentApiKey = (
  provider: BuiltInProvider,
  keys: EnvironmentApiKeys,
): Redacted.Redacted<string> | undefined => Option.getOrUndefined(Option.filter(keys[provider], (key) => Redacted.value(key).trim().length > 0))

const providerSelection = (
  document: ConfigDocument,
  environment: EnvironmentApiKeys,
): Effect.Effect<ProviderSelection, JevvyConfigError> => {
  if (document.provider === "cloudflare") {
    const cloudflare = document.providers?.cloudflare

    if (cloudflare === undefined) return new JevvyConfigError({ reason: "schema" })

    return Effect.succeed({
      provider: "cloudflare",
      accountId: cloudflare.accountId,
      model: cloudflare.model,
      apiKey: cloudflare.apiKey === undefined ? environmentApiKey("cloudflare", environment) : Redacted.make(cloudflare.apiKey),
    })
  }

  if (document.provider === "custom" || document.provider === "microsoft") {
    const custom = document.providers?.[document.provider]

    if (custom === undefined) return new JevvyConfigError({ reason: "schema" })

    const apiKey = custom.apiKey === undefined
      ? document.provider === "microsoft" ? environmentApiKey("microsoft", environment) : undefined
      : Redacted.make(custom.apiKey)

    return Effect.succeed({
      provider: document.provider,
      endpoint: custom.endpoint.href,
      model: custom.model,
      apiKey,
    })
  }

  if (document.provider === "laya") {
    const laya = document.providers?.laya

    const fileApiKey = laya?.apiKey
    const apiKey = fileApiKey === undefined ? environmentApiKey("laya", environment) : Redacted.make(fileApiKey)

    return Effect.succeed({
      provider: "laya",
      endpoint: laya?.endpoint?.href,
      model: laya?.model,
      apiKey,
    })
  }

  const fileApiKey = document.providers?.[document.provider]?.apiKey

  const apiKey = fileApiKey === undefined
    ? environmentApiKey(document.provider, environment)
    : Redacted.make(fileApiKey)

  if (document.provider === "openai") return Effect.succeed({ provider: "openai", apiKey })

  return Effect.succeed({
    provider: document.provider,
    apiKey,
    model: document.providers?.[document.provider]?.model,
    opencodeCredential: document.providers?.[document.provider]?.opencodeCredential,
  })
}

const load = Effect.fn("JevvyConfig.load")(function*(path: string, environment: ConfigProvider.ConfigProvider) {
  const document = yield* readDocument(path).pipe(
    Effect.asSome,
    Effect.catchTag("ConfigMissing", () => Effect.succeed(Option.none<ConfigDocument>())),
  )

  if (Option.isNone(document)) return { kind: "unconfigured" as const }

  const environmentKeys = yield* EnvironmentApiKeys.parse(environment).pipe(
    Effect.mapError(() => new JevvyConfigError({ reason: "schema" })),
  )

  const selection = yield* providerSelection(document.value, environmentKeys)
  const timeoutMs = document.value.permissions?.timeoutMs ?? 5_000
  const historyEnabled = document.value.metrics?.enabled ?? false
  const transcriptNotes = document.value.permissions.transcriptNotes?.enabled ?? false

  const reviewAskPatterns = document.value.permissions.reviewAskPatterns

  if (selection.provider === "laya") {
    const policy = document.value.providers?.laya?.policy

    if (document.value.permissions?.questions !== undefined || policy === undefined ||
      policy.checkpoint !== (selection.model ?? DEFAULT_LAYA_MODEL)) {
      return yield* new JevvyConfigError({ reason: "policy" })
    }

    return { kind: "custom-policy" as const, selection, questions: policy.questions, timeoutMs, historyEnabled, transcriptNotes, reviewAskPatterns }
  }

  const questions = document.value.permissions?.questions

  if (questions === undefined) return { kind: "shipped-policy" as const, selection, timeoutMs, historyEnabled, transcriptNotes, reviewAskPatterns }

  return { kind: "custom-policy" as const, selection, questions, timeoutMs, historyEnabled, transcriptNotes, reviewAskPatterns }
}, Effect.catchTag("JevvyConfigError", (error) =>
  Effect.succeed({ kind: "invalid" as const, message: invalidMessage(error) })))

export const loadJevvyConfig = (
  path = globalJevvyConfigPath(),
  environment = ConfigProvider.fromEnv(),
) => load(path, environment)
