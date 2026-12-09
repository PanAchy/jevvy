import { describe, it } from "@effect/vitest"
import { createSystemOneClient } from "../src/system-one.ts"

describe("System One authorization", () => {
  it("rejects the x-api-key header map Zen shipped in e2e88ed", () => {
    createSystemOneClient({
      provider: "zen",
      url: "https://opencode.ai/zen/v1/systemone",
      model: "jev-1.13-free",
      // @ts-expect-error Use systemOneBearer or systemOneApiKey. A raw header map, including x-api-key, is not a System One authorization.
      headers: { "x-api-key": "secret" },
    })
  })
})
