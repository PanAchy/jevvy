import * as NodeServices from "@effect/platform-node/NodeServices"
import { describe, expect, it } from "@effect/vitest"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Path from "effect/Path"

import { omitIgnoredThanks } from "../.changeset/changelog.mjs"

const owner = "[@PanAchy](https://github.com/PanAchy)"

const contributor = "[@contributor](https://github.com/contributor)"

describe("Changesets changelog attribution", () => {
  it("omits thanks for the repository owner", () => {
    const line = `- [#1](pull) Thanks ${owner}! - Release Jevvy`

    expect(omitIgnoredThanks(line, ["PanAchy"])).toBe("- [#1](pull) - Release Jevvy")
  })

  it("keeps thanks for a contributor", () => {
    const line = `- [#2](pull) Thanks ${contributor}! - Improve Jevvy`

    expect(omitIgnoredThanks(line, ["PanAchy"])).toBe(line)
  })

  it("keeps contributors when the owner is one of multiple authors", () => {
    const line = `- [#3](pull) Thanks ${owner}, ${contributor}! - Improve Jevvy together`

    expect(omitIgnoredThanks(line, ["PanAchy"])).toBe(
      `- [#3](pull) Thanks ${contributor}! - Improve Jevvy together`,
    )
  })
})

describe("public release notes", () => {
  it.effect("uses user-facing headings in the newest release", () => Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem
    const path = yield* Path.Path
    const filename = yield* path.fromFileUrl(new URL("../packages/permissions/CHANGELOG.md", import.meta.url))
    const changelog = yield* fs.readFileString(filename)
    const newestRelease = changelog.split(/^## /mu)[1]

    expect(newestRelease).toBeDefined()
    expect(newestRelease).not.toMatch(/^### (?:Major|Minor|Patch) Changes$/mu)
  }).pipe(Effect.provide(NodeServices.layer)))
})
