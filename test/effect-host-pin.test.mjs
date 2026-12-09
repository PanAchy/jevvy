import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { expect, it } from "vitest"

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"))

const pins = [
  ["package.json", "devDependencies", "effect"],
  ["package.json", "devDependencies", "@effect/vitest"],
  ["packages/core/package.json", "dependencies", "effect"],
  ["packages/permissions/package.json", "dependencies", "effect"],
  ["packages/permissions/package.json", "dependencies", "@effect/platform-node"],
  ["packages/permissions/package.json", "dependencies", "@effect/platform-node-shared"],
  ["packages/permissions/package.json", "dependencies", "@effect/sql-sqlite-node"],
  ["packages/permissions/package.json", "dependencies", "@effect/sql-sqlite-bun"],
]

export const effectPinMismatches = (versions, required) =>
  Object.entries(versions).flatMap(([name, actual]) =>
    actual === required ? [] : [`${name} is ${actual}; set it to ${required}, the effect version bundled by @opencode/plugin`])

const declaredPins = () => Object.fromEntries(pins.map(([file, section, name]) =>
  [`${file} ${section}.${name}`, readJson(file)[section]?.[name]]))

it("pins Effect to the version bundled by @opencode/plugin", () => {
  const required = readJson("node_modules/@opencode/plugin/package.json").dependencies.effect

  expect(effectPinMismatches({
    "package.json devDependencies.effect": "4.0.0-rc.112",
    "packages/core/package.json dependencies.effect": "4.0.0-rc.112",
    "packages/permissions/package.json dependencies.effect": "4.0.0-rc.112",
    "packages/permissions/package.json dependencies.@effect/platform-node": "4.0.0-rc.112",
  }, "4.0.1")).toEqual([
    "package.json devDependencies.effect is 4.0.0-rc.112; set it to 4.0.1, the effect version bundled by @opencode/plugin",
    "packages/core/package.json dependencies.effect is 4.0.0-rc.112; set it to 4.0.1, the effect version bundled by @opencode/plugin",
    "packages/permissions/package.json dependencies.effect is 4.0.0-rc.112; set it to 4.0.1, the effect version bundled by @opencode/plugin",
    "packages/permissions/package.json dependencies.@effect/platform-node is 4.0.0-rc.112; set it to 4.0.1, the effect version bundled by @opencode/plugin",
  ])

  expect(
    effectPinMismatches(declaredPins(), required),
    "OpenCode loads its own effect build. Match @opencode/plugin's effect dependency (issue #37, fixed in 16218c9).",
  ).toEqual([])
})

const unstableImport = /(?:from\s+|import\s*\(\s*)["']effect\/unstable(?:\/[^"']*)?["']/g

export const unstableEffectImports = (source) => [...source.matchAll(unstableImport)].map((match) => match[0])

const sourceFiles = () => {
  const files = []

  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      if (entry === "node_modules" || entry === "dist") continue

      const path = join(dir, entry)

      if (statSync(path).isDirectory()) walk(path)
      else if (/\.(?:ts|mjs|js)$/.test(path) && path !== "test/effect-host-pin.test.mjs") files.push(path)
    }
  }

  for (const root of ["packages", "scripts", "test", "eval"]) walk(root)

  return files
}

it("rejects effect/unstable imports that OpenCode 2.0.27 stopped providing", () => {
  const shippedAt16218c9Parent = `
    import {
      FetchHttpClient,
      Headers,
      HttpClient,
      HttpClientRequest,
      HttpClientResponse,
    } from "effect/unstable/http"
    import { Command, Flag } from "effect/unstable/cli"
    import { ChildProcess, ChildProcessSpawner } from "effect/unstable/process"
  `

  expect(unstableEffectImports(shippedAt16218c9Parent)).toEqual([
    'from "effect/unstable/http"',
    'from "effect/unstable/cli"',
    'from "effect/unstable/process"',
  ])
  expect(unstableEffectImports('import { FetchHttpClient } from "effect/http"')).toEqual([])
  expect(unstableEffectImports('const loaded = await import("effect/unstable/http")')).toEqual([
    'import("effect/unstable/http"',
  ])

  const found = sourceFiles().flatMap((file) => {
    const hits = unstableEffectImports(readFileSync(file, "utf8"))

    return hits.length === 0 ? [] : [`${file}: ${hits.join(", ")}`]
  })

  expect(
    found,
    "Replace effect/unstable/* with the stable effect/* path. OpenCode rejects the unstable specifier (issue #37, commit 16218c9).",
  ).toEqual([])
})
