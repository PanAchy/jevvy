import * as NodeFileSystem from "@effect/platform-node/NodeFileSystem"
import * as NodePath from "@effect/platform-node/NodePath"
import * as NodeStdio from "@effect/platform-node/NodeStdio"
import * as Effect from "effect/Effect"
import * as Exit from "effect/Exit"
import * as FileSystem from "effect/FileSystem"
import * as Stdio from "effect/Stdio"
import * as Stream from "effect/Stream"
import { globalJevvyConfigPath } from "../config.ts"
import { createReviewControl } from "../review-control.ts"
import type { ReviewControl } from "../review-control.ts"
import { inactiveReason } from "../review-state.ts"
import type { ReviewStatus } from "../review-state.ts"
import { findClaudeSetupProblem } from "./hook.ts"

/** Session start already warns about setup problems, so they are reported here as idle: shown only on request. */
const readStatus = Effect.fn("ClaudeCode.readStatus")(function*(control: ReviewControl): Effect.fn.Return<ReviewStatus, never, FileSystem.FileSystem> {
  const state = yield* control.read("claude").pipe(Effect.orElseSucceed(() => undefined))

  if (state?.enabled === false) return state
  const idle = yield* findClaudeSetupProblem()

  if (state === undefined) return { idle: idle ?? `Jevvy could not read ${globalJevvyConfigPath()}.` }

  return idle === undefined ? state : { enabled: true, idle }
})

const run = Effect.fn("ClaudeCode.runControl")(function*() {
  const stdio = yield* Stdio.Stdio
  const [operation] = yield* stdio.args

  const result = yield* Effect.gen(function*() {
    const control = yield* createReviewControl(globalJevvyConfigPath())

    let status = yield* readStatus(control)

    // Turning off a review that cannot run would hide the reason, so explain it instead.
    if (operation === "toggle" && inactiveReason(status) === undefined) {
      yield* control.change("claude")
      status = yield* readStatus(control)
    }

    const transcriptNotes = yield* control.readTranscriptNotes().pipe(Effect.orElseSucceed(() => false))

    return { status, transcriptNotes }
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
