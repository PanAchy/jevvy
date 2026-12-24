import { expect, it } from "@effect/vitest"
import { Effect } from "effect"
import { FetchHttpClient } from "effect/http"
import { createZenClient } from "../src/zen.ts"

const failureOf = (respond: () => Response) => createZenClient("secret").evaluate({
  state: "s",
  questions: { q: { type: "noul", instructions: "?" } },
}).pipe(Effect.provideService(FetchHttpClient.Fetch, async () => respond()), Effect.flip)

const error = (status: number, body: unknown) => () => Response.json({ error: body }, { status })

it.effect.each([
  [408, "unavailable"], [500, "unavailable"], [503, "unavailable"],
  [409, "invalid-request"], [413, "invalid-request"], [414, "invalid-request"],
] as const)("reads HTTP %s as %s", ([status, kind]) => Effect.gen(function*() {
  expect(yield* failureOf(() => new Response("", { status }))).toMatchObject({ kind, status })
}))

it.effect.each([
  ["a long body", 401, { type: "CreditsError", detail: "d".repeat(2100) }],
  ["an empty code", 429, { type: "insufficient_quota", code: null }],
  ["another code", 429, { type: "insufficient_quota", code: "billing_hard_limit_reached" }],
] as const)("recognizes missing credit with %s", ([, status, body]) => Effect.gen(function*() {
  expect((yield* failureOf(error(status, body))).kind).toBe("credits-exhausted")
}))

it.effect("treats an answer that breaks off as an outage, and an unknown one as invalid", () => Effect.gen(function*() {
  const broken = () => new Response(new ReadableStream({ start: (controller) => controller.error(new Error("reset")) }))
  expect((yield* failureOf(broken)).kind).toBe("unavailable")
  expect((yield* failureOf(() => new Response("<html>"))).kind).toBe("invalid-response")
}))
