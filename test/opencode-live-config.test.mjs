import { afterEach, describe, expect, it } from "@effect/vitest"
import { vi } from "vitest"
import * as Effect from "effect/Effect"
import * as Fiber from "effect/Fiber"
import * as TestClock from "effect/testing/TestClock"
import * as FetchHttpClient from "effect/http/FetchHttpClient"
import plugin from "../packages/permissions/src/opencode/index.ts"
import { createOpenCodeShellFixture } from "./opencode-shell-fixture.mjs"
import { withReviewAskFixture } from "./review-ask-fixture.ts"

const catchAll = { action: "shell", resource: "*", effect: "ask" }

const custom = (model, permissions = {}) => JSON.stringify({
  provider: "custom",
  providers: { custom: { endpoint: "http://127.0.0.1:1/systemone", model } },
  permissions,
})

const useHost = (body, rules = [catchAll], agents = [{ id: "build", permissions: rules }]) => withReviewAskFixture(({ fs, path, directory }) => Effect.gen(function*() {
  vi.spyOn(console, "info").mockImplementation(() => {})
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
  const configPath = path.join(directory, "jevvy.jsonc")
  vi.stubEnv("JEVVY_CONFIG", configPath)
  vi.stubEnv("OPENCODE_API_KEY", "")
  const { evaluateShell, ...hooks } = createOpenCodeShellFixture()
  const models = []
  const keys = []
  const integration = { key: "first-key", active: () => Effect.succeed({ type: "credential", method: "key" }) }
  let rpc

  const transport = (_url, input) => {
    const request = JSON.parse(input.body)
    models.push(request.model)
    keys.push(new Headers(input.headers).get("authorization"))

    return Promise.resolve(Response.json({
      model: request.model,
      answers: Object.fromEntries(Object.keys(request.questions).map((key) => [key, { type: "noul", noul: 0 }])),
    }))
  }

  yield* plugin.effect({
    ...hooks,
    location: { directory },
    rpc: { register: (_contract, handlers) => Effect.sync(() => {
      rpc = handlers

      return { events: { emit: () => Effect.void } }
    }) },
    command: { transform: () => Effect.void },
    session: { hook: () => Effect.void, get: () => Effect.succeed({ agent: "build", location: { directory } }) },
    agent: { get: () => Effect.succeed({ data: { permissions: rules } }), list: () => Effect.succeed({ data: agents }) },
    integration: { connection: {
      active: () => integration.active(),
      resolve: () => Effect.succeed({ type: "key", key: integration.key }),
    } },
  })

  const review = (command) => Effect.gen(function*() {
    const event = { sessionID: "ses_fixture", action: "shell", resources: [command], effect: "ask", source: { type: "tool", messageID: "msg_fixture", id: command } }
    yield* evaluateShell(event, command, directory).pipe(Effect.provideService(FetchHttpClient.Fetch, transport))

    return event.effect
  })

  yield* body({
    get: () => rpc.get(), toggle: () => rpc.toggle(), review, models, keys, integration, warn,
    write: (content) => fs.writeFileString(configPath, content, { mode: 0o600 }),
    read: () => fs.readFileString(configPath),
  })
}))

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})

