import { Rpc } from "@opencode/plugin/rpc"
import { Schema } from "effect"
import { ReviewSnapshot, ReviewStatus } from "../review-state.ts"

export const JevvyControl = Rpc.define({
  id: "jevvy.permissions.control",
  methods: {
    get: { input: Schema.toStandardSchemaV1(Schema.Void), output: Schema.toStandardSchemaV1(ReviewStatus) },
    toggle: { input: Schema.toStandardSchemaV1(Schema.Void), output: Schema.toStandardSchemaV1(ReviewStatus) },
  },
  events: { changed: { schema: Schema.toStandardSchemaV1(ReviewSnapshot) } },
})
