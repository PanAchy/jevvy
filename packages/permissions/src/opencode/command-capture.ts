import type { ShellCreateBefore } from "@opencode/plugin/effect/shell"
import * as Context from "effect/Context"
import * as Effect from "effect/Effect"
import * as Option from "effect/Option"
import * as Schema from "effect/Schema"

const decodeShellCommand = Schema.decodeUnknownOption(Schema.Struct({ command: Schema.NonEmptyString }))

interface ToolCall {
  readonly sessionID: string
  readonly messageID: string
  readonly id: string
}

interface PermissionRequest {
  readonly sessionID: string
  readonly source?: {
    readonly type: string
    readonly messageID: string
    readonly id: string
  }
}

type CaptureState =
  | { readonly kind: "waiting" }
  | { readonly kind: "captured"; readonly invocation: ShellCreateBefore }
  | { readonly kind: "unavailable" }

interface Capture {
  readonly call: ToolCall
  state: CaptureState
}

class ShellCallCapture extends Context.Service<ShellCallCapture, Capture>()("@jevvy/permissions/opencode/command-capture/ShellCallCapture") {}

export const withShellCall = Effect.fn("OpenCode.withShellCall")(function*<A, E, R>(
  call: ToolCall,
  execute: Effect.Effect<A, E, R>,
) {
  const capture: Capture = { call, state: { kind: "waiting" } }

  return yield* execute.pipe(
    Effect.provideService(ShellCallCapture, capture),
    Effect.ensuring(Effect.sync(() => {
      capture.state = { kind: "unavailable" }
    })),
  )
})

export const captureShellInvocation = Effect.fn("OpenCode.captureShellInvocation")(function*(invocation: ShellCreateBefore) {
  const capture = Option.getOrUndefined(yield* Effect.serviceOption(ShellCallCapture))

  if (capture === undefined) return

  capture.state = capture.state.kind === "waiting"
    ? { kind: "captured", invocation }
    : { kind: "unavailable" }
})

export const commandFor = Effect.fn("OpenCode.commandForPermission")(function*(request: PermissionRequest) {
  if (request.source?.type !== "tool") return undefined

  const capture = Option.getOrUndefined(yield* Effect.serviceOption(ShellCallCapture))

  if (capture?.state.kind !== "captured") return undefined

  const { call, state } = capture

  if (call.sessionID !== request.sessionID || call.messageID !== request.source.messageID || call.id !== request.source.id)
    return undefined

  const command = Option.getOrUndefined(decodeShellCommand(state.invocation))?.command

  return command?.trim().length ? command : undefined
})
