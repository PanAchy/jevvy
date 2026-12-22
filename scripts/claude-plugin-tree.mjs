import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const writeJson = (path, value) => writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`)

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

  for (const file of readdirSync(join(packageRoot, "dist")).filter((file) => /^claude-.*\.js$/u.test(file))) {
    cpSync(join(packageRoot, "dist", file), join(destination, "dist", file))
  }

  mkdirSync(join(destination, ".claude-plugin"), { recursive: true })
  writeJson(join(destination, ".claude-plugin", "plugin.json"), { ...manifest, version })
  writeJson(join(destination, "package.json"), { name, version, private: true, type: "module" })

  return version
}
