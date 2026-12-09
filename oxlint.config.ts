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
    "no-restricted-imports": ["error", {
      patterns: [{
        group: ["effect/unstable", "effect/unstable/*"],
        message: "Import the stable effect/* path. OpenCode serves its own effect build and rejects effect/unstable (issue #37, fixed in 16218c9).",
      }],
    }],
  },
}

export default config
