import { describe, expect, it } from "@effect/vitest"
import * as Effect from "effect/Effect"
import * as Option from "effect/Option"
import * as Path from "effect/Path"
import * as NodePath from "node:path"
import { layer } from "../src/opencode/node-path.ts"

describe("OpenCode host path layer", () => {
  it.effect("round-trips file URLs with the native path rules", () => Effect.gen(function*() {
    const paths = yield* Path.Path
    const file = NodePath.resolve("tmp", "jevvy file.txt")
    const url = yield* paths.toFileUrl(file)

    expect(url.protocol).toBe("file:")
    expect(yield* paths.fromFileUrl(url)).toBe(file)
  }).pipe(Effect.provide(layer)))

  it.effect("accepts contained children and rejects escapes", () => Effect.gen(function*() {
    const paths = yield* Path.Path
    const root = NodePath.resolve("tmp", "jevvy")

    expect(Option.isSome(paths.resolveWithin(root, NodePath.join("config", "jevvy.jsonc")))).toBe(true)
    expect(Option.isNone(paths.resolveWithin(root, NodePath.join("..", "escape")))).toBe(true)
    expect(Option.isNone(paths.resolveWithin(root, NodePath.resolve("tmp", "other")))).toBe(true)
  }).pipe(Effect.provide(layer)))
})
