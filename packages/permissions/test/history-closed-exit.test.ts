import { expect, it } from "@effect/vitest"
import { Worker } from "node:worker_threads"
import * as Effect from "effect/Effect"
import { createHistoryObserver } from "../src/history/observer.ts"
import { makeHistoryWorkersLayer } from "../src/history/history-transport.ts"

const source = `
const { parentPort } = require('node:worker_threads')
parentPort.postMessage([0])
parentPort.on('message', (frame) => {
  const command = frame[1]
  if (command._tag === 'Close') {
    parentPort.postMessage([1, { _tag: 'Closed', sequence: command.sequence }])
    parentPort.close()
  }
})
`

it.live("a valid Closed followed by a normal worker exit is not a worker diagnostic", () => Effect.gen(function*() {
  const reports: Array<string | undefined> = []

  yield* Effect.scoped(Effect.gen(function*() {
    yield* createHistoryObserver({
      enabled: true,
      lifetime: "invocation",
      configPath: "unused",
      report: (message) => { reports.push(message) },
    })
    yield* Effect.sleep("100 millis")
  })).pipe(Effect.provide(makeHistoryWorkersLayer(() => new Worker(source, { eval: true }))))

  expect(reports).toEqual([])
}))
