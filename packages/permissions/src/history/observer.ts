import { randomUUID } from "node:crypto"
import * as Effect from "effect/Effect"
import * as Fiber from "effect/Fiber"
import * as Queue from "effect/Queue"
import type * as Scope from "effect/Scope"
import { HISTORY_BATCH_BYTES, HISTORY_BATCH_ROWS, HISTORY_QUEUE_BYTES, HISTORY_QUEUE_ROWS, eventBytes, projectHistory } from "../history.ts"
import type { HistoryEvent, HistoryObservation, HistoryObserver, HistoryProblem } from "../history.ts"
import { writeHistory } from "./history-store.ts"
import { openHistoryWriter } from "./history-writer.ts"
import type { HistoryWriter } from "./history-writer.ts"

const problemAdvice: Record<HistoryProblem, string> = {
  "unsupported-platform": "It needs private files, which cannot be verified on Windows.",
  "unsafe-path": "Check ownership and permissions on the private global metrics directory and its files.",
  "unsupported-schema": "Check that the metrics directory and database use the supported history format.",
  busy: "Another process keeps the history database locked.",
  storage: "Check free space and access to the private global metrics directory.",
  worker: "The history worker stopped or did not answer.",
}

const lossAdvice = {
  overflow: "The queue of unsaved reviews filled.",
  oversized: "Some reviews did not fit the history record limits.",
  undrained: "Some reviews were not saved before the plugin stopped.",
}

type HistoryLoss = keyof typeof lossAdvice

const historyProblemMessage = (problem: HistoryProblem | undefined, losses: ReadonlySet<HistoryLoss>): string | undefined => {
  if (problem === undefined && losses.size === 0) return undefined

  return [
    ...(problem === undefined ? [] : [`Jevvy Permissions could not save its history (${problem}). ${problemAdvice[problem]} It tries again every 30 seconds and keeps recent reviews until then.`]),
    ...(losses.size === 0 ? [] : [`Jevvy Permissions history is incomplete (${[...losses].join(", ")}). ${[...losses].map((loss) => lossAdvice[loss]).join(" ")}`]),
    "Set metrics.enabled to false to disable history. Permission reviews are unchanged.",
  ].join(" ")
}

const project = (input: HistoryObservation): HistoryEvent | undefined => {
  try {
    return projectHistory(input, randomUUID())
  } catch {
    return undefined
  }
}

const HOOK_LIMIT_MS = 10_000

const EXIT_RESERVE_MS = 1000

export const immediateWaitMs = (elapsedMs: number): number =>
  Math.round(Math.min(5000, Math.max(0, HOOK_LIMIT_MS - EXIT_RESERVE_MS - elapsedMs)))

export const createImmediateHistory = (configPath: string): HistoryObserver => ({
  observe: Effect.fn("ReviewHistory.observeImmediately")(function*(input) {
    const event = project(input)

    if (event !== undefined) yield* Effect.ignore(writeHistory(configPath, [event], immediateWaitMs(process.uptime() * 1000)))
  }),
})

export const createHistoryObserver = Effect.fn("ReviewHistory.createObserver")(function*(options: {
  readonly enabled: boolean
  readonly configPath: string
  readonly report: (problem: string | undefined) => void
  readonly openWriter?: (configPath: string) => Effect.Effect<HistoryWriter, never, Scope.Scope>
}) {
  if (!options.enabled) return undefined

  if (process.platform === "win32") {
    options.report("Jevvy Permissions history is unavailable on Windows because user-only ACLs cannot be verified. Set metrics.enabled to false to dismiss this diagnostic. Permission reviews are unchanged.")

    return undefined
  }

  const write = yield* (options.openWriter ?? openHistoryWriter)(options.configPath)
  const added = yield* Queue.sliding<void>(1)
  const pending: { readonly event: HistoryEvent; readonly bytes: number }[] = []
  const losses = new Set<HistoryLoss>()
  let pendingBytes = 0
  let problem: HistoryProblem | undefined
  let closed = false

  const report = () => options.report(historyProblemMessage(problem, losses))

  const lose = (loss: HistoryLoss) => {
    if (losses.has(loss)) return
    losses.add(loss)
    report()
  }

  const nextBatch = () => {
    let bytes = 0
    const end = pending.findIndex((entry, index) => index === HISTORY_BATCH_ROWS || (bytes += entry.bytes) > HISTORY_BATCH_BYTES)

    return end === -1 ? pending.slice() : pending.slice(0, end)
  }

  const storeBatch = Effect.fn("ReviewHistory.storeBatch")(function*() {
    const batch = nextBatch()

    if (batch.length === 0) return

    yield* write(batch.map(({ event }) => event)).pipe(Effect.tapError(({ kind }) => Effect.sync(() => {
      problem = kind
      report()
    })))

    pending.splice(0, batch.length)
    pendingBytes -= batch.reduce((bytes, entry) => bytes + entry.bytes, 0)

    if (problem === undefined) return
    problem = undefined
    report()
  })

  const whilePending = Effect.repeat({ while: () => pending.length > 0 })

  const running = yield* Queue.take(added).pipe(
    Effect.andThen(storeBatch().pipe(Effect.catch(() => Effect.sleep("30 seconds")), whilePending)),
    Effect.forever,
    Effect.forkScoped,
  )

  yield* Effect.addFinalizer(() => Effect.gen(function*() {
    closed = true
    yield* Fiber.interrupt(running)

    if (pending.length === 0) return
    yield* storeBatch().pipe(whilePending, Effect.timeout("1 second"), Effect.ignore)

    if (pending.length > 0) lose("undrained")
  }))

  return {
    observe: (input) => Effect.sync(() => {
      if (closed) return
      const event = project(input)

      if (event === undefined) return lose("oversized")
      const bytes = eventBytes(event)

      if (pending.length >= HISTORY_QUEUE_ROWS || pendingBytes + bytes > HISTORY_QUEUE_BYTES) return lose("overflow")
      pending.push({ event, bytes })
      pendingBytes += bytes
      Queue.offerUnsafe(added, undefined)
    }),
  } satisfies HistoryObserver
})
