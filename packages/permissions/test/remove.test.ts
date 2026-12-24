import { afterEach, describe, expect, it } from "@effect/vitest"
import * as NodeServices from "@effect/platform-node/NodeServices"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Layer from "effect/Layer"
import * as Path from "effect/Path"
import * as Command from "effect/cli/Command"
import { parse } from "jsonc-parser"
import { jevvyCommand } from "../src/init/cli.ts"
import { InitPlatform } from "../src/init/index.ts"
import { removeShellAsk } from "../src/init/opencode-shell.ts"
import { executeRemove, removalFromOptions } from "../src/init/remove-cli.ts"
import type { RemoveOptions } from "../src/init/remove-cli.ts"
import { RemoveError, RemovePlatform } from "../src/init/remove.ts"
import type { RemovalState } from "../src/init/remove.ts"
import { jevvyPluginSpecs } from "../src/init/installed.ts"

const everywhere: RemovalState = { installed: ["opencode", "claude"], unchecked: [], failed: [], hasConfig: true, hasHistory: true, hasShellAsk: true }

const keep: RemoveOptions = { harnesses: [], deleteConfig: false, deleteHistory: false, removeShellAsk: false }

const recording = (state: RemovalState, events: string[], overrides: Partial<RemovePlatform["Service"]> = {}) => RemovePlatform.of({
  inspect: () => Effect.succeed(state),
  uninstall: (harness) => Effect.sync(() => { events.push(`uninstall:${harness}`) }),
  removeShellAsk: Effect.sync(() => {
    events.push("shell-ask")

    return true
  }),
  deleteConfig: () => Effect.sync(() => { events.push("config") }),
  deleteHistory: () => Effect.sync(() => { events.push("history") }),
  ...overrides,
})

const run = (options: Partial<RemoveOptions>, platform: RemovePlatform["Service"]) =>
  executeRemove(removalFromOptions({ ...keep, ...options }), "/config/jevvy.jsonc").pipe(
    Effect.provideService(RemovePlatform, platform), Effect.provide(NodeServices.layer),
  )

