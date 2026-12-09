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
    "effecttsgo/effect-succeed-with-undefined": "error",
    "effecttsgo/multiple-effect-provide": "error",
    "eslint/no-control-regex": "error",
    "typescript/no-base-to-string": "error",
    "typescript/no-unsafe-unary-minus": "error",
    "typescript/restrict-template-expressions": "error",
    "unicorn/no-useless-spread": "error",
    "effecttsgo/global-error-in-effect-failure": "error",
    "effecttsgo/map-some-to-as-some": "error",
    "effecttsgo/prefer-typed-schema-decoder": "error",
    "typescript/no-misused-spread": "error",
    "effecttsgo/experimental-api-usage": "off",
    "effecttsgo/unstable-api-usage": "off",
  },
}

export default config
