import { describe, expect, it } from "@effect/vitest"
import * as Effect from "effect/Effect"
import * as Redacted from "effect/Redacted"
import { parse } from "jsonc-parser"
import { renderJevvyConfig } from "../src/init/index.ts"
import type { InitPlan } from "../src/init/index.ts"
import { planFromOptions } from "../src/init/options.ts"
import type { InitOptions } from "../src/init/options.ts"

const options = (overrides: Partial<InitOptions> = {}): InitOptions => ({ harnesses: ["opencode"], ...overrides })

const config = (provider: string, settings: object) => JSON.stringify({ provider, providers: { [provider]: settings } })

const keyOf = ({ provider }: InitPlan): string | undefined =>
  "saved" in provider || provider.apiKey === undefined ? undefined : Redacted.value(provider.apiKey)

const accountId = "0123456789abcdef0123456789abcdef"

describe("setup without prompts", () => {
  it.effect("reads a new key from the provider's environment variable", () => Effect.gen(function*() {
    const plan = yield* planFromOptions(options({ provider: "zen", transcriptNotes: true }), undefined, { OPENCODE_API_KEY: "from-env" })

    expect(plan).toMatchObject({ harnesses: ["opencode"], provider: { provider: "zen" }, transcriptNotes: true })
    expect(keyOf(plan)).toBe("from-env")
  }))

  it.effect("keeps saved settings untouched on a rerun", () => Effect.gen(function*() {
    const existing = config("zen", { apiKey: "saved", model: "my-model" })
    const plan = yield* planFromOptions(options(), existing, { OPENCODE_API_KEY: "from-env" })
    const written = yield* renderJevvyConfig(existing, plan.provider, plan.transcriptNotes)

    expect(plan.provider).toEqual({ provider: "zen", saved: true })
    expect(parse(written)).toMatchObject(JSON.parse(existing))
  }))

  it.effect("replaces a saved key only from a named variable", () => Effect.gen(function*() {
    const plan = yield* planFromOptions(options({ apiKeyEnv: "NEW_KEY" }), config("zen", { apiKey: "saved" }), { NEW_KEY: "new" })

    expect(keyOf(plan)).toBe("new")
  }))

  it.effect("never sends a saved key to a different server", () => Effect.gen(function*() {
    const existing = config("custom", { endpoint: "https://old.example/v1", model: "m", apiKey: "saved" })
    const moved = yield* planFromOptions(options({ endpoint: "https://new.example/v1" }), existing, {})
    const renamed = yield* planFromOptions(options({ model: "n" }), existing, {})

    expect(moved.provider).toEqual({ provider: "custom", endpoint: "https://new.example/v1", model: "m" })
    expect(keyOf(renamed)).toBe("saved")
  }))

  it.effect("needs a real key when Claude Code cannot use an OpenCode credential", () => Effect.gen(function*() {
    const existing = config("zen", { opencodeCredential: "opencode" })

    expect((yield* planFromOptions(options(), existing, {})).provider).toEqual({ provider: "zen", saved: true })
    expect((yield* Effect.flip(planFromOptions(options({ harnesses: ["opencode", "claude"] }), existing, {}))).message).toContain("No API key")
  }))

  it.effect("fills in provider defaults", () => Effect.gen(function*() {
    const cloudflare = yield* planFromOptions(options({ provider: "cloudflare", accountId, apiKeyEnv: "K" }), undefined, { K: "k" })

    expect(cloudflare.provider).toMatchObject({ provider: "cloudflare", accountId, model: "clef" })
    expect((yield* planFromOptions(options({ provider: "laya" }), undefined, {})).provider).toEqual({ provider: "laya" })
  }))

  it.effect.each([
    ["no harness", { harnesses: [], provider: "zen" }, "--harness"],
    ["no provider", {}, "--provider"],
    ["no key", { provider: "zen" }, "OPENCODE_API_KEY"],
    ["an unset key variable", { provider: "zen", apiKeyEnv: "MISSING" }, "MISSING is not set"],
    ["a missing endpoint", { provider: "custom", model: "m" }, "--endpoint"],
    ["a missing model", { provider: "custom", endpoint: "https://a.example" }, "--model"],
    ["an insecure Microsoft endpoint", { provider: "microsoft", endpoint: "http://a.example", model: "m", apiKeyEnv: "K" }, "https://"],
    ["a bad account", { provider: "cloudflare", accountId: "x", apiKeyEnv: "K" }, "--account-id"],
    ["an unknown Laya model", { provider: "laya", model: "x" }, "--model for Laya"],
    ["an endpoint the provider ignores", { provider: "zen", endpoint: "https://a.example" }, "--endpoint does not apply"],
    ["a model the provider ignores", { provider: "zen", model: "m" }, "providers.zen.model"],
  ] as const)("explains %s and changes nothing", ([, overrides, expected]) => Effect.gen(function*() {
    const error = yield* Effect.flip(planFromOptions(options(overrides), undefined, { K: "k" }))

    expect(error.message).toContain(expected)
    expect(error.message).toContain("Nothing was changed.")
  }))
})
