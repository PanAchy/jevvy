import { Schema } from "effect"

export const Rule = Schema.Struct({
  action: Schema.String,
  resource: Schema.String,
  effect: Schema.Literals(["allow", "ask", "deny"]),
})

export interface Rule extends Schema.Schema.Type<typeof Rule> {}

/**
 * What OpenCode's rules leave for Jevvy: `reviewed` when some shell asks reach it, `never-asks` when OpenCode
 * asks about no shell command, `asks-you` when every shell ask is reserved for the user, and `blocked` when
 * OpenCode denies shell commands and asks about none.
 */
export type ShellReviewMode = "reviewed" | "never-asks" | "asks-you" | "blocked"

const matches = (input: string, pattern: string): boolean => {
  const normalized = input.replaceAll("\\", "/")

  let escaped = pattern
    .replaceAll("\\", "/")
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*")
    .replace(/\?/g, ".")

  if (escaped.endsWith(" .*")) escaped = escaped.slice(0, -3) + "( .*)?"

  return new RegExp(`^${escaped}$`, process.platform === "win32" ? "si" : "s").test(normalized)
}

const isReviewAsk = (action: string, rule: Rule, reviewAskPatterns: readonly string[]): boolean =>
  action === "shell" && ((rule.action === "shell" && rule.resource === "*") || reviewAskPatterns.includes(rule.resource))

/** Whether an ask belongs to the user. `analyzed` is false when OpenCode could not split the command into its parts. */
export const hasExplicitAsk = (
  action: string,
  resources: readonly string[],
  rules: readonly Rule[],
  reviewAskPatterns: readonly string[] = [],
  analyzed = true,
): boolean => {
  const isUserAsk = (rule: Rule) => rule.effect === "ask" && !isReviewAsk(action, rule, reviewAskPatterns)

  // Any part of the command could match one of these rules, and nobody can tell which.
  if (!analyzed && rules.some((rule) => matches(action, rule.action) && isUserAsk(rule))) return true

  const winners = resources.map((resource) =>
    rules.filter((rule) => matches(action, rule.action) && matches(resource, rule.resource)).at(-1))

  // When the rules allow everything, something else asked, such as another plugin.
  const askedElsewhere = winners.length > 0 && winners.every((rule) => rule?.effect === "allow")

  return askedElsewhere || winners.some((rule) => rule !== undefined && isUserAsk(rule))
}

/** Index of the last rule that matches every shell command, or -1. The last match wins, so no earlier rule applies. */
export const lastShellCatchAll = (rules: readonly Rule[]): number =>
  rules.reduce((last, rule, index) => matches("shell", rule.action) && rule.resource === "*" ? index : last, -1)

/** The shell rules that still apply over the last catch-all. */
export const specificShellRules = (rules: readonly Rule[]): readonly Rule[] =>
  rules.slice(lastShellCatchAll(rules) + 1).filter((rule) => matches("shell", rule.action))

export const shellReviewMode = (rules: readonly Rule[], reviewAskPatterns: readonly string[]): ShellReviewMode => {
  const catchAll = lastShellCatchAll(rules)

  const asks = rules.slice(Math.max(0, catchAll))
    .filter((rule) => rule.effect === "ask" && matches("shell", rule.action))

  if (asks.length === 0) return rules[catchAll]?.effect === "deny" ? "blocked" : "never-asks"

  return asks.some((rule) => isReviewAsk("shell", rule, reviewAskPatterns)) ? "reviewed" : "asks-you"
}
