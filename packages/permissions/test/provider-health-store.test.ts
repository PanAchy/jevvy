import { expect, it } from "@effect/vitest"
import * as NodeServices from "@effect/platform-node/NodeServices"
import * as Deferred from "effect/Deferred"
import * as Effect from "effect/Effect"
import * as Fiber from "effect/Fiber"
import * as FileSystem from "effect/FileSystem"
import * as Path from "effect/Path"
import * as Redacted from "effect/Redacted"
import * as TestClock from "effect/testing/TestClock"
import { createProviderHealthStore } from "../src/claude/provider-health-store.ts"
import { JevProviderError } from "../src/core.ts"
import type { JevResult } from "../src/core.ts"
import { createPermissionReviewer } from "../src/engine.ts"
import type { ProviderHealth } from "../src/provider-health.ts"
import type { ProviderSelection } from "../src/providers.ts"

const withConfig = <A, E>(use: (configPath: string, statePath: string, fs: FileSystem.FileSystem) => Effect.Effect<A, E, FileSystem.FileSystem | Path.Path>) =>
  Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem
    const paths = yield* Path.Path
    const directory = yield* fs.makeTempDirectoryScoped()
    const configPath = paths.join(directory, "jevvy.jsonc")
    yield* fs.writeFileString(configPath, "{}")

    return yield* use(configPath, paths.join(directory, "jevvy-provider-health.json"), fs)
  }).pipe(Effect.scoped, Effect.provide(NodeServices.layer))

const zen: ProviderSelection = { provider: "zen", apiKey: Redacted.make("secret-key") }

type Evaluate = () => Effect.Effect<JevResult, JevProviderError>

/** A new reviewer each time, as in Claude Code. */
const review = Effect.fn("Test.review")(function*(configPath: string, evaluate: Evaluate, selection = zen) {
  const reviewer = yield* createPermissionReviewer({ evaluate }, { provider: "zen", healthStore: yield* createProviderHealthStore(configPath, selection) })

  return yield* reviewer.review({ action: "shell", resources: ["secret-command"] })
})

const down = new JevProviderError({ provider: "zen", kind: "unavailable", message: "secret-message", status: 503 })

const limited = new JevProviderError({ provider: "zen", kind: "rate-limited", message: "secret-message", status: 429, retryAfterMs: 300_000 })

const noul = { type: "noul", noul: 0.01 } as const

const answer: JevResult = { model: "m", answers: { harmful: noul, sensitive: noul, untrusted: noul, obscured: noul } }

/** Starts a review that waits for its provider answer. */
const startReview = Effect.fn("Test.startReview")(function*(configPath: string) {
  const started = yield* Deferred.make<void>()
  const reply = yield* Deferred.make<JevResult, JevProviderError>()
  const running = yield* review(configPath, () => Deferred.succeed(started, undefined).pipe(Effect.andThen(Deferred.await(reply)))).pipe(Effect.forkChild)
  yield* Deferred.await(started)

  return { reply, finished: Fiber.join(running) }
})

it.effect("shares a pause between processes, without storing commands, keys, or provider messages", () => withConfig((configPath, statePath, fs) => Effect.gen(function*() {
  let calls = 0

  const evaluate = () => Effect.suspend(() => {
    calls++

    return down
  })

  yield* review(configPath, evaluate)
  yield* TestClock.adjust("2 seconds")
  yield* review(configPath, evaluate)
  expect(yield* review(configPath, evaluate)).toMatchObject({ effect: "ask", failure: { kind: "unavailable", status: 503 } })
  expect(calls).toBe(2)
  expect(yield* fs.readFileString(statePath)).not.toContain("secret")

  yield* review(configPath, evaluate, { provider: "zen", apiKey: Redacted.make("new-key") })
  expect(calls).toBe(3)
})))

it.effect("keeps a pause that another process saved while this one waited", () => withConfig((configPath) => Effect.gen(function*() {
  const slow = yield* startReview(configPath)
  yield* TestClock.adjust("1 second")
  yield* review(configPath, () => limited)
  yield* Deferred.fail(slow.reply, down)
  yield* slow.finished
  expect(yield* review(configPath, () => Effect.succeed(answer))).toMatchObject({ failure: { kind: "rate-limited" } })
})))

it.effect("ends a pause only after an answer to a request at least as recent as the failed one", () => withConfig((configPath) => Effect.gen(function*() {
  const older = yield* startReview(configPath)
  yield* TestClock.adjust("1 second")
  const failing = yield* startReview(configPath)
  yield* TestClock.adjust("1 second")
  const newer = yield* startReview(configPath)
  yield* Deferred.fail(failing.reply, limited)
  yield* failing.finished
  yield* Deferred.succeed(older.reply, answer)
  yield* older.finished
  expect(yield* review(configPath, () => Effect.succeed(answer))).toMatchObject({ effect: "ask" })
  yield* Deferred.succeed(newer.reply, answer)
  yield* newer.finished
  expect(yield* review(configPath, () => Effect.succeed(answer))).toMatchObject({ effect: "allow" })
})))

it.effect("clears the file after an answer and ignores a damaged one", () => withConfig((configPath, statePath, fs) => Effect.gen(function*() {
  yield* fs.writeFileString(statePath, "{ damaged")
  const store = yield* createProviderHealthStore(configPath, zen)
  expect(yield* store.read).toBeUndefined()

  const health: ProviderHealth = { provider: "zen", kind: "unavailable", outages: 1, startedMs: 0, failedAtMs: 0, pausedUntilMs: 0 }
  yield* store.update(() => health)
  expect(yield* store.read).toEqual(health)
  yield* store.update(() => undefined)
  expect(yield* fs.exists(statePath)).toBe(false)
})))