describe("removing Jevvy", () => {
  it.effect.each([
    ["keeps settings, history, and OpenCode rules by default", {}, everywhere, ["uninstall:opencode", "uninstall:claude"]],
    ["removes one harness", { harnesses: ["claude"] }, everywhere, ["uninstall:claude"]],
    ["deletes what was asked for, after uninstalling", { deleteConfig: true, deleteHistory: true, removeShellAsk: true }, everywhere,
      ["uninstall:opencode", "uninstall:claude", "shell-ask", "history", "config"]],
    ["deletes settings when another harness's command does not exist", { deleteConfig: true }, { ...everywhere, installed: ["opencode"], unchecked: ["claude"] }, ["uninstall:opencode", "config"]],
    ["deletes leftovers when nothing is installed", { deleteConfig: true }, { ...everywhere, installed: [] }, ["config"]],
  ] as const)("%s", ([, options, state, expected]) => Effect.gen(function*() {
    const events: string[] = []

    expect(yield* run(options, recording(state, events))).toBe(0)
    expect(events).toEqual(expected)
  }))

  it.effect.each([
    ["another harness still uses the data", { harnesses: ["claude"], deleteHistory: true }, everywhere],
    ["a harness that may use the data could not be checked", { deleteConfig: true }, { ...everywhere, installed: ["opencode"], unchecked: ["claude"], failed: ["claude"] }],
    ["a chosen harness could not be checked", { harnesses: ["opencode"] }, { ...everywhere, installed: ["claude"], unchecked: ["opencode"] }],
  ] as const)("stops before changing anything when %s", ([, options, state]) => Effect.gen(function*() {
    const events: string[] = []

    expect(yield* run(options, recording(state, events))).toBe(1)
    expect(events).toEqual([])
  }))

  it.effect("keeps settings and history when an uninstall fails", () => Effect.gen(function*() {
    const events: string[] = []
    const platform = recording(everywhere, events, { uninstall: () => new RemoveError({ message: "failed" }) })

    expect(yield* run({ deleteConfig: true, deleteHistory: true, removeShellAsk: true }, platform)).toBe(1)
    expect(events).toEqual([])
  }))

  it.effect("deletes only Jevvy's own files", () => Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem
    const paths = yield* Path.Path
    const directory = paths.join(yield* fs.makeTempDirectoryScoped(), "jevvy")
    const configPath = paths.join(directory, "jevvy.jsonc")
    const metrics = paths.join(directory, "metrics")
    yield* fs.makeDirectory(metrics, { recursive: true })
    yield* fs.writeFileString(configPath, "{}")
    yield* fs.writeFileString(paths.join(directory, "jevvy-provider-health.json"), "{}")
    yield* fs.makeDirectory(paths.join(directory, ".jevvy-write-crashed"))
    yield* fs.writeFileString(paths.join(directory, ".jevvy-write-crashed", "file"), "secret-key")
    yield* fs.writeFileString(paths.join(metrics, "history.sqlite"), "")
    yield* fs.writeFileString(paths.join(metrics, "mine.txt"), "keep")
    const platform = yield* RemovePlatform
    yield* platform.deleteHistory(configPath)
    yield* platform.deleteConfig(configPath)

    expect(yield* fs.readDirectory(metrics)).toEqual(["mine.txt"])
    expect(yield* fs.readDirectory(directory)).toEqual(["metrics"])
    yield* platform.deleteHistory(configPath)
    expect(yield* fs.readDirectory(metrics)).toEqual(["mine.txt"])
    yield* fs.remove(paths.join(metrics, "mine.txt"))
    yield* fs.writeFileString(paths.join(metrics, "history.sqlite"), "")
    yield* platform.deleteHistory(configPath)
    yield* platform.deleteConfig(configPath)
    expect(yield* fs.exists(metrics)).toBe(false)
  }).pipe(Effect.scoped, Effect.provide(Layer.provideMerge(RemovePlatform.layer, NodeServices.layer))))

  it.effect("deletes the file behind a linked configuration too, since it can hold a key", () => Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem
    const paths = yield* Path.Path
    const root = yield* fs.makeTempDirectoryScoped()
    const configPath = paths.join(root, "jevvy", "jevvy.jsonc")
    const target = paths.join(root, "dotfiles.jsonc")
    yield* fs.makeDirectory(paths.dirname(configPath))
    yield* fs.writeFileString(target, "{}")
    yield* fs.symlink(target, configPath)
    yield* (yield* RemovePlatform).deleteConfig(configPath)
    expect(yield* fs.exists(target)).toBe(false)
    expect(yield* fs.exists(paths.dirname(configPath))).toBe(false)
  }).pipe(Effect.scoped, Effect.provide(Layer.provideMerge(RemovePlatform.layer, NodeServices.layer))))

  it("finds every way OpenCode's config names Jevvy", () => {
    expect(jevvyPluginSpecs(`{ // mine
      "plugins": ["@jevvy/permissions@0.10.1", { "package": "@jevvy/permissions", "options": {} }, "@jevvy/permissions-extra", "other", 3],
    }`)).toEqual(["@jevvy/permissions@0.10.1", "@jevvy/permissions"])
    expect(jevvyPluginSpecs("{")).toEqual([])
  })

  it("removes only the rule setup adds", () => {
    const deny = { action: "shell", resource: "git push *", effect: "deny" }
    const ask = { action: "shell", resource: "*", effect: "ask" }

    expect(parse(removeShellAsk(JSON.stringify({ model: "a/b", permissions: [ask, deny] })) ?? "")).toEqual({ model: "a/b", permissions: [deny] })
    expect(removeShellAsk(JSON.stringify({ permissions: [{ ...ask, action: "*" }, deny] }))).toBeUndefined()
    expect(removeShellAsk("{")).toBeUndefined()
  })

  const rule = '{ "action": "shell", "resource": "*", "effect": "ask" }'

  it.each([
    ["alone on a line", `{ "permissions": [${rule}] }`, '{ "permissions": [] }'],
    ["last in a compact list", `{"permissions":[{"action":"edit","resource":"*","effect":"ask"},${rule}]}`, '{"permissions":[{"action":"edit","resource":"*","effect":"ask"}]}'],
    ["before a comment", `{\n  "permissions": [\n    ${rule},\n    // never push\n    { "action": "shell", "resource": "git push *", "effect": "deny" }\n  ]\n}\n`,
      '{\n  "permissions": [\n    // never push\n    { "action": "shell", "resource": "git push *", "effect": "deny" }\n  ]\n}\n'],
    ["last, after a comment", `{\n  "permissions": [\n    { "action": "edit", "resource": "*", "effect": "ask" }, // mine\n    ${rule}\n  ]\n}\n`,
      '{\n  "permissions": [\n    { "action": "edit", "resource": "*", "effect": "ask" } // mine\n  ]\n}\n'],
    ["with a trailing comma", `{\n  "permissions": [\n    { "action": "edit", "resource": "*", "effect": "ask" },\n    ${rule},\n  ],\n}\n`,
      '{\n  "permissions": [\n    { "action": "edit", "resource": "*", "effect": "ask" },\n  ],\n}\n'],
  ])("removes the rule %s and nothing else", (_name, before, after) => {
    expect(removeShellAsk(before)).toBe(after)
  })
})

describe("command options", () => {
  const previous = process.exitCode

  afterEach(() => { process.exitCode = previous })

  const invoke = (args: readonly string[], events: string[]) => Command.runWith(jevvyCommand, { version: "0.0.0" })(args).pipe(
    Effect.provideService(RemovePlatform, recording(everywhere, events)),
    Effect.provideService(InitPlatform, InitPlatform.of({
      readConfig: () => Effect.succeed('{ "provider": "zen", "providers": { "zen": { "apiKey": "saved" } } }'),
      updateConfig: () => Effect.sync(() => { events.push("write") }),
      inspectHarness: () => Effect.undefined,
      installHarness: (harness) => Effect.sync(() => { events.push(`install:${harness}`) }),
      inspectShellReview: () => Effect.succeed("never-asks"),
      enableShellReview: Effect.sync(() => {
        events.push("enable-shell-review")

        return true
      }),
    })),
    Effect.provide(NodeServices.layer),
  )

  it.effect.each([
    [["init", "--yes", "--harness", "opencode"], ["write", "install:opencode"]],
    [["init", "-y", "--harness", "opencode", "--harness", "claude", "--shell-ask"], ["write", "install:opencode", "install:claude", "enable-shell-review"]],
    [["init", "--harness", "opencode"], []],
    [["remove", "--yes"], ["uninstall:opencode", "uninstall:claude"]],
    [["remove", "--yes", "--delete-history"], ["uninstall:opencode", "uninstall:claude", "history"]],
    [["remove", "--delete-history"], []],
  ] as const)("runs %j", ([args, expected]) => Effect.gen(function*() {
    const events: string[] = []
    yield* invoke(args, events)

    expect(events).toEqual(expected)
  }))
})
