import type { PermissionEvaluation } from "@opencode/plugin/effect/permission"
import * as Effect from "effect/Effect"
import type { PermissionReview, PermissionReviewer } from "../engine.ts"
import type { JevProviderFailure } from "../core.ts"
import type { JevProvider } from "../core.ts"
import { observeReview } from "../history.ts"
import type { HistoryObserver } from "../history.ts"
import { withReviewEnabled } from "../review-control.ts"
import type { ReviewControl } from "../review-control.ts"
import type { ReviewOutcome } from "../review-note.ts"

export interface EvaluationEvent {
  readonly sessionID: PermissionEvaluation["sessionID"]
  readonly agent?: PermissionEvaluation["agent"]
  readonly source?: PermissionEvaluation["source"]
  readonly action: string
  readonly resources: PermissionEvaluation["resources"]
  readonly metadata?: PermissionEvaluation["metadata"]
  effect: PermissionEvaluation["effect"]
  message?: string
}

export interface EvaluateOptions {
  readonly history?: { readonly observer: HistoryObserver; readonly provider: JevProvider }
  readonly control?: Pick<ReviewControl, "read">
  readonly inspect: (event: EvaluationEvent) => Effect.Effect<{
    readonly command: string
    readonly explicitAsk: boolean
  } | undefined>
  readonly note?: (event: EvaluationEvent, outcome: ReviewOutcome) => Effect.Effect<void>
  readonly report?: (entry: {
    readonly effect: "allow" | "ask"
    readonly reason: "judged" | "unavailable" | "empty"
    readonly resources: number
    readonly failure?: JevProviderFailure
  }) => void
}

export const createEvaluate = (
  reviewer: PermissionReviewer | undefined,
  options: EvaluateOptions,
): ((event: EvaluationEvent) => Effect.Effect<void>) =>
  Effect.fn("OpenCode.evaluatePermission")(function*(event) {
    if (event.effect !== "ask" || event.action !== "shell" || reviewer === undefined) return

    const reviewCommand = Effect.gen(function*() {
      const inspection = yield* options.inspect(event)

      if (inspection === undefined) {
        options.report?.({ effect: "ask", reason: "unavailable", resources: event.resources.length })

        if (options.note !== undefined) yield* options.note(event, "unidentified")

        return undefined
      }

      const review = yield* observeReview<PermissionReview | "explicit-ask">(inspection.command, inspection.explicitAsk
        ? Effect.succeed("explicit-ask" as const)
        : reviewer.review({ action: event.action, resources: [inspection.command] }), options.history)

      if (review !== "explicit-ask" && review.effect === "allow") event.effect = "allow"

      if (options.note !== undefined) yield* options.note(event, review)

      return review === "explicit-ask" ? undefined : review
    })

    const review = yield* options.control === undefined
      ? reviewCommand
      : withReviewEnabled(options.control, "opencode", reviewCommand)

    if (review === undefined) return
    const reason = review.effect === "ask" ? review.reason : "judged"

    if (review.effect === "ask" && review.failure !== undefined) {
      options.report?.({ effect: review.effect, reason, resources: 1, failure: review.failure })
    } else {
      options.report?.({ effect: review.effect, reason, resources: 1 })
    }
  })
