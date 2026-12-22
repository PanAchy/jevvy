import { describe, expect, it, vi } from "@effect/vitest"
import { Session } from "@opencode/schema/session"
import type { SessionRequestMessage } from "@opencode/plugin/effect/session"
import { Message } from "@opencode/ai/effect"
import { Effect } from "effect"
import { createClaudeHookHandler } from "../src/claude/hook.ts"
import { permissionAllowOutput } from "../src/claude/evaluate.ts"
import type { PermissionReview } from "../src/engine.ts"
import { createEvaluate } from "../src/opencode/evaluate.ts"
import type { EvaluationEvent } from "../src/opencode/evaluate.ts"
import { createTranscriptNote, hideTranscriptNotes } from "../src/opencode/transcript-note.ts"
import { defaultApprovalQuestions } from "../src/questions.ts"
import { reviewNote } from "../src/review-note.ts"

const command = "echo private-command"

const judged = (scores: Readonly<Record<string, number>>): PermissionReview => ({
  effect: "ask",
  reason: "judged",
  judgments: [{
    resource: command,
    effect: "ask",
    model: "fake",
    answers: Object.fromEntries(Object.entries(scores).map(([name, noul]) => [name, { type: "noul" as const, noul }])),
  }],
})

const allow: PermissionReview = { effect: "allow", judgments: [] }

const failure: PermissionReview = {
  effect: "ask",
  reason: "unavailable",
  judgments: [],
  failure: { provider: "zen", kind: "rate-limited", message: "arbitrary provider text" },
}

const outcomes = [
  [allow, "Jevvy: approved (all checks passed)"],
  [judged({ harmful: 0.62, sensitive: 0.5, untrusted: 0.1, obscured: 0.7 }), "Jevvy: abstained (harmful 0.62, limit 0.35; obscured 0.7, limit 0.5)"],
  [judged({ harmful: 0.351 }), "Jevvy: abstained (harmful 0.351, limit 0.35)"],
  [failure, "Jevvy: abstained (review unavailable: rate-limited)"],
  [{ ...failure, failure: { provider: "custom", kind: "unavailable", message: "arbitrary provider text" } }, "Jevvy: abstained (review unavailable)"],
  [{ effect: "ask", reason: "unavailable", judgments: [] }, "Jevvy: abstained (review unavailable)"],
] as const satisfies readonly (readonly [PermissionReview, string])[]

const claudeEvent = JSON.stringify({
  session_id: "ses_test", prompt_id: "prompt_test", transcript_path: "/tmp/transcript.jsonl", cwd: "/workspace",
  permission_mode: "default", hook_event_name: "PermissionRequest", tool_name: "Bash", tool_input: { command },
})

const claudeHandler = (review: PermissionReview, asks: readonly string[] | undefined, enabled = true) => createClaudeHookHandler(
  () => Effect.succeed({
    kind: "configured", configuration: {}, reviewAskPatterns: [], noteQuestions: defaultApprovalQuestions,
  }),
  () => Effect.succeed({ kind: "ready", reviewer: { review: () => Effect.succeed(review) } }),
  () => Effect.succeed(asks),
  { read: () => Effect.succeed({ enabled }) },
)

const openCodeEvent = (): EvaluationEvent => ({
  sessionID: Session.ID.make("ses_test"), action: "shell", resources: [command], effect: "ask",
})

describe("review notes", () => {
  it.each(outcomes)("describes %j without the command or provider text", (outcome, expected) => {
    expect(reviewNote(outcome, defaultApprovalQuestions)).toBe(expected)
  })

  it.effect.each(outcomes)("adds a Claude Code message without changing the decision for %j", ([outcome, systemMessage]) => Effect.gen(function*() {
    const output = yield* claudeHandler(outcome, [])(claudeEvent)

    expect(output).toEqual(outcome.effect === "allow" ? { ...permissionAllowOutput, systemMessage } : { systemMessage })
  }))

  it.effect("explains why Claude Code requests were skipped", () => Effect.gen(function*() {
    expect(yield* claudeHandler(allow, ["Bash(echo *)"])(claudeEvent)).toEqual({ systemMessage: reviewNote("explicit-ask", defaultApprovalQuestions) })
    expect(yield* claudeHandler(allow, ["Bash(git *)"])(claudeEvent.replace(command, "echo $(pwd)"))).toEqual({ systemMessage: reviewNote("unidentified", defaultApprovalQuestions) })
  }))

  it.effect("does not review a request the native module already reviewed", () => Effect.gen(function*() {
    const reviewed = JSON.stringify({ ...JSON.parse(claudeEvent), jevvy_reviewed: true })

    expect(yield* claudeHandler(allow, [])(reviewed)).toBeUndefined()
  }))

  it.effect("stays silent while Claude Code auto-review is off or its settings are unreadable", () => Effect.gen(function*() {
    expect(yield* claudeHandler(allow, undefined)(claudeEvent)).toBeUndefined()
    expect(yield* claudeHandler(allow, [], false)(claudeEvent)).toBeUndefined()
  }))

  it.effect.each([allow, failure])("adds one OpenCode note for %j without waking the model", (review) => Effect.gen(function*() {
    const synthetic = vi.fn(() => Effect.die("storage failed"))
    const event = openCodeEvent()

    yield* createEvaluate({ review: () => Effect.succeed(review) }, {
      inspect: () => Effect.succeed({ command, explicitAsk: false }),
      note: createTranscriptNote({ synthetic }, defaultApprovalQuestions),
    })(event)

    const text = reviewNote(review, defaultApprovalQuestions)
    expect(event.effect).toBe(review.effect)
    expect(synthetic).toHaveBeenCalledExactlyOnceWith({
      sessionID: event.sessionID, text, description: text, metadata: { source: "jevvy.permissions.note" }, resume: false,
    })
  }))

  it.effect.each([
    { inspection: { command, explicitAsk: true }, outcome: "explicit-ask" },
    { inspection: undefined, outcome: "unidentified" },
  ] as const)("explains a skipped OpenCode request as $outcome", ({ inspection, outcome }) => Effect.gen(function*() {
    const note = vi.fn(() => Effect.void)
    const event = openCodeEvent()

    yield* createEvaluate({ review: () => Effect.succeed(allow) }, { inspect: () => Effect.succeed(inspection), note })(event)

    expect(event.effect).toBe("ask")
    expect(note).toHaveBeenCalledExactlyOnceWith(event, outcome)
  }))

  it.effect("removes only Jevvy notes from OpenCode model requests", () => Effect.gen(function*() {
    const user: SessionRequestMessage = Message.make({ role: "user", content: "hello" })
    const other: SessionRequestMessage = Object.assign(Message.make({ role: "user", content: "hello" }), { metadata: { source: "shell" } })
    const note: SessionRequestMessage = Object.assign(Message.make({ role: "user", content: "hello" }), { metadata: { source: "jevvy.permissions.note" } })
    const request = { messages: [user, note, other] }

    yield* hideTranscriptNotes(request)

    expect(request.messages).toEqual([user, other])
  }))
})
