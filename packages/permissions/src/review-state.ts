import { Schema } from "effect"

export const ReviewSnapshot = Schema.Struct({ enabled: Schema.Boolean })

export interface ReviewSnapshot extends Schema.Schema.Type<typeof ReviewSnapshot> {}

/** What an indicator shows. Jevvy reviews commands only when it is enabled and has no problem or idle reason. */
export const ReviewStatus = Schema.Struct({
  enabled: Schema.optionalKey(Schema.Boolean),
  /** Why Jevvy cannot review. */
  problem: Schema.optionalKey(Schema.String),
  /** Why nothing reaches Jevvy. This can be what the user wants, so it is shown only when they ask. */
  idle: Schema.optionalKey(Schema.String),
  /** Something to fix that does not stop reviews. */
  warning: Schema.optionalKey(Schema.String),
})

export interface ReviewStatus extends Schema.Schema.Type<typeof ReviewStatus> {}

export const inactiveReason = (status: ReviewStatus): string | undefined => status.problem ?? status.idle
