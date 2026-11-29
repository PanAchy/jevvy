import { expect, it } from "@effect/vitest"
import { Worker } from "node:worker_threads"
import * as Effect from "effect/Effect"
import { createHistoryObserver } from "../src/history/observer.ts"
import { makeHistoryWorkersLayer } from "../src/history/history-transport.ts"

const source = (scenario: string) => `
const { parentPort } = require('node:worker_threads')
const scenario = ${JSON.stringify(scenario)}
parentPort.postMessage([0])
if (scenario === 'spurious') {
  parentPort.postMessage([1, { _tag: 'Closed', sequence: 1 }])
  process.exit(23)
}
parentPort.on('message', (frame) => {
  const command = frame[1]
  if (scenario === 'noack') {
    process.exit(23)
  }
  if (command._tag === 'Close') {
    parentPort.postMessage([1, { _tag: 'Closed', sequence: command.sequence }])
    if (scenario === 'duplicate') parentPort.postMessage([1, { _tag: 'Stored', sequence: 1 }])
    if (scenario === 'normal') parentPort.close()
    else process.exit(23)
  }
})
`

const scenarios = [
  { name: "normal close and port exit", scenario: "normal", exitCode: 0, kinds: [] },
  { name: "nonzero exit after close", scenario: "nonzero", exitCode: 23, kinds: ["worker"] },
  { name: "exit without acknowledgement", scenario: "noack", exitCode: 23, kinds: ["worker"] },
  { name: "unsolicited close acknowledgement", scenario: "spurious", exitCode: 23, kinds: ["worker"] },
  { name: "duplicate acknowledgement after close", scenario: "duplicate", exitCode: 23, kinds: ["worker"] },
] as const

it.live.each(scenarios)("$name", ({ scenario, exitCode, kinds }) => Effect.gen(function*() {
  const reports: Array<string | undefined> = []
  const exits: Array<Promise<number>> = []

  yield* Effect.scoped(Effect.gen(function*() {
    yield* createHistoryObserver({
      enabled: true,
      lifetime: "invocation",
      configPath: "unused",
      report: (message) => { reports.push(message) },
    })
    yield* Effect.sleep("100 millis")
  })).pipe(Effect.provide(makeHistoryWorkersLayer(() => {
    const worker = new Worker(source(scenario), { eval: true })
    exits.push(new Promise((resolve) => worker.on("exit", resolve)))

    return worker
  })))

  const observed = yield* Effect.promise(() => Promise.all(exits))
  const reported = reports.map((message) => message?.match(/\(([^)]+)\)/)?.[1])

  expect(observed).toEqual([exitCode])
  expect(reported).toEqual(kinds)
}))
