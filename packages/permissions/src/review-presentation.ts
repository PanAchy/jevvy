import { Context, Effect, Fiber, Layer, Schedule, Schema, Semaphore } from "effect"
import { createReviewIndicator } from "./review-indicator.ts"
import type { ReviewIndicatorState } from "./review-indicator.ts"
import { inactiveReason } from "./review-state.ts"
import type { ReviewStatus } from "./review-state.ts"

export class ReviewPresentationError extends Schema.TaggedError<ReviewPresentationError, { readonly brand: unique symbol }>()("ReviewPresentationError", {
  message: Schema.String,
}) {}

const ANSWER_TIMEOUT = "10 seconds"

export interface ReviewPresentationHost {
  readonly read: Effect.Effect<ReviewStatus, ReviewPresentationError>
  readonly toggle: Effect.Effect<ReviewStatus, ReviewPresentationError>
  readonly render: (state: ReviewIndicatorState) => void
  readonly report: (message: string) => void
}

export class ReviewPresentation extends Context.Service<ReviewPresentation, {
  readonly refresh: Effect.Effect<void>
  /** The resulting status, or undefined after disposal. */
  readonly toggle: Effect.Effect<ReviewStatus | undefined>
}>()("@jevvy/permissions/review-presentation/ReviewPresentation") {
  static readonly layer = (host: ReviewPresentationHost) => Layer.effect(ReviewPresentation, Effect.gen(function*() {
    const mutex = yield* Semaphore.make(1)
    const refreshing = yield* Semaphore.make(1)
    const indicator = yield* createReviewIndicator(host.render)
    let disposed = false
    let reportedProblem: string | undefined
    let shown: boolean | undefined

    const report = (problem: string | undefined) => {
      if (disposed || problem === reportedProblem) return
      reportedProblem = problem

      if (problem !== undefined) host.report(problem)
    }

    // Runs on its own, so neither disposal nor the time limit can stop a change halfway.
    const persistedToggle = Effect.forkDetach(host.toggle).pipe(Effect.flatMap(Fiber.join))

    const operate = Effect.fn("ReviewPresentation.operate")(function*(operation: "read" | "explain" | "toggle") {
      if (disposed) return undefined

      const state = yield* (operation === "toggle" ? persistedToggle : host.read).pipe(
        // One lost answer would otherwise keep an outdated state on screen for good.
        Effect.timeoutOrElse({ duration: ANSWER_TIMEOUT, orElse: () => new ReviewPresentationError({ message: "Jevvy did not answer in time." }) }),
        Effect.match({
          onSuccess: (status) => status,
          onFailure: (error): ReviewStatus => ({ problem: error.message }),
        }),
      )

      if (disposed) return undefined
      const inactive = inactiveReason(state)
      shown = inactive === undefined ? state.enabled : undefined
      yield* indicator.update(shown)

      // Asking always gets an answer, even one that was shown before.
      if (operation !== "read") {
        const answer = inactive ?? state.warning

        if (answer !== undefined) {
          reportedProblem = undefined
          report(answer)
        }
      } else report(state.problem ?? state.warning)

      return state
    }, mutex.withPermits(1))

    const refresh = Effect.fn("ReviewPresentation.refresh")(function*() {
      if (disposed) return
      yield* operate("read")
    }, refreshing.withPermitsIfAvailable(1), Effect.asVoid)

    yield* refresh().pipe(Effect.repeat(Schedule.spaced("2 seconds")), Effect.forkScoped)
    yield* Effect.addFinalizer(() => Effect.sync(() => {
      disposed = true
    }))

    return ReviewPresentation.of({ refresh: refresh(), // Pressing a neutral indicator asks why, so it must not turn off a review that works by now.
      toggle: Effect.suspend(() => operate(shown === undefined ? "explain" : "toggle")) })
  }))
}
