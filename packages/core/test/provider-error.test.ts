import { describe, expect, it } from "@effect/vitest"
import * as Schema from "effect/Schema"
import { JevProviderError, JevProviderFailure } from "../src/provider-error.ts"

const historicalRetryAfter = Schema.Struct({
  // oxlint-disable-next-line effecttsgo/schema-number -- ed85087 accepted non-finite retryAfterMs. This fixture keeps that schema so the rejection stays visible.
  retryAfterMs: Schema.optional(Schema.Number),
})

const failure = { provider: "zen" as const, kind: "rate-limited" as const, message: "slow" }

describe("provider failure timings", () => {
  it("rejects the non-finite retryAfterMs that Schema.Number has accepted since ed85087", () => {
    for (const retryAfterMs of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(Schema.is(historicalRetryAfter)({ retryAfterMs })).toBe(true)
      expect(Schema.is(JevProviderFailure)({ ...failure, retryAfterMs })).toBe(false)
      expect(() => new JevProviderError({ ...failure, retryAfterMs })).toThrow()
    }

    const accepted = new JevProviderError({ ...failure, retryAfterMs: 1_000 })

    expect(Schema.is(JevProviderFailure)({ ...failure, retryAfterMs: 1_000 })).toBe(true)
    expect(accepted.retryAfterMs).toBe(1_000)
  })
})
