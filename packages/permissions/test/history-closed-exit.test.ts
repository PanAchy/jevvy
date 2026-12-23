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
    if (scenario === 'malformed-after-close') parentPort.postMessage([1, { _tag: 'Stored', sequence: 'invalid' }])
    if (scenario === 'bad-frame-after-close') parentPort.postMessage(['invalid'])
    if (scenario === 'throw-after-close') setTimeout(() => { throw new Error('fixture after Closed') }, 10)
    if (scenario === 'throw-after-close-slow') {
      const { pbkdf2 } = require('node:crypto')
      pbkdf2('fixture', 'fixture', 1100000, 32, 'sha256', () => {})
      throw new Error('fixture after Closed')
    }
    if (scenario === 'normal' || scenario === 'malformed-after-close' || scenario === 'bad-frame-after-close') parentPort.close()
    if (scenario === 'nonzero' || scenario === 'duplicate') process.exit(23)
  }
})
`

// After a bad message, the worker exits by itself (0) while Jevvy terminates it (1), and either can finish first.
const scenarios: ReadonlyArray<{ name: string; scenario: string; exitCodes: readonly number[]; kinds: readonly string[] }> = [
  { name: "normal close and port exit", scenario: "normal", exitCodes: [0], kinds: [] },
  { name: "nonzero exit after close", scenario: "nonzero", exitCodes: [23], kinds: ["worker"] },
  { name: "exit without acknowledgement", scenario: "noack", exitCodes: [23], kinds: ["worker"] },
  { name: "unsolicited close acknowledgement", scenario: "spurious", exitCodes: [23], kinds: ["worker"] },
  { name: "duplicate acknowledgement after close", scenario: "duplicate", exitCodes: [23], kinds: ["worker"] },
  { name: "thrown error after close", scenario: "throw-after-close", exitCodes: [1], kinds: ["worker"] },
  { name: "thrown error after close with slow cleanup", scenario: "throw-after-close-slow", exitCodes: [1], kinds: ["worker"] },
  { name: "malformed reply after close", scenario: "malformed-after-close", exitCodes: [0, 1], kinds: ["worker"] },
  { name: "invalid frame after close", scenario: "bad-frame-after-close", exitCodes: [0, 1], kinds: ["worker"] },
  { name: "owner termination after close", scenario: "owner-termination", exitCodes: [1], kinds: [] },
]

it.live.each(scenarios)("$name", ({ scenario, exitCodes, kinds }) => Effect.gen(function*() {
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

  const observed = yield* Effect.forEach(exits, (exit) => Effect.promise(() => exit), { concurrency: "unbounded" })
  const reported = reports.map((message) => message?.match(/\(([^)]+)\)/)?.[1])

  expect(observed).toHaveLength(1)
  expect(exitCodes).toContain(observed[0])
  expect(reported).toEqual(kinds)
}))
