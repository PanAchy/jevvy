import * as Effect from "effect/Effect"
import * as Option from "effect/Option"
import * as Redacted from "effect/Redacted"
import * as Schema from "effect/Schema"
import { parse } from "jsonc-parser"
import { CloudflareAccountID, CloudflareModel, DEFAULT_CLOUDFLARE_MODEL, DEFAULT_LAYA_ENDPOINT, DEFAULT_LAYA_MODEL, JevProvider } from "../core.ts"
import { providerApiKeyEnvironment, providerDisplayName, providerSetupChoices } from "../providers.ts"
import { InitError } from "./index.ts"
import type { InitHarness, InitPlan, InitProvider, SavedProvider } from "./index.ts"
import { endpointError, layaEndpointError, microsoftEndpointError } from "./prompt.ts"

/** Answers given on the command line, for setup without prompts. */
export interface InitOptions {
  readonly harnesses: readonly InitHarness[]
  readonly provider?: InitProvider["provider"]
  readonly endpoint?: string
  readonly model?: string
  readonly accountId?: string
  readonly apiKeyEnv?: string
  readonly transcriptNotes?: boolean
}

const SavedSettings = Schema.Struct({
  apiKey: Schema.optionalKey(Schema.NonEmptyString),
  opencodeCredential: Schema.optionalKey(Schema.NonEmptyString),
  endpoint: Schema.optionalKey(Schema.String),
  model: Schema.optionalKey(Schema.String),
  accountId: Schema.optionalKey(Schema.String),
})

const SavedConfig = Schema.Struct({
  provider: Schema.optionalKey(JevProvider),
  providers: Schema.optionalKey(Schema.Record(Schema.String, Schema.Unknown)),
})

const fail = (message: string) => new InitError({ operation: "validate-plan", message: `${message} Nothing was changed.` })

const readSaved = (existing: string | undefined, selected: InitProvider["provider"] | undefined) => {
  const config = existing === undefined ? undefined : Option.getOrUndefined(
    Schema.decodeUnknownOption(SavedConfig)(parse(existing, [], { allowTrailingComma: true })),
  )

  const provider = selected ?? config?.provider

  const settings = provider === undefined ? undefined : Option.getOrUndefined(
    Schema.decodeUnknownOption(SavedSettings)(config?.providers?.[provider]),
  )

  return { provider, settings }
}

const requireEndpoint = (value: string | undefined, check: (value: string | undefined) => string | undefined): Effect.Effect<string, InitError> => {
  const error = check(value)

  return value === undefined || error !== undefined ? fail(`--endpoint: ${error ?? "This value is required"}.`) : Effect.succeed(value)
}

const requireModel = (value: string | undefined): Effect.Effect<string, InitError> =>
  value === undefined || value.trim() === "" ? fail("--model is required for this provider.") : Effect.succeed(value)

const rejectUnused = (options: InitOptions, provider: InitProvider["provider"]): Effect.Effect<void, InitError> => {
  const takesEndpoint = provider === "custom" || provider === "microsoft" || provider === "laya"

  if (options.endpoint !== undefined && !takesEndpoint) return fail(`--endpoint does not apply to ${providerDisplayName(provider)}.`)

  if (options.model !== undefined && !takesEndpoint && provider !== "cloudflare") {
    return fail(`--model does not apply to ${providerDisplayName(provider)}. Set providers.${provider}.model in jevvy.jsonc instead.`)
  }

  return options.accountId !== undefined && provider !== "cloudflare" ? fail("--account-id applies to Cloudflare only.") : Effect.void
}

