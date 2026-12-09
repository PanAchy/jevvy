import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { expect, it } from "vitest"

const tagPattern = /Schema\.TaggedError\b[^"'`]*\(\s*["']([^"']+)["']/g

export const taggedErrors = (files) => {
  const tags = new Map()

  for (const [file, source] of files) {
    for (const match of source.matchAll(tagPattern)) {
      const tag = match[1]
      const found = tags.get(tag) ?? []
      found.push(file)
      tags.set(tag, found)
    }
  }

  return [...tags].flatMap(([tag, found]) => found.length > 1 ? [{ tag, files: found }] : [])
}

const sourceFiles = () => {
  const files = []

  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      if (entry === "node_modules" || entry === "dist") continue

      const path = join(dir, entry)

      if (statSync(path).isDirectory()) walk(path)
      else if (path.endsWith(".ts")) files.push([path, readFileSync(path, "utf8")])
    }
  }

  walk("packages")

  return files
}

const sharedConfigFileError = [
  ["packages/permissions/src/config.ts", `
    class ConfigFileError extends Schema.TaggedError<ConfigFileError>()("ConfigFileError", {
      reason: Schema.Literals(["read", "schema", "permissions", "policy"]),
    }) {}
  `],
  ["packages/permissions/src/config-file.ts", `
    export class ConfigFileError extends Schema.TaggedError<ConfigFileError>()("ConfigFileError", {
      operation: Schema.Literals(["read", "busy", "write"]),
    }) {}
  `],
]

it("rejects the ConfigFileError tag shared by e2e88ed and 99446f5", () => {
  expect(taggedErrors(sharedConfigFileError)).toEqual([{
    tag: "ConfigFileError",
    files: ["packages/permissions/src/config.ts", "packages/permissions/src/config-file.ts"],
  }])
})

it("gives every Schema.TaggedError its own tag", () => {
  expect(
    taggedErrors(sourceFiles()),
    "Effect.catchTag matches the tag string, not the class. Rename one of the classes so each _tag is unique.",
  ).toEqual([])
})
