import { parentPort, workerData } from "node:worker_threads"
import * as Effect from "effect/Effect"
import * as Schema from "effect/Schema"
import { writeHistory } from "./history-store.ts"
import { HistoryRequest, HistoryWorkerData } from "./history-writer.ts"
import type { HistoryReply } from "./history-writer.ts"

const WAIT_MS = 5000

// Node warns that its SQLite is experimental, which would appear in the terminal of the host.
process.removeAllListeners("warning")

const answer = Effect.fn("ReviewHistory.answer")(function*(message: unknown) {
  const { configPath } = yield* Schema.decodeUnknownEffect(HistoryWorkerData)(workerData)
  const { id, events } = yield* Schema.decodeUnknownEffect(HistoryRequest)(message)

  const problem = yield* writeHistory(configPath, events, WAIT_MS).pipe(
    Effect.match({ onFailure: ({ kind }) => kind, onSuccess: () => null }),
  )

  return { id, problem } satisfies HistoryReply
})

parentPort?.on("message", (message: unknown) => {
  // A rejection ends the worker, which its owner reports as a failure.
  void Effect.runPromise(answer(message)).then((reply) => parentPort?.postMessage(reply))
})
