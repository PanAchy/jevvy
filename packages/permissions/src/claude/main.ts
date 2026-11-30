#!/usr/bin/env node

import * as NodeServices from "@effect/platform-node/NodeServices"
import * as Channel from "effect/Channel"
import * as Effect from "effect/Effect"
import * as Stdio from "effect/Stdio"
import * as Stream from "effect/Stream"
import { acquireClaudeReviewer, createClaudeHookHandler, loadClaudeConfiguration } from "./hook.ts"
import { globalJevvyConfigPath } from "../config.ts"
import { createReviewControl } from "../review-control.ts"
import { loadAskRules } from "./ask-rules.ts"
import { createHistoryObserver } from "../history/observer.ts"
import { claudeHistoryWorkersLayer } from "../history/history-transport.ts"
import { checkClaudeHistorySetup } from "./history-setup.ts"

const handleInvocation = Effect.fn("ClaudeCode.handleInvocation")(function*() {
  const stdio = yield* Stdio.Stdio

  const raw = yield* stdio.stdin.pipe(
    Stream.pipeThroughChannel(Channel.decodeText("utf-8", { ignoreBOM: true })),
    Stream.mkString,
  )

  const control = yield* createReviewControl(globalJevvyConfigPath())

  const handle = createClaudeHookHandler(loadClaudeConfiguration, acquireClaudeReviewer, loadAskRules, control,
    (configuration) => createHistoryObserver({ ...configuration, lifetime: "invocation", report: () => {} }).pipe(Effect.provide(claudeHistoryWorkersLayer)), checkClaudeHistorySetup)

  const output = yield* handle(raw)

  if (output !== undefined) yield* Stream.run(Stream.succeed(JSON.stringify(output)), stdio.stdout())
})

const run = async (): Promise<void> => {
  try {
    await Effect.runPromise(handleInvocation().pipe(Effect.provide(NodeServices.layer)))
  } catch {
  }
}

void run()
