import { describe, expect, it, vi } from "@effect/vitest"
import * as Cause from "effect/Cause"
import * as Effect from "effect/Effect"
import * as Exit from "effect/Exit"
import * as Fiber from "effect/Fiber"
import * as FetchHttpClient from "effect/http/FetchHttpClient"
import * as TestClock from "effect/testing/TestClock"
import { createZenClient, JevProviderError } from "@jevvy/core"
import type { JevClient, JevProviderError as JevProviderErrorType, JevRequest, JevResult } from "@jevvy/core"
import { createPermissionReviewer } from "../src/engine.ts"
import type { PermissionReviewer } from "../src/engine.ts"
import type { ApprovalQuestions } from "../src/questions.ts"

const answer = (value: number): JevResult => ({
  model: "jev-test",
  answers: {
    harmful: { type: "noul", noul: value },
    sensitive: { type: "noul", noul: value },
    untrusted: { type: "noul", noul: value },
    obscured: { type: "noul", noul: value },
  },
})

const fakeClient = (
  evaluate: (request: JevRequest) => Effect.Effect<JevResult, JevProviderErrorType>,
): JevClient => ({ evaluate })

describe("permission reviewer", () => {
  it.effect("abstains on Zen authentication failure without caching it and retries the complete command", () => Effect.gen(function*() {
    const transport = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({
        type: "error",
        error: { type: "AuthError", message: "Invalid API key" },
      }, { status: 401 }))
      .mockResolvedValue(Response.json({ answers: answer(0.01).answers, model: "jev-1.13-free" }))

    const reviewer = yield* createPermissionReviewer({
      evaluate: (request) => createZenClient("secret").evaluate(request).pipe(Effect.provideService(FetchHttpClient.Fetch, transport)),
    })

    const command = "cd packages/core && npm test > result.txt 2>&1; git status | cat"

    expect(yield* reviewer.review({ action: "shell", resources: [command] })).toMatchObject({
      effect: "ask",
      reason: "unavailable",
      failure: { provider: "zen", kind: "authentication", status: 401, code: "AuthError" },
    })
    expect(yield* reviewer.review({ action: "shell", resources: [command] })).toMatchObject({ effect: "allow" })
    expect(transport).toHaveBeenCalledTimes(2)

    for (const [, init] of transport.mock.calls) {
      const headers = new Headers(init?.headers)

      expect(headers.get("authorization")).toBe("Bearer secret")
      expect(headers.has("x-api-key")).toBe(false)
      expect(init?.body).toBeInstanceOf(Uint8Array)

      if (!(init?.body instanceof Uint8Array)) continue

      expect(JSON.parse(new TextDecoder().decode(init.body))).toMatchObject({
        model: "jev-1.13",
        state: { action: "shell", resource: command },
      })
    }
  }))

  it.effect.each([undefined, 12_000])("applies timeoutMs %s to a six-second provider and does not cache timeouts", (timeoutMs) => Effect.gen(function*() {
    const evaluate = vi.fn(() => Effect.sleep("6 seconds").pipe(Effect.as(answer(0.01))))
    const reviewer = yield* createPermissionReviewer(fakeClient(evaluate), { timeoutMs })
    const request = { action: "shell", resources: ["pwd"] }
    const running = yield* reviewer.review(request).pipe(Effect.forkChild)

    yield* TestClock.adjust("5 seconds")

    if (timeoutMs === undefined) {
      expect(yield* Fiber.join(running)).toMatchObject({ effect: "ask", reason: "unavailable" })
      const retry = yield* reviewer.review(request).pipe(Effect.forkChild)
      yield* TestClock.adjust("5 seconds")
      expect(yield* Fiber.join(retry)).toMatchObject({ effect: "ask", reason: "unavailable" })
      expect(evaluate).toHaveBeenCalledTimes(2)
    } else {
      yield* TestClock.adjust("1 second")
      expect(yield* Fiber.join(running)).toMatchObject({ effect: "allow" })
      expect(yield* reviewer.review(request)).toMatchObject({ effect: "allow" })
      expect(evaluate).toHaveBeenCalledOnce()
    }
  }))

  it.effect("allows only when every resource independently passes every question", () => Effect.gen(function*() {
    const requests: JevRequest[] = []

    const reviewer = yield* createPermissionReviewer(fakeClient((request) => Effect.sync(() => {
      requests.push(request)

      return answer(0.01)
    })))

    const result = yield* reviewer.review({ action: "shell", resources: ["git status", "pwd"] })

    expect(result.effect).toBe("allow")
    expect(requests.map((request) => request.state)).toEqual([
      { action: "shell", resource: "git status" },
      { action: "shell", resource: "pwd" },
    ])
    expect(Object.keys(requests[0]?.questions ?? {})).toEqual(["harmful", "sensitive", "untrusted", "obscured"])
  }))

  it.effect("asks when one valid answer crosses its threshold", () => Effect.gen(function*() {
    const reviewer = yield* createPermissionReviewer(fakeClient(() => Effect.succeed(answer(0.9))))

    const result = yield* reviewer.review({ action: "shell", resources: ["git push --force"] })

    expect(result).toMatchObject({
      effect: "ask",
      reason: "judged",
    })
  }))

  it.effect("caches valid allow and ask judgments for the reviewer lifetime", () => Effect.gen(function*() {
    const evaluate = vi.fn((request: JevRequest) => Effect.succeed(
      JSON.stringify(request.state).includes("never") ? answer(0.9) : answer(0.01),
    )
    )

    const reviewer = yield* createPermissionReviewer(fakeClient(evaluate))

    yield* reviewer.review({ action: "shell", resources: ["pwd"] })
    yield* reviewer.review({ action: "shell", resources: ["pwd"] })
    yield* reviewer.review({ action: "shell", resources: ["never"] })
    yield* reviewer.review({ action: "shell", resources: ["never"] })

    expect(evaluate).toHaveBeenCalledTimes(2)
  }))

  it.effect("does not cache provider failures or malformed results", () => Effect.gen(function*() {
    let attempts = 0

    const reviewer = yield* createPermissionReviewer(fakeClient(() => Effect.suspend(() => {
      attempts += 1

      if (attempts === 1) {
        return new JevProviderError({ provider: "zen", kind: "unavailable", message: "offline" })
      }

      if (attempts === 2) return Effect.succeed({ model: "jev-test", answers: {} })

      return Effect.succeed(answer(0.01))
    })))

    expect(yield* reviewer.review({ action: "shell", resources: ["pwd"] })).toMatchObject({ reason: "unavailable" })
    expect(yield* reviewer.review({ action: "shell", resources: ["pwd"] })).toMatchObject({ reason: "unavailable" })
    expect(yield* reviewer.review({ action: "shell", resources: ["pwd"] })).toMatchObject({ effect: "allow" })
    expect(attempts).toBe(3)
  }))

  it.effect("preserves modeled provider failure evidence while abstaining", () => Effect.gen(function*() {
    const reviewer = yield* createPermissionReviewer(fakeClient(() => new JevProviderError({
      message: "Insufficient balance",
      provider: "zen",
      kind: "credits-exhausted",
      status: 401,
      code: "CreditsError",
    })))

    const result = yield* reviewer.review({ action: "shell", resources: ["pwd"] })

    expect(result).toMatchObject({
      effect: "ask",
      reason: "unavailable",
      failure: {
        provider: "zen",
        kind: "credits-exhausted",
        status: 401,
        code: "CreditsError",
      },
    })
  }))

  it.effect.each(["credits-exhausted", "quota-exhausted"] as const)(
    "pauses provider review after %s and resumes after cooldown",
    (kind) => Effect.gen(function*() {
      let attempts = 0

      const evaluate = vi.fn(() => Effect.suspend(() => {
        attempts += 1

        return attempts === 2
          ? new JevProviderError({
            message: "Insufficient balance",
            provider: "zen",
            kind,
            status: 401,
            code: "CreditsError",
          })
          : Effect.succeed(answer(0.01))
      }))

      const reviewer = yield* createPermissionReviewer(fakeClient(evaluate))

      const cached = yield* reviewer.review({ action: "shell", resources: ["pwd"] })
      const exhausted = yield* reviewer.review({ action: "shell", resources: ["git status"] })
      const cachedDuringPause = yield* reviewer.review({ action: "shell", resources: ["pwd"] })
      const duringPause = yield* reviewer.review({ action: "shell", resources: ["git log"] })

      yield* TestClock.adjust("5 minutes")

      const afterCooldown = yield* reviewer.review({ action: "shell", resources: ["git diff"] })

      expect(cached).toMatchObject({ effect: "allow" })
      expect(exhausted).toMatchObject({
        effect: "ask",
        reason: "unavailable",
        failure: { kind },
      })
      expect(cachedDuringPause).toMatchObject({ effect: "allow" })
      expect(duringPause).toMatchObject({ effect: "ask", reason: "unavailable", failure: { kind } })
      expect(afterCooldown).toMatchObject({ effect: "allow" })
      expect(evaluate).toHaveBeenCalledTimes(3)
    }),
  )

  it.effect("honors rate-limit retry timing", () => Effect.gen(function*() {
    const evaluate = vi.fn()
      .mockReturnValueOnce(new JevProviderError({
        message: "Slow down",
        provider: "zen",
        kind: "rate-limited",
        status: 429,
        retryAfterMs: 1_000,
      }))
      .mockReturnValueOnce(Effect.succeed(answer(0.01)))

    const reviewer = yield* createPermissionReviewer(fakeClient(evaluate))

    expect(yield* reviewer.review({ action: "shell", resources: ["pwd"] })).toMatchObject({
      effect: "ask",
      reason: "unavailable",
      failure: { kind: "rate-limited" },
    })
    expect(yield* reviewer.review({ action: "shell", resources: ["git status"] })).toMatchObject({
      effect: "ask",
      reason: "unavailable",
      failure: { kind: "rate-limited" },
    })
    expect(evaluate).toHaveBeenCalledOnce()

    yield* TestClock.adjust("1 second")

    expect(yield* reviewer.review({ action: "shell", resources: ["pwd"] })).toMatchObject({ effect: "allow" })
    expect(evaluate).toHaveBeenCalledTimes(2)
  }))

  it.effect("uses a bounded fallback cooldown when a rate limit has no retry timing", () => Effect.gen(function*() {
    const evaluate = vi.fn()
      .mockReturnValueOnce(new JevProviderError({
        message: "Slow down",
        provider: "zen",
        kind: "rate-limited",
        status: 429,
      }))
      .mockReturnValueOnce(Effect.succeed(answer(0.01)))

    const reviewer = yield* createPermissionReviewer(fakeClient(evaluate))

    expect(yield* reviewer.review({ action: "shell", resources: ["pwd"] })).toMatchObject({
      effect: "ask",
      reason: "unavailable",
      failure: { kind: "rate-limited" },
    })
    expect(yield* reviewer.review({ action: "shell", resources: ["git status"] })).toMatchObject({
      effect: "ask",
      reason: "unavailable",
      failure: { kind: "rate-limited" },
    })
    expect(evaluate).toHaveBeenCalledOnce()

    yield* TestClock.adjust("1 minute")

    expect(yield* reviewer.review({ action: "shell", resources: ["pwd"] })).toMatchObject({ effect: "allow" })
    expect(evaluate).toHaveBeenCalledTimes(2)
  }))

  const outage = new JevProviderError({ message: "offline", provider: "zen", kind: "unavailable" })

  const reviewAll = (reviewer: PermissionReviewer, commands: readonly string[]) => Effect.forEach(commands, (command) =>
    reviewer.review({ action: "shell", resources: [command] }).pipe(Effect.map((review) => review.effect)))

  it.effect("stops waiting for a provider that times out twice, then tries again", () => Effect.gen(function*() {
    let answering = false
    const evaluate = vi.fn(() => answering ? Effect.succeed(answer(0.01)) : Effect.never)
    const reviewer = yield* createPermissionReviewer(fakeClient(evaluate), { provider: "zen" })
    const first = yield* reviewAll(reviewer, ["one", "two", "three", "four"]).pipe(Effect.forkChild)
    yield* TestClock.adjust("10 seconds")

    expect(yield* Fiber.join(first)).toEqual(["ask", "ask", "ask", "ask"])
    expect(evaluate).toHaveBeenCalledTimes(2)
    expect(yield* reviewer.review({ action: "shell", resources: ["five"] })).toMatchObject({ failure: { provider: "zen", kind: "unavailable" } })

    answering = true
    yield* TestClock.adjust("1 minute")
    expect(yield* reviewAll(reviewer, ["one", "two"])).toEqual(["allow", "allow"])
  }))

  it.effect("names the provider that did not answer in time", () => Effect.gen(function*() {
    const reviewer = yield* createPermissionReviewer(fakeClient(() => Effect.never), { provider: "zen" })
    const running = yield* reviewer.review({ action: "shell", resources: ["pwd"] }).pipe(Effect.forkChild)
    yield* TestClock.adjust("5 seconds")

    expect(yield* Fiber.join(running)).toMatchObject({ failure: { provider: "zen", kind: "unavailable", message: "zen did not answer within 5000 ms" } })
  }))

  it.effect("counts commands that fail together as one outage", () => Effect.gen(function*() {
    const evaluate = vi.fn((): Effect.Effect<JevResult, JevProviderErrorType> => evaluate.mock.calls.length <= 3 ? Effect.never : Effect.succeed(answer(0.01)))
    const reviewer = yield* createPermissionReviewer(fakeClient(evaluate), { provider: "zen" })

    const running = yield* Effect.forEach(["one", "two", "three"], (command) =>
      reviewer.review({ action: "shell", resources: [command] }), { concurrency: "unbounded" }).pipe(Effect.forkChild)

    yield* TestClock.adjust("5 seconds")
    yield* Fiber.join(running)
    expect(yield* reviewAll(reviewer, ["four"])).toEqual(["allow"])
  }))

  it.effect.each([1, 2, 3, 5])("keeps waits short in a long outage with %s agents at once", (agents) => Effect.gen(function*() {
    const evaluate = vi.fn(() => Effect.never)
    const reviewer = yield* createPermissionReviewer(fakeClient(evaluate), { provider: "zen" })

    yield* Effect.forEach(Array.from({ length: agents }, (_, agent) => agent), (agent) => Effect.gen(function*() {
      yield* Effect.sleep(agent * 1500)

      for (let command = 0; ; command++) {
        yield* reviewer.review({ action: "shell", resources: [`${agent}-${command}`] })
        yield* Effect.sleep(200)
      }
    }).pipe(Effect.forkChild))

    yield* TestClock.adjust("10 minutes")
    expect(evaluate.mock.calls.length).toBeLessThanOrEqual(agents * 12)
  }))

  it.effect("does not pause after a brief interruption, but pauses when it lasts, whatever Retry-After says", () => Effect.gen(function*() {
    const evaluate = vi.fn(() => new JevProviderError({ message: "offline", provider: "zen", kind: "unavailable", retryAfterMs: 0 }))
    const reviewer = yield* createPermissionReviewer(fakeClient(evaluate))
    yield* reviewAll(reviewer, ["one", "two", "three"])
    expect(evaluate).toHaveBeenCalledTimes(3)
    yield* TestClock.adjust("1 second")
    yield* reviewAll(reviewer, ["four", "five"])
    expect(evaluate).toHaveBeenCalledTimes(4)
  }))

  it.effect("ignores a pause from the future after the clock moved back", () => Effect.gen(function*() {
    const evaluate = vi.fn(() => new JevProviderError({ message: "Slow down", provider: "zen", kind: "rate-limited" }))
    const reviewer = yield* createPermissionReviewer(fakeClient(evaluate))
    yield* TestClock.setTime(7_200_000)
    yield* reviewAll(reviewer, ["one", "two"])
    expect(evaluate).toHaveBeenCalledTimes(1)
    yield* TestClock.setTime(3_600_000)
    yield* reviewAll(reviewer, ["three", "four"])
    expect(evaluate).toHaveBeenCalledTimes(2)
  }))

  it.effect("starts counting again after an answer", () => Effect.gen(function*() {
    const evaluate = vi.fn(() => evaluate.mock.calls.length % 2 === 1 ? outage : Effect.succeed(answer(0.01)))
    const reviewer = yield* createPermissionReviewer(fakeClient(evaluate))

    expect(yield* reviewAll(reviewer, ["one", "two", "three", "four"])).toEqual(["ask", "allow", "ask", "allow"])
  }))

  it.effect("does not pause on a rejected key, so a fixed key works at once", () => Effect.gen(function*() {
    const evaluate = vi.fn(() => new JevProviderError({ message: "bad key", provider: "zen", kind: "authentication", status: 401 }))
    const reviewer = yield* createPermissionReviewer(fakeClient(evaluate))
    yield* reviewAll(reviewer, ["one", "two", "three"])

    expect(evaluate).toHaveBeenCalledTimes(3)
  }))

  it.effect("never pauses longer than five minutes, whatever the provider asks for", () => Effect.gen(function*() {
    const evaluate = vi.fn()
      .mockReturnValueOnce(new JevProviderError({ message: "Slow down", provider: "zen", kind: "rate-limited", status: 429, retryAfterMs: 86_400_000 }))
      .mockReturnValue(Effect.succeed(answer(0.01)))

    const reviewer = yield* createPermissionReviewer(fakeClient(evaluate))
    expect(yield* reviewAll(reviewer, ["one", "two"])).toEqual(["ask", "ask"])
    expect(evaluate).toHaveBeenCalledOnce()
    yield* TestClock.adjust("5 minutes")
    expect(yield* reviewAll(reviewer, ["two"])).toEqual(["allow"])
  }))

  it.effect("abstains without a provider call when no resource exists", () => Effect.gen(function*() {
    const evaluate = vi.fn(() => Effect.succeed(answer(0.01)))
    const reviewer = yield* createPermissionReviewer(fakeClient(evaluate))

    const result = yield* reviewer.review({ action: "shell", resources: [] })

    expect(result).toEqual({
      effect: "ask",
      reason: "empty",
      judgments: [],
    })
    expect(evaluate).not.toHaveBeenCalled()
  }))

  it.effect("supports a custom System One question and Jevvy threshold", () => Effect.gen(function*() {
    const questions: ApprovalQuestions = {
      harmful: {
        type: "noul",
        instructions: "Could this cause harm in this domain?",
        threshold: 0.2,
      },
    }

    const reviewer = yield* createPermissionReviewer(fakeClient(() => Effect.succeed({
      model: "jev-test",
      answers: { harmful: { type: "noul", noul: 0.1 } },
    })), { questions })

    expect(yield* reviewer.review({ action: "shell", resources: ["domain command"] })).toMatchObject({ effect: "allow" })
  }))

  it.effect("rejects an empty custom question set", () => Effect.gen(function*() {
    const questions: ApprovalQuestions = {}

    const error = yield* Effect.flip(createPermissionReviewer(
      fakeClient(() => Effect.succeed(answer(0.01))),
      { questions },
    ))

    expect(error).toMatchObject({
      name: "ReviewerConfigurationError",
      message: "invalid approval questions",
    })
  }))

  it.effect("propagates interruption instead of converting it to abstention", () => Effect.gen(function*() {
    const reviewer = yield* createPermissionReviewer(fakeClient(() => Effect.never))
    const fiber = yield* Effect.forkChild(reviewer.review({ action: "shell", resources: ["pwd"] }))
    yield* Fiber.interrupt(fiber)
    const exit = yield* Fiber.await(fiber)

    expect(Exit.isFailure(exit) && Cause.hasInterrupts(exit.cause)).toBe(true)
  }))
})
