import { homedir } from "node:os"
import { dirname, isAbsolute, join, resolve } from "node:path"

export const globalClaudeConfigDirectory = (): string => process.env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude")

/** A relative path starts from the home folder. From the current folder, a repository could supply the configuration. */
export const globalJevvyConfigPath = (): string => {
  const override = process.env.JEVVY_CONFIG?.trim()

  if (override !== undefined && override.length > 0) return resolve(homedir(), override.replace(/^~(?=[\\/]|$)/, "."))

  const xdg = process.env.XDG_CONFIG_HOME?.trim()
  const root = xdg !== undefined && isAbsolute(xdg) ? xdg : join(homedir(), ".config")

  return join(root, "jevvy", "jevvy.jsonc")
}

export const providerHealthPath = (configPath: string): string => join(dirname(configPath), "jevvy-provider-health.json")
