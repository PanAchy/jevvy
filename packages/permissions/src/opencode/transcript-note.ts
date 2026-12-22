import type { Plugin } from "@opencode/plugin/effect"
import type { SessionRequestMessage } from "@opencode/plugin/effect/session"
import * as Cause from "effect/Cause"
import * as Effect from "effect/Effect"
import type { ApprovalQuestions } from "../questions.ts"
import { reviewNote } from "../review-note.ts"
import type { ReviewOutcome } from "../review-note.ts"
import type { EvaluationEvent } from "./evaluate.ts"

const NOTE_SOURCE = "jevvy.permissions.note"

export const createTranscriptNote = (
  session: Pick<Plugin.Context["session"], "synthetic">,
  questions: ApprovalQuestions,
) => Effect.fn("OpenCode.addTranscriptNote")(function*(event: Pick<EvaluationEvent, "sessionID">, outcome: ReviewOutcome) {
  const text = reviewNote(outcome, questions)

  yield* session.synthetic({
    sessionID: event.sessionID,
    text,
    description: text,
    metadata: { source: NOTE_SOURCE },
    resume: false,
  })
}, Effect.orDie, Effect.catchCauseIf((cause) => !Cause.hasInterrupts(cause), () => Effect.void), Effect.asVoid)

export const hideTranscriptNotes = (request: { messages: SessionRequestMessage[] }) => Effect.sync(() => {
  request.messages = request.messages.filter((message) => message.metadata?.source !== NOTE_SOURCE)
})