describe("OpenCode configuration changes while running", () => {
  it.effect("starts reviewing once setup is finished, without a restart", () => useHost(({ get, review, write, models, warn }) => Effect.gen(function*() {
    expect((yield* get()).problem).toContain("npx @jevvy/permissions init")
    expect(yield* review("pwd")).toBe("ask")
    expect(warn).toHaveBeenCalledOnce()

    yield* write(custom("first"))
    expect(yield* get()).toEqual({ enabled: true })
    expect(yield* review("pwd")).toBe("allow")
    expect(models).toEqual(["first"])
  })))

  it.effect("applies a changed provider and stops reviewing when the file breaks", () => useHost(({ get, review, write, models }) => Effect.gen(function*() {
    yield* write(custom("first"))
    expect(yield* review("pwd")).toBe("allow")
    expect(yield* review("pwd")).toBe("allow")
    expect(models).toEqual(["first"])

    yield* write(custom("second"))
    expect(yield* review("pwd")).toBe("allow")
    expect(models).toEqual(["first", "second"])

    yield* write("{ broken")
    expect(yield* review("pwd")).toBe("ask")
    expect(yield* get()).toHaveProperty("problem")

    yield* write(custom("third"))
    expect(yield* review("pwd")).toBe("allow")
    expect(models).toEqual(["first", "second", "third"])
  })))

  it.effect("keeps cached reviews when only the toggle changes", () => useHost(({ review, toggle, write, models }) => Effect.gen(function*() {
    yield* write(custom("first"))
    expect(yield* review("pwd")).toBe("allow")
    expect(yield* toggle()).toEqual({ enabled: false })
    expect(yield* review("pwd")).toBe("ask")
    expect(yield* toggle()).toEqual({ enabled: true })
    expect(yield* review("pwd")).toBe("allow")
    expect(models).toEqual(["first"])
  })))

  it.effect("explains a review that cannot run instead of turning it off", () => useHost(({ get, toggle, write, read }) => Effect.gen(function*() {
    const broken = JSON.stringify({ provider: "zen" })
    yield* write(broken)
    expect((yield* toggle()).problem).toContain("OPENCODE_API_KEY")
    expect(yield* read()).toBe(broken)

    yield* write(JSON.stringify({ provider: "zen", permissions: { opencode: { enabled: false } } }))
    expect(yield* get()).toEqual({ enabled: false })
    expect((yield* toggle()).problem).toContain("OPENCODE_API_KEY")
    expect(JSON.parse(yield* read()).permissions.opencode.enabled).toBe(true)
  })))

  it.effect("explains when nothing reaches Jevvy", () => useHost(({ get, toggle, write, read }) => Effect.gen(function*() {
    yield* write(custom("first"))
    const before = yield* read()
    expect((yield* get()).idle).toContain("without asking")
    expect((yield* toggle()).idle).toContain("without asking")
    expect(yield* read()).toBe(before)
  }), [{ action: "*", resource: "*", effect: "allow" }]))

  it.effect("can be turned off while only another agent asks", () => useHost(({ get, toggle, write }) => Effect.gen(function*() {
    yield* write(custom("first"))
    expect(yield* get()).toEqual({ enabled: true })
    expect(yield* toggle()).toEqual({ enabled: false })
  }), [catchAll], [
    { id: "build", permissions: [{ action: "*", resource: "*", effect: "allow" }] },
    { id: "careful", permissions: [catchAll] },
  ]))

  const connected = JSON.stringify({ provider: "zen", providers: { zen: { opencodeCredential: "opencode" } } })

  it.effect("uses a key replaced in OpenCode, and notices when it is removed", () => useHost(({ get, review, write, keys, integration }) => Effect.gen(function*() {
    yield* write(connected)
    expect(yield* review("one")).toBe("allow")
    integration.key = "second-key"
    expect(yield* review("two")).toBe("allow")
    expect(keys).toEqual(["Bearer first-key", "Bearer second-key"])

    integration.active = () => Effect.undefined
    expect(yield* get()).toHaveProperty("problem")
    expect(yield* review("three")).toBe("ask")
  })))

  it.effect("keeps the last key when OpenCode does not answer, and never fails the command", () => useHost(({ review, write, keys, integration }) => Effect.gen(function*() {
    yield* write(connected)
    expect(yield* review("one")).toBe("allow")

    integration.active = () => Effect.die(new Error("unexpected"))
    expect(yield* review("two")).toBe("allow")

    integration.active = () => Effect.never
    const waiting = yield* Effect.forEach(["three", "four"], review, { concurrency: "unbounded" }).pipe(Effect.forkChild)
    // Reading the file takes real time, so the lookup may not have started when the clock first moves.
    const passTime = TestClock.adjust("1 second").pipe(Effect.andThen(TestClock.withLive(Effect.sleep("5 millis"))), Effect.forever)
    expect(yield* Effect.raceFirst(Fiber.join(waiting), passTime)).toEqual(["allow", "allow"])
    expect(new Set(keys)).toEqual(new Set(["Bearer first-key"]))
  })))
})
