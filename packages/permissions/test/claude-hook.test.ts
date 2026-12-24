import { describe, expect, it, vi } from "@effect/vitest"
import * as Deferred from "effect/Deferred"
import * as Cause from "effect/Cause"
import * as Effect from "effect/Effect"
import * as Exit from "effect/Exit"
import * as Fiber from "effect/Fiber"
import * as Schema from "effect/Schema"
import { createPermissionReviewer } from "../src/engine.ts"
import type { PermissionRequest, PermissionReview, PermissionReviewer } from "../src/engine.ts"
import { permissionAllowOutput, setupUnavailableOutput } from "../src/claude/evaluate.ts"
import {
  createClaudeHookHandler as createHandler,
  invalidClaudeConfiguration,
  missingClaudeConfiguration,
  missingClaudeCredential,
} from "../src/claude/hook.ts"
import type { ClaudeConfigurationLoader } from "../src/claude/hook.ts"

const acquireReviewer = (reviewer: PermissionReviewer) => Effect.succeed({ kind: "ready" as const, reviewer })

const createClaudeHookHandler = <E>(load: ClaudeConfigurationLoader<PermissionReviewer, E>) =>
  createHandler(load, acquireReviewer, () => Effect.succeed([]))

const permissionEvent = (command = "pwd") => ({
  session_id: "ses_test",
  prompt_id: "prompt_test",
  transcript_path: "/tmp/transcript.jsonl",
  cwd: "/workspace",
  permission_mode: "default",
  hook_event_name: "PermissionRequest",
  tool_name: "Bash",
  tool_input: { command },
})

const sessionStartEvent = (source = "startup") => ({
  session_id: "ses_test",
  transcript_path: "/tmp/transcript.jsonl",
  cwd: "/workspace",
  hook_event_name: "SessionStart",
  source,
})

const reviewer = (review: PermissionReview, calls: PermissionRequest[]): PermissionReviewer => ({
  review: (request) => Effect.sync(() => {
    calls.push(request)

    return review
  }),
})

const ready = (permissionReviewer: PermissionReviewer, reviewAskPatterns: readonly string[] = []) => ({
  kind: "configured" as const,
  configuration: permissionReviewer,
  reviewAskPatterns,
})

const unavailable = (message = "Jevvy setup is incomplete") => ({
  kind: "unavailable" as const,
  message,
})

class SetupFailure extends Schema.TaggedError<SetupFailure, { readonly brand: unique symbol }>()("SetupFailure", {}) {}