/** Builds a plan from flags, saved settings, and the environment. API keys never come from a flag, so they stay out of shell history. */
export const planFromOptions = Effect.fn("Init.planFromOptions")(function*(
  options: InitOptions,
  existing: string | undefined,
  environment: Readonly<Record<string, string | undefined>>,
): Effect.fn.Return<InitPlan, InitError> {
  if (options.harnesses.length === 0) return yield* fail("Choose where to install Jevvy with --harness opencode, --harness claude, or both.")

  const { provider, settings: saved } = readSaved(existing, options.provider)

  if (provider === undefined) {
    return yield* fail(`Choose a provider with --provider: ${providerSetupChoices.map(({ value }) => value).join(", ")}.`)
  }

  yield* rejectUnused(options, provider)

  const plan = (selected: InitProvider | SavedProvider): InitPlan => ({
    harnesses: options.harnesses, provider: selected,
    ...(options.transcriptNotes === undefined ? {} : { transcriptNotes: options.transcriptNotes }),
  })

  const changesSettings = options.endpoint !== undefined || options.model !== undefined
    || options.accountId !== undefined || options.apiKeyEnv !== undefined

  const keyless = provider === "custom" || provider === "laya"

  // An OpenCode credential is not available to Claude Code.
  const hasSavedKey = saved?.apiKey !== undefined
    || saved?.opencodeCredential !== undefined && !options.harnesses.includes("claude")

  if (saved !== undefined && !changesSettings && (keyless || hasSavedKey)) return plan({ provider, saved: true })

  const endpoint = options.endpoint ?? saved?.endpoint

  // A saved key belongs to the server it was saved for.
  const savedKey = endpoint === saved?.endpoint ? saved?.apiKey : undefined

  const keyVariable = options.apiKeyEnv ?? (provider === "custom" ? undefined : providerApiKeyEnvironment(provider))
  const environmentKey = keyVariable === undefined ? undefined : environment[keyVariable]?.trim()
  const key = options.apiKeyEnv === undefined ? savedKey ?? environmentKey : environmentKey
  const apiKey = key === undefined || key === "" ? undefined : Redacted.make(key)

  if (options.apiKeyEnv !== undefined && apiKey === undefined) return yield* fail(`${options.apiKeyEnv} is not set.`)

  if (provider === "custom") {
    const settings = { provider, endpoint: yield* requireEndpoint(endpoint, endpointError), model: yield* requireModel(options.model ?? saved?.model) }

    return plan(apiKey === undefined ? settings : { ...settings, apiKey })
  }

  if (provider === "laya") {
    const server = yield* requireEndpoint(endpoint ?? DEFAULT_LAYA_ENDPOINT, layaEndpointError)
    const model = options.model ?? saved?.model ?? DEFAULT_LAYA_MODEL

    if (!["english", "multilingual", "typed-decisions"].includes(model)) return yield* fail("--model for Laya must be english, multilingual, or typed-decisions.")

    return plan({
      provider,
      ...(server === DEFAULT_LAYA_ENDPOINT ? {} : { endpoint: server }),
      ...(model === DEFAULT_LAYA_MODEL ? {} : { model }),
      ...(apiKey === undefined ? {} : { apiKey }),
    })
  }

  if (apiKey === undefined) {
    return yield* fail([
      `No API key found for ${providerDisplayName(provider)}.`,
      `Set ${providerApiKeyEnvironment(provider)}, or run npx @jevvy/permissions init in your own terminal to enter it.`,
    ].join(" "))
  }

  if (provider === "microsoft") {
    return plan({
      provider, apiKey, endpoint: yield* requireEndpoint(endpoint, microsoftEndpointError), model: yield* requireModel(options.model ?? saved?.model),
    })
  }

  if (provider === "cloudflare") {
    const accountId = options.accountId ?? saved?.accountId
    const model = options.model ?? saved?.model ?? DEFAULT_CLOUDFLARE_MODEL

    if (!Schema.is(CloudflareAccountID)(accountId)) return yield* fail("--account-id must be a 32-character hexadecimal Cloudflare account ID.")

    if (!Schema.is(CloudflareModel)(model)) return yield* fail("--model for Cloudflare must be clef or clef-flash.")

    return plan({ provider, apiKey, accountId, model })
  }

  return plan({ provider, apiKey })
})
