import type { PermissionReview } from "./engine.ts"
import type { ApprovalQuestions } from "./questions.ts"

export type ReviewOutcome = PermissionReview | "explicit-ask" | "unidentified"

const displayScore = (score: number, threshold: number): string => {
  const rounded = Number(score.toFixed(2))

  return String(rounded > threshold ? rounded : score)
}

const crossedQuestions = (review: PermissionReview, questions: ApprovalQuestions): readonly string[] =>
  review.judgments.flatMap(({ answers }) => Object.entries(questions).flatMap(([name, { threshold }]) => {
    const score = answers[name]?.noul

    return score === undefined || score <= threshold ? [] : [`${name} ${displayScore(score, threshold)}, limit ${threshold}`]
  }))

export const reviewNote = (outcome: ReviewOutcome, questions: ApprovalQuestions): string => {
  if (outcome === "explicit-ask") return "Jevvy: skipped (your ask rule applies)"

  if (outcome === "unidentified") return "Jevvy: skipped (could not match the command to your ask rules)"

  if (outcome.effect === "allow") return "Jevvy: approved (all checks passed)"

  if (outcome.reason !== "judged") {
    const kind = outcome.failure?.kind

    return kind === undefined || kind === "unavailable"
      ? "Jevvy: abstained (review unavailable)"
      : `Jevvy: abstained (review unavailable: ${kind})`
  }

  const crossed = crossedQuestions(outcome, questions)

  return crossed.length === 0 ? "Jevvy: abstained" : `Jevvy: abstained (${crossed.join("; ")})`
}
