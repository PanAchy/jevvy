import type { Plugin } from "@opencode/plugin/effect"
import type { CommandInvocation } from "@opencode/plugin/effect/command"
import { Effect, Schema } from "effect"
import type { ReviewControlError } from "../review-control.ts"
import { inactiveReason } from "../review-state.ts"
import type { ReviewStatus } from "../review-state.ts"

export class ReviewCommandError extends Schema.TaggedError<ReviewCommandError, { readonly brand: unique symbol }>()("ReviewCommandError", {
  message: Schema.String,
}) {}

export const createReviewCommand = (
  toggle: Effect.Effect<{ readonly changed: boolean; readonly status: ReviewStatus }, ReviewControlError>,
  session: Pick<Plugin.Context["session"], "synthetic">,
) => ({
  name: "jevvy",
  description: "Toggle Jevvy auto-review globally",
  execute: Effect.fn("JevvyCommand.execute")(function*(input: CommandInvocation) {
    const { changed, status } = yield* toggle.pipe(Effect.mapError(() => new ReviewCommandError({
      message: "Could not update Jevvy's global configuration. Check that it is writable and try again.",
    })))

    const detail = inactiveReason(status) ?? status.warning
    const outcome = changed ? `Jevvy ${status.enabled === true ? "enabled" : "disabled"}` : undefined
    const description = [outcome, detail].filter((part) => part !== undefined).join(". ")

    yield* session.synthetic({
      sessionID: input.sessionID,
      text: detail === undefined ? `${description}.` : description,
      description,
      resume: false,
    }).pipe(Effect.mapError(() => new ReviewCommandError({
      message: outcome === undefined
        ? description
        : `${outcome}, but OpenCode could not record the confirmation. Do not repeat /jevvy unless you want to toggle again.`,
    })))
  }),
})
