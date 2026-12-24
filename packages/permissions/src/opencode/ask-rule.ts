import { Schema } from "effect"

export const Rule = Schema.Struct({
  action: Schema.String,
  resource: Schema.String,
  effect: Schema.Literals(["allow", "ask", "deny"]),
})

export interface Rule extends Schema.Schema.Type<typeof Rule> {}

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

export const hasExplicitAsk = (
  action: string,
  resources: readonly string[],
  rules: readonly Rule[],
  reviewAskPatterns: readonly string[] = [],
  analyzed = true,
): boolean => {
  const isUserAsk = (rule: Rule) => rule.effect === "ask" && !isReviewAsk(action, rule, reviewAskPatterns)

  if (!analyzed && rules.some((rule) => matches(action, rule.action) && isUserAsk(rule))) return true

  const winners = resources.map((resource) =>
    rules.filter((rule) => matches(action, rule.action) && matches(resource, rule.resource)).at(-1))

  const askedElsewhere = winners.length > 0 && winners.every((rule) => rule?.effect === "allow")

  return askedElsewhere || winners.some((rule) => rule !== undefined && isUserAsk(rule))
}

export const lastShellCatchAll = (rules: readonly Rule[]): number =>
  rules.reduce((last, rule, index) => matches("shell", rule.action) && rule.resource === "*" ? index : last, -1)

export const specificShellRules = (rules: readonly Rule[]): readonly Rule[] =>
  rules.slice(lastShellCatchAll(rules) + 1).filter((rule) => matches("shell", rule.action))

export const shellReviewMode = (rules: readonly Rule[], reviewAskPatterns: readonly string[]): ShellReviewMode => {
  const catchAll = lastShellCatchAll(rules)

  const asks = rules.slice(Math.max(0, catchAll))
    .filter((rule) => rule.effect === "ask" && matches("shell", rule.action))

  if (asks.length === 0) return rules[catchAll]?.effect === "deny" ? "blocked" : "never-asks"

  return asks.some((rule) => isReviewAsk("shell", rule, reviewAskPatterns)) ? "reviewed" : "asks-you"
}
