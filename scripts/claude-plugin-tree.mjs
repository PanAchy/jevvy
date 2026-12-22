import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"

/** The branch the release workflow publishes, and that the marketplace installs from. */
export const claudePluginSource = { source: "url", url: "https://github.com/PanAchy/jevvy.git", ref: "claude-plugin" }

const writeJson = (path, value) => writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`)

/** Claude Code runs these files on their own, without node_modules. */
export const copyClaudePrograms = (packageRoot, destination) => {
  for (const file of readdirSync(join(packageRoot, "dist")).filter((file) => /^claude-.*\.js$/u.test(file))) {
    cpSync(join(packageRoot, "dist", file), join(destination, file))
  }
}

/**
 * Copies the self-contained Claude Code plugin out of a built `@jevvy/permissions` package.
 * Claude Code compares `plugin.json` versions to decide whether to update, so the version is stamped here.
 */
export const stageClaudePlugin = (packageRoot, destination) => {
  const { name, version } = JSON.parse(readFileSync(join(packageRoot, "package.json"), "utf8"))
  const manifest = JSON.parse(readFileSync(join(packageRoot, ".claude-plugin", "plugin.json"), "utf8"))

  mkdirSync(join(destination, "dist"), { recursive: true })

  for (const file of ["hooks", "LICENSE", "THIRD_PARTY_LICENSES.txt"]) {
    cpSync(join(packageRoot, file), join(destination, file), { recursive: true })
  }

  copyClaudePrograms(packageRoot, join(destination, "dist"))

  mkdirSync(join(destination, ".claude-plugin"), { recursive: true })
  writeJson(join(destination, ".claude-plugin", "plugin.json"), { ...manifest, version })
  writeJson(join(destination, "package.json"), { name, version, private: true, type: "module" })

  return version
}

/** Points a marketplace file's Jevvy entry at `source`. */
export const setMarketplaceSource = (path, source) => {
  const marketplace = JSON.parse(readFileSync(path, "utf8"))

  marketplace.plugins.find((plugin) => plugin.name === "jevvy-permissions").source = source
  writeJson(path, marketplace)
}
