import * as Option from "effect/Option"
import * as Schema from "effect/Schema"
import { parse } from "jsonc-parser"
import { JevProvider } from "../core.ts"
import type { InitHarness, InitProvider } from "./index.ts"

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

/** Reads the settings saved for `selected`, or for the active provider. */
export const readSavedProvider = (existing: string | undefined, selected?: InitProvider["provider"]) => {
  const config = existing === undefined ? undefined : Option.getOrUndefined(
    Schema.decodeUnknownOption(SavedConfig)(parse(existing, [], { allowTrailingComma: true })),
  )

  const provider = selected ?? config?.provider

  const settings = provider === undefined ? undefined : Option.getOrUndefined(
    Schema.decodeUnknownOption(SavedSettings)(config?.providers?.[provider]),
  )

  /** Whether these settings work as they are, without asking for a key. */
  const usableBy = (harnesses: readonly InitHarness[]): boolean => {
    if (settings === undefined) return false

    if (provider === "custom" || provider === "laya" || settings.apiKey !== undefined) return true

    // An OpenCode credential is not available to Claude Code.
    return settings.opencodeCredential !== undefined && !harnesses.includes("claude")
  }

  return { provider, settings, usableBy }
}
