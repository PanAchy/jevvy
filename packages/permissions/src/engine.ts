import { Cache, Clock, Duration, Effect, Exit, Schema } from "effect"
import {
  isJevProviderError,
  JevProviderFailure as JevProviderFailureSchema,
  NoulAnswer,
  providerFailureOf,
} from "./core.ts"
import type { JevClient, JevProvider, JevProviderFailure, JevResult } from "./core.ts"
import { currentPause, memoryHealthStore, recordAnswer, recordFailure } from "./provider-health.ts"
import type { ProviderHealthStore } from "./provider-health.ts"
import { ApprovalQuestions, defaultApprovalQuestions, toNoulQuestions } from "./questions.ts"

export type PermissionEffect = "allow" | "ask"

export interface ResourceJudgment {
  readonly resource: string
  readonly effect: PermissionEffect
  readonly model: string
  readonly answers: Readonly<Record<string, NoulAnswer>>
}

export type PermissionReview =
  | {
      readonly effect: "allow"
      readonly judgments: readonly ResourceJudgment[]
    }
  | {
      readonly effect: "ask"
      readonly reason: "judged" | "unavailable" | "empty"
      readonly judgments: readonly ResourceJudgment[]
      readonly failure?: JevProviderFailure
    }

export interface PermissionRequest {
  readonly action: string
  readonly resources: readonly string[]
}

export interface PermissionReviewer {
  readonly review: (request: PermissionRequest) => Effect.Effect<PermissionReview>
}

export interface PermissionReviewerOptions {
  readonly questions?: ApprovalQuestions
  readonly timeoutMs?: number
  readonly cacheCapacity?: number
  /** Names the provider when it does not answer in time. */
  readonly provider?: JevProvider
  readonly healthStore?: ProviderHealthStore
}

class JudgmentUnavailable extends Schema.TaggedError<JudgmentUnavailable, { readonly brand: unique symbol }>()("JudgmentUnavailable", {
  message: Schema.String,
  failure: Schema.optional(JevProviderFailureSchema),
}) {}

export class ReviewerConfigurationError extends Schema.TaggedError<ReviewerConfigurationError, { readonly brand: unique symbol }>()(
  "ReviewerConfigurationError",
  { message: Schema.String },
) {}

const validAnswer = Schema.is(NoulAnswer)

export const permissionEffectOf = (
  answers: Readonly<Record<string, NoulAnswer>>,
  questions: ApprovalQuestions,
): PermissionEffect => {
  let effect: PermissionEffect = "allow"

  for (const [key, question] of Object.entries(questions)) {
    const answer = answers[key]

    if (!validAnswer(answer)) throw new JudgmentUnavailable({ message: `missing valid answer for ${key}` })

    if (answer.noul > question.threshold) effect = "ask"
  }

  return effect
}

const judgeResult = (
  resource: string,
  result: JevResult,
  questions: ApprovalQuestions,
): ResourceJudgment => {
  if (result.model.trim().length === 0) throw new JudgmentUnavailable({ message: "missing model identifier" })

  return {
    resource,
    effect: permissionEffectOf(result.answers, questions),
    model: result.model,
    answers: result.answers,
  }
}

const validateQuestions = (questions: ApprovalQuestions): Effect.Effect<void, ReviewerConfigurationError> =>
  Schema.decodeEffect(ApprovalQuestions, { onExcessProperty: "error" })(questions).pipe(
    Effect.asVoid,
    Effect.mapError(() => new ReviewerConfigurationError({ message: "invalid approval questions" })),
  )

const cacheKey = (action: string, resource: string): string => `${action.length}:${action}${resource}`

const unavailable = (error: Error): JudgmentUnavailable => {
  if (Schema.is(JudgmentUnavailable)(error)) return error

  if (isJevProviderError(error)) {
    return new JudgmentUnavailable({ message: error.message, failure: providerFailureOf(error) })
  }

  return new JudgmentUnavailable({ message: String(error) })
}

export const createPermissionReviewer = Effect.fn("PermissionReviewer.create")(function*(
  client: JevClient,
  options: PermissionReviewerOptions = {},
): Effect.fn.Return<PermissionReviewer, ReviewerConfigurationError> {
  const questions = options.questions ?? defaultApprovalQuestions
  const timeoutMs = options.timeoutMs ?? 5_000
  const capacity = options.cacheCapacity ?? 512

  yield* validateQuestions(questions)

  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    return yield* new ReviewerConfigurationError({ message: "timeoutMs must be positive" })
  }

  if (!Number.isInteger(capacity) || capacity <= 0) {
    return yield* new ReviewerConfigurationError({ message: "cacheCapacity must be a positive integer" })
  }

  const health = options.healthStore ?? (yield* memoryHealthStore)
  const noulQuestions = toNoulQuestions(questions)

  const timedOut = () => new JudgmentUnavailable({
    message: `no answer within ${timeoutMs} ms`,
    failure: options.provider === undefined ? undefined : {
      provider: options.provider,
      kind: "unavailable",
      message: `${options.provider} did not answer within ${timeoutMs} ms`,
    },
  })

  const judgeResource = Effect.fn("PermissionReviewer.judgeResource")(function*(key: string) {
    const separator = key.indexOf(":")
    const actionLength = Number(key.slice(0, separator))
    const payload = key.slice(separator + 1)
    const action = payload.slice(0, actionLength)
    const resource = payload.slice(actionLength)
    const startedMs = yield* Clock.currentTimeMillis
    const paused = yield* currentPause(health)

    if (paused !== undefined) return yield* new JudgmentUnavailable({ message: paused.message, failure: paused })

    return yield* client.evaluate({ state: { action, resource }, questions: noulQuestions }).pipe(
      Effect.timeoutOrElse({ duration: timeoutMs, orElse: timedOut }),
      Effect.flatMap((result) => Effect.try({
        try: () => judgeResult(resource, result, questions),
        catch: (cause) => unavailable(cause instanceof Error ? cause : new Error(String(cause))),
      })),
      Effect.mapError(unavailable),
      Effect.tap(() => recordAnswer(health, startedMs)),
      Effect.tapError((error) => error.failure === undefined ? Effect.void : recordFailure(health, error.failure, startedMs)),
    )
  })

  const cache = yield* Cache.makeWith(judgeResource, {
    capacity,
    timeToLive: (exit) => Exit.isSuccess(exit) ? Duration.infinity : Duration.zero,
  })

  return {
    review: Effect.fn("PermissionReviewer.review")(function*(request) {
      if (request.resources.length === 0) return { effect: "ask", reason: "empty", judgments: [] }

      const judgments: ResourceJudgment[] = []

      for (const resource of request.resources) {
        const result = yield* Cache.get(cache, cacheKey(request.action, resource)).pipe(
          Effect.match({
            onFailure: (error) => ({ kind: "failure" as const, error }),
            onSuccess: (judgment) => ({ kind: "success" as const, judgment }),
          }),
        )

        if (result.kind === "failure") {
          if (result.error.failure !== undefined) {
            return {
              effect: "ask",
              reason: "unavailable",
              judgments,
              failure: result.error.failure,
            }
          }

          return {
            effect: "ask",
            reason: "unavailable",
            judgments,
          }
        }

        judgments.push(result.judgment)

        if (result.judgment.effect === "ask") return { effect: "ask", reason: "judged", judgments }
      }

      return { effect: "allow", judgments }
    }),
  }
})
