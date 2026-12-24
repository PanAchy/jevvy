import { Schema } from "effect"

export const ReviewSnapshot = Schema.Struct({ enabled: Schema.Boolean })

export interface ReviewSnapshot extends Schema.Schema.Type<typeof ReviewSnapshot> {}

export const ReviewStatus = Schema.Struct({
  enabled: Schema.optionalKey(Schema.Boolean),
  problem: Schema.optionalKey(Schema.String),
  idle: Schema.optionalKey(Schema.String),
  warning: Schema.optionalKey(Schema.String),
})

export interface ReviewStatus extends Schema.Schema.Type<typeof ReviewStatus> {}

export const inactiveReason = (status: ReviewStatus): string | undefined => status.problem ?? status.idle
