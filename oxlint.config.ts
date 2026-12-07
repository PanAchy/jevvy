import type { LintConfig } from "oxlint/config"
import { recommended } from "@effect/tsgo/oxlint-presets"

const config: LintConfig = {
  extends: [recommended],
  ignorePatterns: [
    ".agent/**",
    ".agents/**",
    ".claude/**",
    ".codex/**",
    ".continue/**",
    ".cursor/**",
    ".gemini/**",
    ".opencode/**",
    ".pi/**",
    ".roo/**",
    ".windsurf/**",
  ],
  rules: {
    "oxc/no-accumulating-spread": "error",
  },
}

export default config
