import { describe, expect, it } from "@effect/vitest"
import * as Cause from "effect/Cause"
import * as Deferred from "effect/Deferred"
import * as Effect from "effect/Effect"
import * as Exit from "effect/Exit"
import * as Fiber from "effect/Fiber"
import * as FileSystem from "effect/FileSystem"
import * as Layer from "effect/Layer"
import * as Path from "effect/Path"
import * as Redacted from "effect/Redacted"
import * as Sink from "effect/Sink"
import * as Stream from "effect/Stream"
import * as Terminal from "effect/Terminal"
import * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import * as TestClock from "effect/testing/TestClock"
import * as NodeServices from "@effect/platform-node/NodeServices"
import { parse } from "jsonc-parser"
import { executeInit } from "../src/init/cli.ts"
import type { InitFrontend } from "../src/init/cli.ts"
import { InitError, InitPlatform } from "../src/init/index.ts"
import type { InitHarness, InitPlan } from "../src/init/index.ts"
import { inspectHarness, opencodeCompatibilityWarning } from "../src/init/preflight.ts"
import { confirmInitWarning, layaPromptDefaults, promptLayaProvider } from "../src/init/prompt.ts"
import { enter, scriptedTerminal } from "./terminal-fixture.ts"

const shellReviewed = {
  inspectShellReview: () => Effect.succeed("reviewed" as const),
  enableShellReview: Effect.succeed(true),
}

const frontend = <R>(
  prompt: InitFrontend<R>["prompt"],
  events: string[],
): InitFrontend<R> => ({
  prompt,
  showProgress: Effect.sync(() => { events.push("progress") }),
  showError: (message) => Effect.sync(() => { events.push(`error:${message}`) }),
  showResult: (result) => Effect.sync(() => { events.push(`result:${result.provider}`) }),
  confirmWarning: () => Effect.succeed(false),
  confirmShellReview: Effect.sync(() => {
    events.push("ask-shell-review")

    return true
  }),
  showCancelled: Effect.sync(() => { events.push("cancelled") }),
})

const planFor = (harnesses: readonly InitHarness[]): InitPlan => ({
  harnesses,
  provider: { provider: "zen", apiKey: Redacted.make("secret") },
})

const recordingPlatform = (events: string[], overrides: Partial<InitPlatform["Service"]> = {}) => InitPlatform.of({
  ...shellReviewed,
  readConfig: () => Effect.sync(() => {
    events.push("read")

    return undefined
  }),
  inspectHarness: (harness) => Effect.sync(() => {
    events.push(`inspect:${harness}`)

    return undefined
  }),
  updateConfig: (_path, edit) => Effect.gen(function*() {
    yield* edit(undefined)
    events.push("write")
  }),
  installHarness: (harness) => Effect.sync(() => { events.push(`install:${harness}`) }),
  inspectShellReview: () => Effect.succeed("reviewed"),
  enableShellReview: Effect.sync(() => {
    events.push("enable-shell-review")

    return true
  }),
  ...overrides,
})

const versionHandle = (version: string) => ChildProcessSpawner.makeHandle({
  pid: ChildProcessSpawner.ProcessId(1), stdin: Sink.drain,
  stdout: Stream.make(new TextEncoder().encode(version)), stderr: Stream.empty, all: Stream.empty,
  exitCode: Effect.succeed(ChildProcessSpawner.ExitCode(0)), isRunning: Effect.succeed(false), kill: () => Effect.void,
  getInputFd: () => Sink.drain, getOutputFd: () => Stream.empty, unref: Effect.succeed(Effect.void),
})

