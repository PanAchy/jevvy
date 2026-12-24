import { Effect, Option, Schema } from "effect"
import type { PermissionReview, PermissionReviewer } from "../engine.ts"

const BashInput = Schema.Struct({
  command: Schema.NonEmptyString,
  description: Schema.optionalKey(Schema.String),
  timeout: Schema.optionalKey(Schema.Finite),
  run_in_background: Schema.optionalKey(Schema.Boolean),
  dangerouslyDisableSandbox: Schema.optionalKey(Schema.Boolean),
})

// Only the fields Jevvy uses. Requiring others would turn it off silently when Claude Code changes one.
const ClaudePermissionRequest = Schema.Struct({
  cwd: Schema.String,
  hook_event_name: Schema.Literals(["PermissionRequest"]),
  tool_name: Schema.Literals(["Bash"]),
  tool_input: BashInput,
  jevvy_reviewed: Schema.optionalKey(Schema.Boolean),
})

const ClaudeSessionStart = Schema.Struct({
  hook_event_name: Schema.Literals(["SessionStart"]),
})

const ClaudeHookEventJson = Schema.fromJsonString(Schema.Union([
  ClaudePermissionRequest,
  ClaudeSessionStart,
]))

interface ClaudePermissionRequest extends Schema.Schema.Type<typeof ClaudePermissionRequest> {}

export type ClaudeHookEvent = typeof ClaudeHookEventJson.Type

export const permissionAllowOutput = {
  hookSpecificOutput: {
    hookEventName: "PermissionRequest",
    decision: {
      behavior: "allow",
    },
  },
} as const

export type PermissionAllowOutput = typeof permissionAllowOutput

export const setupUnavailableOutput = (message: string) => ({ systemMessage: message }) as const

export const sessionStartOutput = (message: string | undefined) =>
  message === undefined ? undefined : setupUnavailableOutput(message)

export const permissionReviewOutput = (review: PermissionReview | undefined, note: string | undefined) => {
  if (review?.effect !== "allow") return note === undefined ? undefined : { systemMessage: note }

  return note === undefined ? permissionAllowOutput : { ...permissionAllowOutput, systemMessage: note }
}

export type ClaudeHookOutput = NonNullable<ReturnType<typeof permissionReviewOutput> | ReturnType<typeof sessionStartOutput>>

export const decodeClaudeHookEvent = (raw: string): ClaudeHookEvent | undefined =>
  Schema.decodeOption(ClaudeHookEventJson)(raw).pipe(
    Option.filter((event) =>
      event.hook_event_name !== "PermissionRequest" || (event.tool_input.command.trim().length > 0 &&
        // The reviewer sees only the command, so it cannot judge a request to leave the sandbox.
        event.tool_input.dangerouslyDisableSandbox !== true)),
    Option.getOrUndefined,
  )

export const createClaudeEvaluate = (
  reviewer: PermissionReviewer,
): ((request: ClaudePermissionRequest) => Effect.Effect<PermissionAllowOutput | undefined>) =>
  Effect.fn("ClaudeCode.evaluatePermissionRequest")(function*(request) {
    const review = yield* reviewer.review({
      action: "shell",
      resources: [request.tool_input.command],
    })

    return review.effect === "allow" ? permissionAllowOutput : undefined
  })
