import { describe, expect, it } from "@effect/vitest"
import type { JevProviderError } from "../src/provider-error.ts"

describe("tagged error brands", () => {
  it("rejects the unbranded object JevProviderError accepted in ed85087", () => {
    // @ts-expect-error Add `{ readonly brand: unique symbol }` on Schema.TaggedError. A structural object is not the class.
    const legacy: JevProviderError = {
      _tag: "JevProviderError",
      provider: "zen",
      kind: "unavailable",
      message: "offline",
    }

    expect(legacy._tag).toBe("JevProviderError")
  })
})
