import type { LintConfig } from "oxlint/config"
import { antipattern, correctness, effectNative, recommended, style } from "@effect/tsgo/oxlint-presets"

const config: LintConfig = {
  extends: [antipattern, correctness, style, effectNative, recommended],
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
    "effecttsgo/abort-controller-in-effect": "error",
    "effecttsgo/crypto-random-uuid-in-effect": "error",
    "effecttsgo/effect-succeed-with-undefined": "error",
    "effecttsgo/extends-native-error": "error",
    "effecttsgo/experimental-api-usage": "off",
    "effecttsgo/global-date-in-effect": "error",
    "effecttsgo/global-error-in-effect-failure": "error",
    "effecttsgo/global-fetch-in-effect": "error",
    "effecttsgo/global-random-in-effect": "error",
    "effecttsgo/global-timers-in-effect": "error",
    "effecttsgo/instance-of-schema": "error",
    "effecttsgo/map-some-to-as-some": "error",
    "effecttsgo/multiple-effect-provide": "error",
    "effecttsgo/prefer-typed-schema-decoder": "error",
    "effecttsgo/promise-all-in-effect": "error",
    "effecttsgo/promise-race-in-effect": "error",
    "effecttsgo/schema-class-missing-brand": "error",
    "effecttsgo/schema-number": "error",
    "effecttsgo/unstable-api-usage": "off",
    "eslint/no-control-regex": "error",
    "typescript/no-base-to-string": "error",
    "typescript/no-meaningless-void-operator": "error",
    "typescript/no-misused-spread": "error",
    "typescript/no-unsafe-unary-minus": "error",
    "typescript/restrict-template-expressions": "error",
    "unicorn/no-useless-spread": "error",
  },
}

export default config
