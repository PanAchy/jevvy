#!/usr/bin/env node

import { execFileSync, spawnSync } from "node:child_process"
import { chmodSync, cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { delimiter, dirname, join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { claudePluginSource, setMarketplaceSource, stageClaudePlugin } from "./claude-plugin-tree.mjs"

const root = dirname(dirname(fileURLToPath(import.meta.url)))

const claude = process.env.CLAUDE_BIN ?? "claude"

const temporary = mkdtempSync(join(tmpdir(), "jevvy-claude-smoke-"))

const environment = { ...process.env, CLAUDE_CONFIG_DIR: temporary }

const runClaude = (arguments_, stdio = "pipe") => spawnSync(claude, arguments_, {
  cwd: root,
  encoding: "utf8",
  env: environment,
  stdio,
})

const validate = (path, allowedWarnings = []) => {
  const result = runClaude(["plugin", "validate", path, "--json"])

  if (result.status !== 0) throw new Error(`Claude Code rejected ${path}: ${result.stderr || result.stdout}`)

  const report = JSON.parse(result.stdout)

  const warnings = [
    ...(report.manifest?.warnings ?? []),
    ...(report.contents ?? []).flatMap((content) => content.warnings ?? []),
  ]

  const unexpected = warnings.filter((warning) => !allowedWarnings.includes(warning.path))

  if (unexpected.length > 0) {
    throw new Error(`Claude Code reported unexpected warnings for ${path}: ${JSON.stringify(unexpected)}`)
  }
}

/** Installs through the released marketplace entry, with its URL pointed at a local copy and an `npm` that always fails. */
const smokeInstall = (packageRoot) => {
  const workspace = join(temporary, "install")
  const repository = join(workspace, "plugin")
  const market = join(workspace, "market")
  const bin = join(workspace, "bin")
  const git = (...arguments_) => execFileSync("git", ["-C", repository, "-c", "user.name=smoke", "-c", "user.email=smoke@example.invalid", ...arguments_])

  for (const directory of [repository, bin, join(market, ".claude-plugin")]) mkdirSync(directory, { recursive: true })

  const version = stageClaudePlugin(packageRoot, repository)

  git("init", "--quiet", "--initial-branch", claudePluginSource.ref)
  git("add", "--all")
  git("commit", "--quiet", "--message", "smoke")
  cpSync(join(root, ".claude-plugin", "marketplace.json"), join(market, ".claude-plugin", "marketplace.json"))
  setMarketplaceSource(join(market, ".claude-plugin", "marketplace.json"), { ...claudePluginSource, url: pathToFileURL(repository).href })
  writeFileSync(join(bin, "npm"), "#!/bin/sh\necho 'Claude Code must not need npm to install Jevvy' >&2\nexit 1\n")
  chmodSync(join(bin, "npm"), 0o755)
  environment.PATH = `${bin}${delimiter}${process.env.PATH}`

  for (const arguments_ of [["marketplace", "add", market], ["install", "jevvy-permissions@jevvy"]]) {
    const result = runClaude(["plugin", ...arguments_])

    if (result.status !== 0) throw new Error(`claude plugin ${arguments_.join(" ")} failed: ${result.stderr || result.stdout}`)
  }

  const installed = JSON.parse(runClaude(["plugin", "list", "--json"]).stdout).find((candidate) => candidate.id === "jevvy-permissions@jevvy")

  if (installed?.enabled !== true || installed.version !== version) {
    throw new Error(`Claude Code did not install jevvy-permissions ${version}: ${JSON.stringify(installed)}`)
  }

  const hook = spawnSync(process.execPath, [join(installed.installPath, "dist", "claude-hook.js")], {
    encoding: "utf8",
    env: { ...environment, HOME: workspace, USERPROFILE: workspace, XDG_CONFIG_HOME: workspace, JEVVY_CONFIG: join(workspace, "jevvy.jsonc") },
    input: JSON.stringify({
      session_id: "smoke", transcript_path: join(workspace, "transcript.jsonl"), cwd: workspace, hook_event_name: "SessionStart", source: "startup",
    }),
  })

  if (hook.status !== 0 || !hook.stdout.includes("systemMessage")) {
    throw new Error(`The installed hook did not report missing setup: ${hook.stderr || hook.stdout}`)
  }

  console.log(`Claude Code install smoke passed: jevvy-permissions ${version} installed from git without npm`)
}

try {
  const plugin = join(root, "packages", "permissions")

  validate(plugin, ["version"])

  validate(join(root, ".claude-plugin", "marketplace.json"))

  const loaded = runClaude(["--plugin-dir", plugin, "plugin", "list", "--json"])

  if (loaded.status !== 0) throw new Error(`Claude Code failed to load the plugin: ${loaded.stderr}`)

  const plugins = JSON.parse(loaded.stdout)
  const jevvy = plugins.find((candidate) => candidate.id === "jevvy-permissions@inline")

  if (jevvy?.enabled !== true || jevvy.scope !== "session") {
    throw new Error("Claude Code did not load jevvy-permissions as an enabled session plugin")
  }

  console.log("Claude Code host smoke passed: jevvy-permissions enabled in an isolated host")

  const controls = spawnSync(process.execPath, ["--experimental-vm-modules", join(root, "scripts", "claude-controls-smoke.mjs"), plugin], {
    cwd: root,
    stdio: "inherit",
  })

  if (controls.status !== 0) throw new Error("Claude Code native controls smoke failed")

  smokeInstall(plugin)
} finally {
  rmSync(temporary, { recursive: true, force: true })
}
