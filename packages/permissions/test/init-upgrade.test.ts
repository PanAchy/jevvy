import { describe, expect, it } from "@effect/vitest"
import * as NodeServices from "@effect/platform-node/NodeServices"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Layer from "effect/Layer"
import * as Path from "effect/Path"
import * as Redacted from "effect/Redacted"
import * as Sink from "effect/Sink"
import * as Stream from "effect/Stream"
import * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import { findConfigProblem } from "../src/config.ts"
import { InitPlatform } from "../src/init/index.ts"
import type { InitHarness } from "../src/init/index.ts"

const reports = /^(opencode debug|claude plugin list|claude plugin marketplace list)/u

/** Installs with fake hosts and returns the commands that changed something. */
const install = Effect.fn("Test.install")(function*(harness: InitHarness, answer: (command: string) => string) {
  const commands: string[] = []

  const spawner = ChildProcessSpawner.make((command) => Effect.sync(() => {
    if (!("command" in command)) throw new Error("unexpected command pipeline")
    // Windows runs one quoted command line.
    const line = [command.command, ...command.args.map((arg) => Redacted.isRedacted(arg) ? Redacted.value(arg) : arg)].join(" ").replaceAll('"', "")

    if (!reports.test(line)) commands.push(line)

    return ChildProcessSpawner.makeHandle({
      pid: ChildProcessSpawner.ProcessId(1), stdin: Sink.drain,
      stdout: Stream.make(new TextEncoder().encode(answer(line))), stderr: Stream.empty, all: Stream.empty,
      exitCode: Effect.succeed(ChildProcessSpawner.ExitCode(0)), isRunning: Effect.succeed(false), kill: () => Effect.void,
      getInputFd: () => Sink.drain, getOutputFd: () => Stream.empty, unref: Effect.succeed(Effect.void),
    })
  }))

  const platform = yield* InitPlatform.pipe(Effect.provide(InitPlatform.layer.pipe(Layer.provide(
    NodeServices.layer.pipe(Layer.merge(Layer.succeed(ChildProcessSpawner.ChildProcessSpawner, spawner))),
  ))))

  yield* platform.installHarness(harness)

  return commands
})

describe("rerunning setup", () => {
  it.effect.each([
    [[], ["opencode plugin add @jevvy/permissions"]],
    [["other", "@jevvy/permissions"], ["opencode plugin add @jevvy/permissions", "opencode plugin update @jevvy/permissions"]],
    [["@jevvy/permissions@0.10.1"], ["opencode plugin add @jevvy/permissions", "opencode plugin remove @jevvy/permissions@0.10.1"]],
  ] as const)("brings OpenCode to one current version from %j", ([plugins, expected]) => Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem
    const paths = yield* Path.Path
    const directory = yield* fs.makeTempDirectoryScoped()
    yield* fs.writeFileString(paths.join(directory, "opencode.json"), JSON.stringify({ plugins }))

    expect(yield* install("opencode", (line) => line === "opencode debug paths" ? `config     ${directory}\n` : "")).toEqual(expected)
  }).pipe(Effect.scoped, Effect.provide(NodeServices.layer)))

  it.effect("refreshes Claude Code's marketplace and plugin", () => Effect.gen(function*() {
    const commands = yield* install("claude", (line) => line === "claude plugin list --json"
      ? '[{ "id": "jevvy-permissions@jevvy" }]'
      : line === "claude plugin marketplace list --json" ? '[{ "name": "jevvy" }]' : "")

    expect(commands).toEqual([
      "claude plugin marketplace add --scope user PanAchy/jevvy",
      "claude plugin marketplace update jevvy",
      "claude plugin install --scope user jevvy-permissions@jevvy",
      "claude plugin update --scope user jevvy-permissions@jevvy",
    ])
  }))
})

describe("configuration problems", () => {
  it.effect.each([
    ['{ "provider": "zen" }', undefined],
    ['{\n  "provider": "zen"\n  "metrics": {}\n}', "jevvy.jsonc is not valid JSONC near line 3"],
    ["[]", "jevvy.jsonc must contain an object"],
    ["{}", "provider is required"],
    ['{ "provider": "secret-value" }', "provider has an invalid value"],
    ['{ "provider": "zen", "providers": { "zen": { "apiKey": "", "apikey": "secret-value" } } }', "providers.zen.apikey is not a known setting"],
    ['{ "provider": "zen", "permissions": { "timeoutMs": -1 } }', "permissions.timeoutMs has an invalid value"],
  ] as const)("describes %s without repeating its values", ([raw, expected]) => Effect.gen(function*() {
    expect((yield* findConfigProblem(raw))?.message).toBe(expected)
  }))
})