describe("Jevvy init command", () => {
  it.effect.each([
    ["never-asks", ["opencode"], true],
    ["never-asks", ["claude"], false],
    ["reviewed", ["opencode"], false],
    ["asks-you", ["opencode"], false],
    ["blocked", ["opencode"], false],
    [undefined, ["opencode"], false],
  ] as const)("offers the shell ask rule only when OpenCode never asks (%s, %s)", ([mode, harnesses, offered]) => Effect.gen(function*() {
    const events: string[] = []

    yield* executeInit(frontend(() => Effect.succeed(planFor(harnesses)), events), "preview.jsonc").pipe(
      Effect.provideService(InitPlatform, recordingPlatform(events, { inspectShellReview: () => Effect.succeed(mode) })),
    )

    expect(events.includes("ask-shell-review")).toBe(offered)
    expect(events.includes("enable-shell-review")).toBe(offered)
  }))

  it.effect("leaves OpenCode's rules alone when the user declines", () => Effect.gen(function*() {
    const events: string[] = []
    const ui = { ...frontend(() => Effect.succeed(planFor(["opencode"])), events), confirmShellReview: Effect.succeed(false) }

    yield* executeInit(ui, "preview.jsonc").pipe(
      Effect.provideService(InitPlatform, recordingPlatform(events, { inspectShellReview: () => Effect.succeed("never-asks") })),
    )

    expect(events).toContain("install:opencode")
    expect(events).not.toContain("enable-shell-review")
  }))

  for (const harnesses of [["claude"], ["claude", "opencode"], ["opencode", "claude"]] as const) {
    it.effect(`inspects only selected CLIs in plan order before any mutation (${harnesses.join(", ")})`, () => Effect.gen(function*() {
      const events: string[] = []

      const ui = frontend(() => Effect.sync(() => {
        events.push("prompt")

        return planFor(harnesses)
      }), events)

      const code = yield* executeInit(ui, "preview.jsonc").pipe(Effect.provideService(InitPlatform, recordingPlatform(events)))

      expect(code).toBe(0)
      expect(events).toEqual(["read", "prompt", ...harnesses.map((harness) => `inspect:${harness}`), "progress", "write", ...harnesses.map((harness) => `install:${harness}`), "result:zen"])
    }))
  }

  for (const version of ["2.0.26", "unrecognized"]) {
    it.effect(`declines ${version} on Enter without writes or installs`, () => Effect.gen(function*() {
      const events: string[] = []
      const terminal = scriptedTerminal([[enter]])

      const ui = {
        ...frontend(() => Effect.succeed(planFor(["opencode", "claude"])), events),
        confirmWarning: confirmInitWarning,
      }

      const platform = recordingPlatform(events, {
        inspectHarness: (harness) => Effect.sync(() => {
          events.push(`inspect:${harness}`)

          return opencodeCompatibilityWarning(version)
        }),
      })

      const code = yield* executeInit(ui, "preview.jsonc").pipe(
        Effect.provideService(InitPlatform, platform),
        Effect.provideService(Terminal.Terminal, terminal.terminal),
        Effect.provide(NodeServices.layer),
      )

      expect(code).toBe(0)
      expect(events).toEqual(["read", "inspect:opencode"])
      expect(terminal.output()).toContain("Continue with this OpenCode CLI anyway?")
      expect(terminal.output()).toContain("Jevvy Permissions setup cancelled")
    }))

    it.effect(`explicit override for ${version} installs only the current unpinned plugin`, () => Effect.gen(function*() {
      const events: string[] = []

      const spawner = ChildProcessSpawner.make((command) => Effect.sync(() => {
        if (!("command" in command)) throw new Error("unexpected pipeline")
        events.push(`command:${command.command} ${command.args.map((word) => typeof word === "string" ? word : Redacted.value(word)).join(" ")}`)

        return versionHandle(command.args[0] === "--version" ? version : "")
      }))

      const real = yield* InitPlatform.pipe(Effect.provide(InitPlatform.layer.pipe(Layer.provide([
        NodeServices.layer.pipe(Layer.merge(Layer.succeed(ChildProcessSpawner.ChildProcessSpawner, spawner))),
      ]))))

      const platform = recordingPlatform(events, { inspectHarness: real.inspectHarness, installHarness: real.installHarness })

      const ui = {
        ...frontend(() => Effect.succeed(planFor(["opencode"])), events),
        confirmWarning: (warning: string) => Effect.sync(() => {
          expect(warning).toBe(opencodeCompatibilityWarning(version))
          events.push("override")

          return true
        }),
      }

      const code = yield* executeInit(ui, "preview.jsonc").pipe(Effect.provideService(InitPlatform, platform))

      expect(code).toBe(0)
      expect(events).toEqual(["read", "command:opencode --version", "override", "progress", "write", "command:opencode debug paths", "command:opencode plugin add @jevvy/permissions", "result:zen"])
    }))
  }

  it.effect("cancels at the compatibility choice without writes or installs", () => Effect.gen(function*() {
    const events: string[] = []

    const ui = {
      ...frontend(() => Effect.succeed(planFor(["opencode", "claude"])), events),
      confirmWarning: () => Effect.fail(new Terminal.QuitError()),
    }

    const platform = recordingPlatform(events, { inspectHarness: () => Effect.succeed("compatibility warning") })
    const code = yield* executeInit(ui, "preview.jsonc").pipe(Effect.provideService(InitPlatform, platform))

    expect(code).toBe(0)
    expect(events).toEqual(["read", "cancelled"])
  }))

  it.effect("reports a selected CLI failure before writing even when an earlier CLI passed", () => Effect.gen(function*() {
    const events: string[] = []

    const platform = recordingPlatform(events, {
      inspectHarness: (harness) => Effect.gen(function*() {
        events.push(`inspect:${harness}`)

        if (harness === "claude") return yield* new InitError({ operation: "preflight", message: "Install the Claude Code CLI" })

        return undefined
      }),
    })

    const code = yield* executeInit(frontend(() => Effect.succeed(planFor(["opencode", "claude"])), events), "preview.jsonc").pipe(Effect.provideService(InitPlatform, platform))

    expect(code).toBe(1)
    expect(events).toEqual(["read", "inspect:opencode", "inspect:claude", "error:Install the Claude Code CLI"])
  }))

  it.effect("leaves interruption as control flow without warnings, errors, or mutations", () => Effect.gen(function*() {
    const events: string[] = []
    const platform = recordingPlatform(events, { inspectHarness: () => Effect.interrupt })

    const ui = {
      ...frontend(() => Effect.succeed(planFor(["opencode"])), events),
      confirmWarning: () => Effect.die("interruption must not become a warning"),
    }

    const exit = yield* executeInit(ui, "preview.jsonc").pipe(Effect.provideService(InitPlatform, platform), Effect.exit)

    expect(Exit.isFailure(exit)).toBe(true)

    if (Exit.isFailure(exit)) expect(exit.cause.reasons.some(Cause.isInterruptReason)).toBe(true)
    expect(events).toEqual(["read"])
  }))

  it.effect("releases a hung version process at five seconds before asking or writing", () => Effect.gen(function*() {
    const events: string[] = []
    const entered = yield* Deferred.make<void>()

    const spawner = ChildProcessSpawner.make(() => Effect.acquireRelease(
      Deferred.succeed(entered, undefined).pipe(Effect.as({ ...versionHandle(""), exitCode: Effect.never })),
      () => Effect.sync(() => { events.push("released") }),
    ))

    const platform = recordingPlatform(events, {
      inspectHarness: (harness) => inspectHarness(harness).pipe(
        Effect.provideService(ChildProcessSpawner.ChildProcessSpawner, spawner),
        Effect.mapError((error) => new InitError({ operation: "preflight", message: error.message })),
      ),
    })

    const ui = {
      ...frontend(() => Effect.succeed(planFor(["opencode"])), events),
      confirmWarning: () => Effect.sync(() => {
        events.push("override")

        return true
      }),
    }

    const fiber = yield* executeInit(ui, "preview.jsonc").pipe(Effect.provideService(InitPlatform, platform), Effect.forkChild)
    yield* Deferred.await(entered)
    yield* TestClock.adjust("4999 millis")
    expect(events).toEqual(["read"])
    yield* TestClock.adjust("1 millis")

    expect(yield* Fiber.join(fiber)).toBe(0)
    expect(events).toEqual(["read", "released", "override", "progress", "write", "install:opencode", "result:zen"])
  }))

  it.effect("reads existing config for prompt defaults but makes no changes on cancellation", () => Effect.gen(function*() {
    const events: string[] = []

    const platform = Layer.succeed(InitPlatform, InitPlatform.of({
      ...shellReviewed,
      inspectHarness: () => Effect.die("preflight should not run"),
      readConfig: () => Effect.sync(() => {
        events.push("read")

        return '{ "provider": "laya" }'
      }),
      updateConfig: () => Effect.die("updateConfig should not run"),
      installHarness: () => Effect.die("installHarness should not run"),
    }))

    const code = yield* executeInit(
      frontend((_path, existing) => Effect.sync(() => {
        expect(existing).toBe('{ "provider": "laya" }')

        return undefined
      }), events),
      "/home/user/.config/jevvy/jevvy.jsonc",
    ).pipe(Effect.provide(platform))

    expect(code).toBe(0)
    expect(events).toEqual(["read"])
  }))

  it.effect("reports unreadable config before showing a setup plan", () => Effect.gen(function*() {
    const events: string[] = []

    const platform = Layer.succeed(InitPlatform, InitPlatform.of({
      ...shellReviewed,
      inspectHarness: () => Effect.die("preflight should not run"),
      readConfig: () => new InitError({ operation: "read-config", message: "Jevvy configuration could not be read" }),
      updateConfig: () => Effect.die("updateConfig should not run"),
      installHarness: () => Effect.die("installHarness should not run"),
    }))

    const code = yield* executeInit(frontend(() => Effect.die("prompt should not run"), events), "/home/user/.config/jevvy/jevvy.jsonc").pipe(Effect.provide(platform))

    expect(code).toBe(1)
    expect(events).toEqual(["error:Jevvy configuration could not be read"])
  }))

  it.effect("reports initialization failures without showing success", () => Effect.gen(function*() {
    const events: string[] = []

    const platform = Layer.succeed(InitPlatform, InitPlatform.of({
      ...shellReviewed,
      inspectHarness: () => Effect.undefined,
      readConfig: () => Effect.undefined,
      updateConfig: () => new InitError({
        operation: "write-config",
        message: "configuration is read-only",
      }),
      installHarness: () => Effect.die("installHarness should not run"),
    }))

    const code = yield* executeInit(
      frontend(() => Effect.succeed({
        harnesses: ["opencode"],
        provider: { provider: "zen", apiKey: Redacted.make("secret") },
      }), events),
      "/home/user/.config/jevvy/jevvy.jsonc",
    ).pipe(Effect.provide(platform))

    expect(code).toBe(1)
    expect(events).toEqual(["progress", "error:configuration is read-only"])
  }))

  it.effect("prefills a calibrated Laya rerun and preserves its policy", () => Effect.gen(function*() {
    const events: string[] = []

    const policy = { checkpoint: "multilingual", questions: {
      harmful: { type: "noul", instructions: "Harmful?", threshold: 0.15 },
    } }

    const existing = JSON.stringify({
      provider: "laya",
      providers: { laya: { endpoint: "https://laya.example.com/v1/systemone", model: "multilingual", policy } },
    })

    let written = ""

    const platform = Layer.succeed(InitPlatform, InitPlatform.of({
      ...shellReviewed,
      inspectHarness: () => Effect.undefined,
      readConfig: () => Effect.sync(() => {
        events.push("read")

        return existing
      }),
      updateConfig: (_path, edit) => Effect.gen(function*() {
        events.push("read")
        const content = yield* edit(existing)
        written = content
        events.push("write")
      }),
      installHarness: () => Effect.sync(() => { events.push("install") }),
    }))

    const code = yield* executeInit(frontend((_path, raw) => Effect.gen(function*() {
      const defaults = layaPromptDefaults(raw)

      const provider = yield* promptLayaProvider({
        text: ({ default: value }) => Effect.succeed(value ?? ""),
        select: ({ choices }) => Effect.succeed(choices[0]?.value ?? "english"),
        confirm: () => Effect.succeed(false),
        password: () => Effect.succeed(Redacted.make("unused")),
      }, defaults)

      return { harnesses: ["opencode"], provider }
    }), events), "/home/user/.config/jevvy/jevvy.jsonc").pipe(Effect.provide(Layer.provideMerge(platform, NodeServices.layer)))

    expect(code).toBe(0)
    expect(parse(written).providers.laya.policy).toEqual(policy)
    expect(events).toEqual(["read", "progress", "read", "write", "install", "result:laya"])
  }))

  it.effect("preserves the saved config when an installer fails after preflight", () => Effect.gen(function*() {
    const events: string[] = []

    const platform = recordingPlatform(events, {
      installHarness: () => new InitError({ operation: "install-opencode", message: "installer failed" }),
    })

    const code = yield* executeInit(frontend(() => Effect.succeed(planFor(["opencode"])), events), "preview.jsonc").pipe(Effect.provideService(InitPlatform, platform))

    expect(code).toBe(1)
    expect(events.slice(0, 4)).toEqual(["read", "inspect:opencode", "progress", "write"])
    expect(events[4]).toContain("error:installer failed.\nYour settings are saved")
  }))

  it.effect("sets up the other harness when one installer fails, and says so", () => Effect.gen(function*() {
    const events: string[] = []

    const platform = recordingPlatform(events, {
      inspectShellReview: () => Effect.succeed("never-asks"),
      installHarness: (harness) => harness === "claude"
        ? new InitError({ operation: "install-claude-plugin", message: "Claude failed" })
        : Effect.sync(() => { events.push(`install:${harness}`) }),
    })

    const code = yield* executeInit(frontend(() => Effect.succeed(planFor(["claude", "opencode"])), events), "preview.jsonc").pipe(Effect.provideService(InitPlatform, platform))

    expect(code).toBe(1)
    expect(events).toContain("install:opencode")
    expect(events).toContain("enable-shell-review")
    expect(events.at(-1)).toContain("error:Claude failed.\nOpenCode is set up.")
  }))

  it.effect.each([
    ['{ "provider": ', "not valid JSONC near line 1"],
    ['{ "provider": "zen", "permisions": {} }', "permisions is not a known setting"],
  ] as const)("reports a broken config before asking anything: %s", ([existing, expected]) => Effect.gen(function*() {
    const events: string[] = []
    const platform = recordingPlatform(events, { readConfig: () => Effect.succeed(existing) })
    const code = yield* executeInit(frontend(() => Effect.die("should not prompt"), events), "preview.jsonc").pipe(Effect.provideService(InitPlatform, platform))

    expect(code).toBe(1)
    expect(events).toHaveLength(1)
    expect(events[0]).toContain(expected)
  }))

  it.effect("treats terminal cancellation as a clean exit without writes or installs", () => Effect.gen(function*() {
    const events: string[] = []

    const platform = Layer.succeed(InitPlatform, InitPlatform.of({
      ...shellReviewed,
      readConfig: () => Effect.undefined,
      inspectHarness: () => Effect.die("preflight should not run"),
      updateConfig: () => Effect.die("updateConfig should not run"),
      installHarness: () => Effect.die("installHarness should not run"),
    }))

    const code = yield* executeInit(frontend(() => Effect.fail(new Terminal.QuitError()), events), "preview.jsonc").pipe(Effect.provide(platform))

    expect(code).toBe(0)
    expect(events).toEqual(["cancelled"])
  }))
})
