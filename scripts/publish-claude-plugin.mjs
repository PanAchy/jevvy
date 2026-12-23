#!/usr/bin/env node

import { execFileSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { setTimeout as delay } from "node:timers/promises"
import { fileURLToPath } from "node:url"
import { claudePluginSource, stageClaudePlugin } from "./claude-plugin-tree.mjs"

const root = dirname(dirname(fileURLToPath(import.meta.url)))

const { url, ref } = claudePluginSource

const { version } = JSON.parse(readFileSync(join(root, "packages", "permissions", "package.json"), "utf8"))

const remote = process.env.JEVVY_PLUGIN_REMOTE ?? url

const temporary = mkdtempSync(join(tmpdir(), "jevvy-claude-plugin-"))

const plugin = join(temporary, "plugin")

const git = (...arguments_) => execFileSync("git", ["-C", plugin, ...arguments_], { encoding: "utf8" }).trim()

const REGISTRY_WAIT_MS = 15 * 60_000

const downloadPublishedPackage = async () => {
  const deadline = Date.now() + REGISTRY_WAIT_MS

  while (true) {
    try {
      const [{ filename }] = JSON.parse(execFileSync("npm", ["pack", `@jevvy/permissions@${version}`, "--json"], { cwd: temporary, encoding: "utf8" }))

      execFileSync("tar", ["-xzf", filename], { cwd: temporary })

      return join(temporary, "package")
    } catch (error) {
      // npm can take several minutes to serve a version it has accepted.
      if (Date.now() >= deadline) throw error

      await delay(15_000)
    }
  }
}

try {
  const published = await downloadPublishedPackage()

  mkdirSync(plugin)
  git("init", "--quiet", "--initial-branch", ref)
  git("remote", "add", "origin", remote)

  if (git("ls-remote", "--heads", "origin", ref) !== "") {
    git("fetch", "--quiet", "--depth", "1", "origin", ref)
    git("reset", "--quiet", "--soft", "FETCH_HEAD")
  }

  stageClaudePlugin(published, plugin)
  git("add", "--all")

  if (git("status", "--porcelain") === "") {
    console.log(`Claude Code plugin ${version} is already published to ${ref}`)
  } else {
    git("commit", "--quiet", "--message", `Jevvy Permissions ${version}`)
    git("push", "--quiet", "origin", `HEAD:refs/heads/${ref}`)
    console.log(`Published Claude Code plugin ${version} to ${ref}`)
  }
} finally {
  rmSync(temporary, { recursive: true, force: true })
}
