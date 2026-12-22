import { describe, expect, it } from "@effect/vitest"
import { parse } from "jsonc-parser"
import { addShellAsk, addedOnlyShellAsk } from "../src/init/opencode-shell.ts"

const ask = { action: "shell", resource: "*", effect: "ask" } as const

const gitAllow = { action: "shell", resource: "git *", effect: "allow" } as const

const pushDeny = { action: "shell", resource: "git push *", effect: "deny" } as const

const allowAll = { action: "*", resource: "*", effect: "allow" } as const

describe("adding OpenCode's shell ask rule", () => {
  it.each([
    [{}, [ask]],
    [{ permissions: [] }, [ask]],
    [{ permissions: [gitAllow] }, [ask, gitAllow]],
    [{ permissions: [allowAll, gitAllow] }, [allowAll, ask, gitAllow]],
  ])("keeps specific rules after the new rule in %j", (config, expected) => {
    expect(parse(addShellAsk(JSON.stringify(config)) ?? "").permissions).toEqual(expected)
  })

  it("keeps comments and unrelated settings", () => {
    const updated = addShellAsk('{\n  // mine\n  "model": "a/b",\n  "permissions": [\n    // git is fine\n    { "action": "shell", "resource": "git *", "effect": "allow" },\n  ],\n}\n')
    expect(updated).toContain("// mine")
    expect(updated).toContain("// git is fine")
    expect(parse(updated ?? "")).toEqual({ model: "a/b", permissions: [ask, gitAllow] })
  })

  it.each(["{", '{ "permissions": "ask" }', "[]"])("refuses a config it cannot read: %s", (raw) => {
    expect(addShellAsk(raw)).toBeUndefined()
  })

  it.each([
    ["keeps the user's block", [allowAll, ask, pushDeny], true],
    ["would override the user's block", [allowAll, pushDeny, ask], false],
    ["is itself overridden", [allowAll, ask, allowAll, pushDeny], false],
  ])("checks whether the new rule %s", (_name, after, expected) => {
    expect(addedOnlyShellAsk([allowAll, pushDeny], after)).toBe(expected)
  })
})