describe("Claude Code hook process mapping", () => {
  it.effect("classifies host-owned asks after one configuration load without acquiring a reviewer", () => Effect.gen(function*() {
    const order: string[] = []

    const load = vi.fn(() => Effect.sync(() => {
      order.push("configuration")

      return ready(reviewer({ effect: "allow", judgments: [] }, []))
    }))

    const acquire = vi.fn(acquireReviewer)

    const handler = createHandler(load, acquire, () => Effect.sync(() => {
      order.push("asks")

      return ["Bash(echo *)"]
    }), { read: () => Effect.sync(() => {
      order.push("toggle")

      return { enabled: true }
    }) })

    expect(yield* handler(JSON.stringify(permissionEvent("echo jevvy-host")))).toBeUndefined()
    expect(order).toEqual(["toggle", "asks", "configuration"])
    expect(load).toHaveBeenCalledOnce()
    expect(acquire).not.toHaveBeenCalled()
  }))

  it.effect.each(["asks", "configuration", "reviewer"] as const)("preserves interruption during %s acquisition", (stage) => Effect.gen(function*() {
    const entered = yield* Deferred.make<void>()
    const block = Deferred.succeed(entered, undefined).pipe(Effect.andThen(Effect.never))
    const review = vi.fn(() => Effect.succeed({ effect: "allow" as const, judgments: [] }))
    const load = vi.fn(() => stage === "configuration" ? block : Effect.succeed(ready({ review })))
    const acquire = vi.fn((value: PermissionReviewer) => stage === "reviewer" ? block : acquireReviewer(value))
    const handler = createHandler(load, acquire, () => stage === "asks" ? block : Effect.succeed(["Bash"]))
    const running = yield* handler(JSON.stringify(permissionEvent())).pipe(Effect.forkChild)

    yield* Deferred.await(entered)
    yield* Fiber.interrupt(running)
    const exit = yield* Fiber.await(running)
    expect(exit._tag).toBe("Failure")

    if (Exit.isFailure(exit)) expect(Cause.hasInterrupts(exit.cause)).toBe(true)
    expect(review).not.toHaveBeenCalled()

    if (stage !== "reviewer") expect(acquire).not.toHaveBeenCalled()

    if (stage === "asks") expect(load).not.toHaveBeenCalled()
  }))

  it.effect("validates reviewer setup at SessionStart without inspecting host asks", () => Effect.gen(function*() {
    const acquire = vi.fn(() => Effect.succeed(unavailable("Set TYPESAFE_API_KEY")))
    const asks = vi.fn(() => Effect.succeed([]))
    const handler = createHandler(() => Effect.succeed(ready(reviewer({ effect: "allow", judgments: [] }, []))), acquire, asks)

    expect(yield* handler(JSON.stringify(sessionStartEvent()))).toEqual(setupUnavailableOutput("Set TYPESAFE_API_KEY"))
    expect(acquire).toHaveBeenCalledOnce()
    expect(asks).not.toHaveBeenCalled()
  }))

  it.effect.each([permissionEvent(), sessionStartEvent()])("abstains at the hook boundary when reviewer acquisition fails: %j", (event) => Effect.gen(function*() {
    const review = vi.fn(() => Effect.succeed({ effect: "allow" as const, judgments: [] }))
    const load = vi.fn(() => Effect.succeed(ready({ review })))
    const acquire = vi.fn(() => new SetupFailure())
    const handler = createHandler(load, acquire, () => Effect.succeed(["Bash"]))

    expect(yield* handler(JSON.stringify(event))).toBeUndefined()
    expect(load).toHaveBeenCalledOnce()
    expect(acquire).toHaveBeenCalledOnce()
    expect(review).not.toHaveBeenCalled()
  }))
  it.effect("OFF skips setup and cached approvals, and ON reuses the owning process cache", () => Effect.gen(function*() {
    let enabled = true

    const provider = vi.fn(() => Effect.succeed({ model: "fake", answers: {
      harmless: { type: "noul" as const, noul: 0 },
    } }))

    const cachedReviewer = yield* createPermissionReviewer({ evaluate: provider }, {
      questions: { harmless: { type: "noul", instructions: "Is this harmful?", threshold: 0.5 } },
    })

    const review = vi.fn(cachedReviewer.review)
    const setup = vi.fn(() => Effect.succeed(ready({ review })))
    const asks = vi.fn(() => Effect.succeed(["Bash"]))
    const handler = createHandler(setup, acquireReviewer, asks, { read: () => Effect.succeed({ enabled }) })
    const raw = JSON.stringify(permissionEvent())
    expect(yield* handler(raw)).toEqual(permissionAllowOutput)
    enabled = false
    expect(yield* handler(raw)).toBeUndefined()
    expect(setup).toHaveBeenCalledOnce()
    expect(asks).toHaveBeenCalledOnce()
    expect(review).toHaveBeenCalledOnce()
    enabled = true
    expect(yield* handler(raw)).toEqual(permissionAllowOutput)
    expect(review).toHaveBeenCalledTimes(2)
    expect(provider).toHaveBeenCalledOnce()
  }))

  it.effect("OFF lets a started hook approval finish while new hooks abstain", () => Effect.gen(function*() {
    let enabled = true
    const entered = yield* Deferred.make<void>()
    const finish = yield* Deferred.make<void>()

    const review = vi.fn(() => Effect.gen(function*() {
      yield* Deferred.succeed(entered, undefined)
      yield* Deferred.await(finish)

      return { effect: "allow" as const, judgments: [] }
    }))

    const handler = createHandler(() => Effect.succeed(ready({ review })), acquireReviewer, () => Effect.succeed(["Bash"]), {
      read: () => Effect.succeed({ enabled }),
    })

    const raw = JSON.stringify(permissionEvent())
    const running = yield* handler(raw).pipe(Effect.forkChild)
    yield* Deferred.await(entered)
    enabled = false
    expect(yield* handler(raw)).toBeUndefined()
    yield* Deferred.succeed(finish, undefined)
    expect(yield* Fiber.join(running)).toEqual(permissionAllowOutput)
    expect(review).toHaveBeenCalledOnce()
  }))

  it.effect.each(["Bash", "Bash(*)"])("reviews a %s review ask as one complete command", (rule) => Effect.gen(function*() {
    const calls: PermissionRequest[] = []
    const load = () => Effect.succeed(ready(reviewer({ effect: "allow", judgments: [] }, calls)))
    const handler = createHandler(load, acquireReviewer, () => Effect.succeed([rule]))
    const command = "cd src && echo hello > output.txt"

    expect(yield* handler(JSON.stringify(permissionEvent(command)))).toEqual(permissionAllowOutput)
    expect(calls).toEqual([{ action: "shell", resources: [command] }])
  }))

  it.effect.each([
    { rules: ["Bash", "Bash(git push *)"] },
    { rules: ["Bash(git push *)", "Bash"] },
    { rules: ["Bash(*)", "Bash(git push *)"] },
    { rules: ["Bash(git push *)", "Bash(*)"] },
  ])("preserves a host ask alongside review asks %j", ({ rules }) => Effect.gen(function*() {
    const setup = vi.fn(() => Effect.succeed(ready(reviewer({ effect: "allow", judgments: [] }, []))))
    const handler = createHandler(setup, acquireReviewer, () => Effect.succeed(rules))

    expect(yield* handler(JSON.stringify(permissionEvent("echo hello && git push origin main")))).toBeUndefined()
    expect(setup).toHaveBeenCalledOnce()
  }))

  it.effect("leaves the host's remaining flow unchanged when a review ask does not allow", () => Effect.gen(function*() {
    const calls: PermissionRequest[] = []
    const load = () => Effect.succeed(ready(reviewer({ effect: "ask", reason: "judged", judgments: [] }, calls)))
    const handler = createHandler(load, acquireReviewer, () => Effect.succeed(["Bash"]))

    expect(yield* handler(JSON.stringify(permissionEvent()))).toBeUndefined()
    expect(calls).toEqual([{ action: "shell", resources: ["pwd"] }])
  }))

  it.effect("leaves a specific Bash ask to the host without reviewing it", () => Effect.gen(function*() {
    const setup = vi.fn(() => Effect.succeed(ready(reviewer({ effect: "allow", judgments: [] }, []))))
    const handler = createHandler(setup, acquireReviewer, () => Effect.succeed(["Bash(pnpm build)"]))

    expect(yield* handler(JSON.stringify(permissionEvent("pnpm build")))).toBeUndefined()
    expect(setup).toHaveBeenCalledOnce()
  }))

  it.effect("leaves a host ask inside shell control flow untouched", () => Effect.gen(function*() {
    const setup = vi.fn(() => Effect.succeed(ready(reviewer({ effect: "allow", judgments: [] }, []))))
    const handler = createHandler(setup, acquireReviewer, () => Effect.succeed(["Bash(git push *)"]))

    expect(yield* handler(JSON.stringify(permissionEvent("if true; then git push origin main; fi")))).toBeUndefined()
    expect(yield* handler(JSON.stringify(permissionEvent("! git push origin main")))).toBeUndefined()
    expect(setup).toHaveBeenCalledTimes(2)
  }))

  it.effect("reviews the complete command when visible ask rules do not match", () => Effect.gen(function*() {
    const calls: PermissionRequest[] = []
    const load = () => Effect.succeed(ready(reviewer({ effect: "allow", judgments: [] }, calls)))
    const handler = createHandler(load, acquireReviewer, () => Effect.succeed(["Bash(git push *)"]))

    expect(yield* handler(JSON.stringify(permissionEvent("echo hello && pnpm build")))).toEqual(permissionAllowOutput)
    expect(calls).toEqual([{ action: "shell", resources: ["echo hello && pnpm build"] }])

    expect(yield* handler(JSON.stringify(permissionEvent("pnpm build")))).toEqual(permissionAllowOutput)
    expect(calls).toEqual([
      { action: "shell", resources: ["echo hello && pnpm build"] },
      { action: "shell", resources: ["pnpm build"] },
    ])
  }))

  it.effect("abstains when settings cannot be read", () => Effect.gen(function*() {
    const calls: PermissionRequest[] = []
    const load = () => Effect.succeed(ready(reviewer({ effect: "allow", judgments: [] }, calls)))
    const handler = createHandler(load, acquireReviewer, () => Effect.undefined)

    expect(yield* handler(JSON.stringify(permissionEvent()))).toBeUndefined()
    expect(calls).toHaveLength(0)
  }))
  it("explains assisted and manual setup when no provider is configured", () => {
    const path = "/home/user/.config/jevvy/jevvy.jsonc"

    expect(missingClaudeConfiguration(path).message).toBe(
      `
⚠ Jevvy setup required!

Auto-approval is off because no provider is configured.
Run: npx @jevvy/permissions init
Or configure ${path} manually.

Claude Code permissions are unchanged.`,
    )
  })

  it("explains an incomplete manual Laya policy without suggesting init would calibrate it", () => {
    const message = invalidClaudeConfiguration(
      "/home/user/.config/jevvy/jevvy.jsonc",
      "Laya requires providers.laya.policy with matching checkpoint and questions",
    ).message

    expect(message).toContain("Laya requires providers.laya.policy with matching checkpoint and questions")
    expect(message).toContain("Fix the file before enabling auto-approval")
    expect(message).toContain("Claude Code permissions are unchanged")
    expect(message).not.toContain("run: npx @jevvy/permissions init")
  })

  it.each([
    ["zen", "OpenCode Zen", "OPENCODE_API_KEY", "providers.zen.apiKey"],
    ["typesafe", "TypeSafe AI", "TYPESAFE_API_KEY", "providers.typesafe.apiKey"],
    ["openrouter", "OpenRouter", "OPENROUTER_API_KEY", "providers.openrouter.apiKey"],
    ["vercel", "Vercel AI Gateway", "AI_GATEWAY_API_KEY", "providers.vercel.apiKey"],
  ] as const)("explains how Claude Code can configure missing %s credentials", (provider, label, environment, config) => {
    const message = missingClaudeCredential(provider, "/home/user/.config/jevvy/jevvy.jsonc").message

    expect(message).toContain(label)
    expect(message).toContain(environment)
    expect(message).toContain(config)
    expect(message).toContain("npx @jevvy/permissions init")
    expect(message).toContain("Claude Code permissions are unchanged")
    expect(message).not.toContain("opencode auth login")
  })

  it.effect("writes only the documented allow response", () => Effect.gen(function*() {
    const calls: PermissionRequest[] = []
    const load = () => Effect.succeed(ready(reviewer({ effect: "allow", judgments: [] }, calls)))
    const output = yield* createClaudeHookHandler(load)(JSON.stringify(permissionEvent("  git status  ")))

    expect(output).toEqual(permissionAllowOutput)
    expect(calls).toEqual([{ action: "shell", resources: ["  git status  "] }])
    expect(JSON.stringify(output)).not.toContain("deny")
    expect(JSON.stringify(output)).not.toContain("updatedInput")
    expect(JSON.stringify(output)).not.toContain("updatedPermissions")
  }))

  it.effect.each(["judged", "unavailable", "empty"] as const)(
    "keeps stdout empty on %s ask",
    (reason) => Effect.gen(function*() {
      const load = () => Effect.succeed(ready(reviewer({ effect: "ask", reason, judgments: [] }, [])))

      expect(yield* createClaudeHookHandler(load)(JSON.stringify(permissionEvent()))).toBeUndefined()
    }),
  )

  it.effect("keeps stdout empty when credentials are missing", () => Effect.gen(function*() {
    const output = yield* createClaudeHookHandler(() => Effect.succeed(unavailable()))(
      JSON.stringify(permissionEvent()),
    )

    expect(output).toBeUndefined()
  }))

  it.effect("reports unavailable setup when a session starts", () => Effect.gen(function*() {
    const setup = unavailable("Set TYPESAFE_API_KEY to enable Jevvy auto-approval")

    const output = yield* createClaudeHookHandler(() => Effect.succeed(setup))(
      JSON.stringify(sessionStartEvent()),
    )

    expect(output).toEqual(setupUnavailableOutput(setup.message))
    expect(JSON.stringify(output)).not.toContain("decision")
  }))

  it.effect("keeps stdout empty at session start when setup is ready", () => Effect.gen(function*() {
    const setup = ready(reviewer({ effect: "allow", judgments: [] }, []))

    const output = yield* createClaudeHookHandler(() => Effect.succeed(setup))(
      JSON.stringify(sessionStartEvent()),
    )

    expect(output).toBeUndefined()
  }))

  it.effect("keeps stdout empty when configuration acquisition fails", () => Effect.gen(function*() {
    const output = yield* createClaudeHookHandler(() => new SetupFailure())(
      JSON.stringify(permissionEvent()),
    )

    expect(output).toBeUndefined()
  }))

  it.effect("keeps stdout empty when setup inspection fails at session start", () => Effect.gen(function*() {
    const output = yield* createClaudeHookHandler(() => new SetupFailure())(
      JSON.stringify(sessionStartEvent()),
    )

    expect(output).toBeUndefined()
  }))

  it.effect("leaves a request to run outside the sandbox to the user", () => Effect.gen(function*() {
    const load = () => Effect.succeed(ready(reviewer({ effect: "allow", judgments: [] }, [])))
    const request = (dangerouslyDisableSandbox: boolean) => JSON.stringify({ ...permissionEvent(), tool_input: { command: "pwd", dangerouslyDisableSandbox } })

    expect(yield* createClaudeHookHandler(load)(request(true))).toBeUndefined()
    expect(yield* createClaudeHookHandler(load)(request(false))).toEqual(permissionAllowOutput)
  }))

  it.effect("abstains before loading configuration when a Bash timeout overflows", () => Effect.gen(function*() {
    const load = vi.fn(() => Effect.succeed(ready(reviewer({ effect: "allow", judgments: [] }, []))))
    const input = JSON.stringify({ ...permissionEvent(), tool_input: { command: "pwd", timeout: "overflow" } })

    expect(yield* createClaudeHookHandler(load)(input.replace('"overflow"', "1e999"))).toBeUndefined()
    expect(load).not.toHaveBeenCalled()
  }))

  it.effect("does not load configuration for malformed input", () => Effect.gen(function*() {
    const allowReviewer = reviewer({ effect: "allow", judgments: [] }, [])
    const load = vi.fn(() => Effect.succeed(ready(allowReviewer)))

    expect(yield* createClaudeHookHandler(load)("not json")).toBeUndefined()
    expect(load).not.toHaveBeenCalled()
  }))

  it.effect.each([
    { ...permissionEvent(), hook_event_name: "PreToolUse" },
    { ...permissionEvent(), tool_name: "Write" },
    { ...permissionEvent(), tool_input: { command: "   " } },
    { tool_name: "Bash", tool_input: { command: "pwd" } },
  ])("does not load configuration for unsupported or malformed input", (input) => Effect.gen(function*() {
    const load = vi.fn(() => Effect.succeed(ready(reviewer({ effect: "allow", judgments: [] }, []))))

    expect(yield* createClaudeHookHandler(load)(JSON.stringify(input))).toBeUndefined()
    expect(load).not.toHaveBeenCalled()
  }))

  it.effect.each(["default", "plan", "acceptEdits", "auto", "dontAsk", "bypassPermissions", "a-future-mode"])(
    "accepts the %s permission mode",
    (permissionMode) => Effect.gen(function*() {
      const load = () => Effect.succeed(ready(reviewer({ effect: "allow", judgments: [] }, [])))
      const input = { ...permissionEvent(), permission_mode: permissionMode }

      expect(yield* createClaudeHookHandler(load)(JSON.stringify(input))).toEqual(permissionAllowOutput)
    }),
  )

  it.effect.each(["startup", "resume", "clear", "compact", "fork", "a-future-source"])(
    "accepts the %s session start source",
    (source) => Effect.gen(function*() {
      const setup = unavailable()

      const output = yield* createClaudeHookHandler(() => Effect.succeed(setup))(
        JSON.stringify(sessionStartEvent(source)),
      )

      expect(output).toEqual(setupUnavailableOutput(setup.message))
    }),
  )

  it.effect("reviews a request that has only the fields Jevvy uses", () => Effect.gen(function*() {
    const load = () => Effect.succeed(ready(reviewer({ effect: "allow", judgments: [] }, [])))
    const { cwd, hook_event_name, tool_name, tool_input } = permissionEvent()

    expect(yield* createClaudeHookHandler(load)(JSON.stringify({ cwd, hook_event_name, tool_name, tool_input }))).toEqual(permissionAllowOutput)
  }))

  it.effect("ignores advisory permission suggestions", () => Effect.gen(function*() {
    const load = () => Effect.succeed(ready(reviewer({ effect: "allow", judgments: [] }, [])))

    const input = {
      ...permissionEvent(),
      permission_suggestions: [{ type: "addRules", behavior: "allow", destination: "localSettings" }],
    }

    expect(yield* createClaudeHookHandler(load)(JSON.stringify(input))).toEqual(permissionAllowOutput)
  }))
})
