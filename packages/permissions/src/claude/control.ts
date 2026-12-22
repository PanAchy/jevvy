import * as NodeFileSystem from "@effect/platform-node/NodeFileSystem"
import * as NodePath from "@effect/platform-node/NodePath"
import * as NodeStdio from "@effect/platform-node/NodeStdio"
import * as Effect from "effect/Effect"
import * as Exit from "effect/Exit"
import * as Stdio from "effect/Stdio"
import * as Stream from "effect/Stream"
import { globalJevvyConfigPath } from "../config.ts"
import { createReviewControl } from "../review-control.ts"

const run = Effect.fn("ClaudeCode.runControl")(function*() {
  const stdio = yield* Stdio.Stdio
  const [operation] = yield* stdio.args

  const result = yield* Effect.gen(function*() {
    const control = yield* createReviewControl(globalJevvyConfigPath())

    const state = yield* operation === "toggle" ? control.change("claude") : control.read("claude")
    const transcriptNotes = yield* control.readTranscriptNotes()

    return { enabled: state.enabled, transcriptNotes }
  }).pipe(Effect.exit)

  if (Exit.isFailure(result)) {
    const message = "Jevvy could not read or update its global configuration. Check that it is writable and try again."
    yield* Stream.run(Stream.succeed(message), stdio.stderr())

    return 1
  }

  yield* Stream.run(Stream.succeed(JSON.stringify(result.value)), stdio.stdout())

  return 0
})

const code = await Effect.runPromise(run().pipe(Effect.provide([NodeFileSystem.layer, NodePath.layer, NodeStdio.layer])))

if (code !== 0) process.exitCode = code
