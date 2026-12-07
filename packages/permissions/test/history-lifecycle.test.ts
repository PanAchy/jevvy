import { describe, expect, it } from "@effect/vitest"
import * as Deferred from "effect/Deferred"
import * as Effect from "effect/Effect"
import * as Fiber from "effect/Fiber"
import * as Queue from "effect/Queue"
import * as Ref from "effect/Ref"
import * as TestClock from "effect/testing/TestClock"
import type * as Worker from "effect/workers/Worker"
import type { HistoryObservation, HistoryObserver } from "../src/history.ts"
import { HistoryCommand, HistoryReply } from "../src/history/history-protocol.ts"
import { createHistoryObserver } from "../src/history/observer.ts"
import { HistoryWorkers } from "../src/history/history-transport.ts"

const observation = (command = "synthetic"): HistoryObservation => ({
  command,
  result: "explicit-ask",
  provider: "custom",
  tsMs: 0,
  latencyMs: null,
})

type ReplyReceiver = (reply: HistoryReply) => Effect.Effect<void>

interface Attempt {
  readonly ready: Deferred.Deferred<void>
  readonly replies: Queue.Queue<unknown>
  readonly sent: Queue.Queue<HistoryCommand>
  readonly receive: Ref.Ref<unknown>
  readonly disposed: Ref.Ref<boolean>
}

const makeAttempt = Effect.fn("LifecycleTest.makeAttempt")(function*() {
  const ready = yield* Deferred.make<void>()
  const replies = yield* Queue.unbounded<unknown>()
  const sent = yield* Queue.unbounded<HistoryCommand>()
  const receive = yield* Ref.make<unknown>(undefined)
  const disposed = yield* Ref.make(false)

  const worker: Worker.Worker<unknown, HistoryCommand> = {
    send: (command) => Queue.offer(sent, command),
    run: (handler, options) => Ref.set(receive, handler).pipe(
      Effect.andThen(Effect.raceFirst(
        Deferred.await(ready).pipe(Effect.andThen(options?.onSpawn ?? Effect.void), Effect.andThen(Effect.never)),
        Queue.take(replies).pipe(Effect.flatMap(handler), Effect.forever),
      )),
      Effect.ensuring(Ref.set(disposed, true)),
    ),
  }

  return { ready, replies, sent, receive, disposed, worker }
})

describe("history worker lifecycle", () => {
  it.effect("a suspended append send neither blocks observation nor escapes the append watchdog", () => Effect.gen(function*() {
    const opened = yield* Queue.unbounded<Attempt>()
    const sending = yield* Deferred.make<void>()
    const release = yield* Deferred.make<void>()
    const problems: Array<string | undefined> = []

    const service = HistoryWorkers.of({
      open: () => Effect.gen(function*() {
        const attempt = yield* makeAttempt()
        yield* Queue.offer(opened, attempt)

        return {
          ...attempt.worker,
          send: (command) => Queue.offer(attempt.sent, command).pipe(
            Effect.andThen(HistoryCommand.guards.Append(command)
              ? Deferred.succeed(sending, undefined).pipe(Effect.andThen(Deferred.await(release)))
              : Effect.void),
          ),
        }
      }),
    })

    const published = yield* Deferred.make<HistoryObserver | undefined>()
    const stop = yield* Deferred.make<void>()
    const stopped = yield* Deferred.make<void>()

    const life = yield* Effect.scoped(Effect.gen(function*() {
      const observer = yield* createHistoryObserver({
        enabled: true,
        lifetime: "invocation",
        configPath: "unused",
        report: (message) => { problems.push(message) },
      }).pipe(Effect.provideService(HistoryWorkers, service))

      yield* Deferred.succeed(published, observer)
      yield* Deferred.await(stop)
    })).pipe(Effect.ensuring(Deferred.succeed(stopped, undefined)), Effect.forkChild)

    const observer = yield* Deferred.await(published)

    if (observer === undefined) throw new Error("missing observer")

    const attempt = yield* Queue.take(opened)

    yield* observer.observe(observation("first"))
    yield* Deferred.succeed(attempt.ready, undefined)
    yield* Deferred.await(sending)

    const observed = yield* Deferred.make<void>()

    yield* observer.observe(observation("second")).pipe(
      Effect.andThen(Deferred.succeed(observed, undefined)),
      Effect.forkChild,
    )
    yield* TestClock.adjust("1 millis")
    expect(yield* Deferred.isDone(observed)).toBe(true)

    yield* TestClock.adjust("5 seconds")

    for (let index = 0; index < 8; index++) yield* Effect.yieldNow
    expect(problems.some((message) => message?.includes("worker"))).toBe(true)
    expect(yield* Ref.get(attempt.disposed)).toBe(true)

    yield* Deferred.succeed(stop, undefined)
    yield* TestClock.adjust("600 millis")
    expect(yield* Deferred.isDone(stopped)).toBe(true)
    yield* Fiber.join(life)
    yield* Deferred.succeed(release, undefined)
  }))

  it.effect("a suspended close send counts inside the shutdown deadline", () => Effect.gen(function*() {
    const opened = yield* Queue.unbounded<Attempt>()
    const closing = yield* Deferred.make<void>()
    const problems: Array<string | undefined> = []

    const service = HistoryWorkers.of({
      open: () => Effect.gen(function*() {
        const attempt = yield* makeAttempt()
        yield* Queue.offer(opened, attempt)

        return {
          ...attempt.worker,
          send: (command) => Queue.offer(attempt.sent, command).pipe(
            Effect.andThen(HistoryCommand.guards.Close(command)
              ? Deferred.succeed(closing, undefined).pipe(Effect.andThen(Effect.never))
              : Effect.void),
          ),
        }
      }),
    })

    const published = yield* Deferred.make<HistoryObserver | undefined>()
    const stop = yield* Deferred.make<void>()
    const stopped = yield* Deferred.make<void>()

    const life = yield* Effect.scoped(Effect.gen(function*() {
      const observer = yield* createHistoryObserver({
        enabled: true,
        lifetime: "invocation",
        configPath: "unused",
        report: (message) => { problems.push(message) },
      }).pipe(Effect.provideService(HistoryWorkers, service))

      yield* Deferred.succeed(published, observer)
      yield* Deferred.await(stop)
    })).pipe(Effect.ensuring(Deferred.succeed(stopped, undefined)), Effect.forkChild)

    const observer = yield* Deferred.await(published)

    if (observer === undefined) throw new Error("missing observer")

    const attempt = yield* Queue.take(opened)

    yield* observer.observe(observation())
    yield* Deferred.succeed(attempt.ready, undefined)
    const append = yield* Queue.take(attempt.sent)
    yield* Queue.offer(attempt.replies, HistoryReply.cases.Stored.make({ sequence: append.sequence }))
    yield* TestClock.adjust("1 millis")
    yield* Deferred.succeed(stop, undefined)
    yield* Deferred.await(closing)
    yield* TestClock.adjust("499 millis")
    expect(yield* Deferred.isDone(stopped)).toBe(false)
    yield* TestClock.adjust("1 millis")
    yield* TestClock.adjust("1 millis")
    expect(problems.some((message) => message?.includes("worker"))).toBe(true)
    yield* Fiber.join(life)
  }))

  it.effect("attempt disposal interrupts a suspended acquisition before host retry", () => Effect.gen(function*() {
    const opening = yield* Deferred.make<void>()
    let opens = 0
    let alive = 0

    const service = HistoryWorkers.of({
      open: () => Effect.gen(function*() {
        const index = ++opens

        if (index === 1) {
          alive++
          yield* Deferred.succeed(opening, undefined)

          return yield* Effect.never.pipe(Effect.ensuring(Effect.sync(() => { alive-- })))
        }

        alive++
        const attempt = yield* makeAttempt()

        return {
          ...attempt.worker,
          run: (handler, options) => attempt.worker.run(handler, options).pipe(
            Effect.ensuring(Effect.sync(() => { alive-- })),
          ),
        }
      }),
    })

    const published = yield* Deferred.make<HistoryObserver | undefined>()
    const stop = yield* Deferred.make<void>()

    const life = yield* Effect.scoped(Effect.gen(function*() {
      const observer = yield* createHistoryObserver({
        enabled: true,
        lifetime: "host",
        configPath: "unused",
        report: () => undefined,
      }).pipe(Effect.provideService(HistoryWorkers, service))

      yield* Deferred.succeed(published, observer)
      yield* Deferred.await(stop)
    })).pipe(Effect.forkChild)

    const observer = yield* Deferred.await(published)

    if (observer === undefined) throw new Error("missing observer")

    yield* observer.observe(observation())
    yield* Deferred.await(opening)
    yield* TestClock.adjust("5 seconds")

    for (let index = 0; index < 8; index++) yield* Effect.yieldNow
    expect(alive).toBe(0)
    yield* TestClock.adjust("30 seconds")

    for (let index = 0; index < 8; index++) yield* Effect.yieldNow
    expect(opens).toBe(2)
    expect(alive).toBe(1)

    yield* Deferred.succeed(stop, undefined)
    yield* TestClock.adjust("600 millis")
    yield* Fiber.join(life)
  }))

  it.effect("only the current receiver can confirm recovery and settle the append", () => Effect.gen(function*() {
    const opened = yield* Queue.unbounded<Attempt>()
    const problems: Array<string | undefined> = []

    const service = HistoryWorkers.of({
      open: () => Effect.gen(function*() {
        const attempt = yield* makeAttempt()
        yield* Queue.offer(opened, attempt)

        return attempt.worker
      }),
    })

    const published = yield* Deferred.make<HistoryObserver | undefined>()
    const stop = yield* Deferred.make<void>()

    const life = yield* Effect.scoped(Effect.gen(function*() {
      const observer = yield* createHistoryObserver({
        enabled: true,
        lifetime: "host",
        configPath: "unused",
        report: (message) => { problems.push(message) },
      }).pipe(Effect.provideService(HistoryWorkers, service))

      yield* Deferred.succeed(published, observer)
      yield* Deferred.await(stop)
    })).pipe(Effect.forkChild)

    const observer = yield* Deferred.await(published)

    if (observer === undefined) throw new Error("missing observer")

    yield* observer.observe(observation("first"))
    const first = yield* Queue.take(opened)
    yield* Deferred.succeed(first.ready, undefined)
    const firstAppend = yield* Queue.take(first.sent)
    yield* Queue.offer(first.replies, HistoryReply.cases.Failed.make({ kind: "busy" }))
    yield* TestClock.adjust("1 millis")
    yield* TestClock.adjust("30 seconds")

    const second = yield* Queue.take(opened)
    yield* Deferred.succeed(second.ready, undefined)
    yield* observer.observe(observation("second"))
    const secondAppend = yield* Queue.take(second.sent)
    expect(secondAppend.sequence).toBe(1)
    yield* Deferred.succeed(stop, undefined)
    yield* TestClock.adjust("1 millis")

    const retired = yield* Ref.get(first.receive)

    // SAFETY: the fake worker stores only the observer reply handler in this cell.
    yield* (retired as ReplyReceiver)(HistoryReply.cases.Stored.make({ sequence: firstAppend.sequence }))
    yield* TestClock.adjust("1 millis")
    expect(yield* Queue.size(second.sent)).toBe(0)
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain("busy")

    const current = yield* Ref.get(second.receive)

    // SAFETY: the fake worker stores only the observer reply handler in this cell.
    yield* (current as ReplyReceiver)(HistoryReply.cases.Stored.make({ sequence: secondAppend.sequence }))
    yield* TestClock.adjust("1 millis")
    const close = yield* Queue.take(second.sent)
    expect(HistoryCommand.guards.Close(close)).toBe(true)
    expect(close.sequence).toBe(2)
    // SAFETY: the fake worker stores only the observer reply handler in this cell.
    yield* (current as ReplyReceiver)(HistoryReply.cases.Closed.make({ sequence: close.sequence }))
    yield* TestClock.adjust("1 millis")
    yield* TestClock.adjust("600 millis")
    yield* Fiber.join(life)

    expect(problems).toEqual([expect.stringContaining("busy"), undefined])
  }))

  it.effect("observations after terminal settlement are not admitted", () => Effect.gen(function*() {
    const opened = yield* Queue.unbounded<Attempt>()
    const problems: Array<string | undefined> = []

    const service = HistoryWorkers.of({
      open: () => Effect.gen(function*() {
        const attempt = yield* makeAttempt()
        yield* Queue.offer(opened, attempt)

        return attempt.worker
      }),
    })

    const published = yield* Deferred.make<HistoryObserver | undefined>()
    const stop = yield* Deferred.make<void>()

    const life = yield* Effect.scoped(Effect.gen(function*() {
      const observer = yield* createHistoryObserver({
        enabled: true,
        lifetime: "invocation",
        configPath: "unused",
        report: (message) => { problems.push(message) },
      }).pipe(Effect.provideService(HistoryWorkers, service))

      yield* Deferred.succeed(published, observer)
      yield* Deferred.await(stop)
    })).pipe(Effect.forkChild)

    const observer = yield* Deferred.await(published)

    if (observer === undefined) throw new Error("missing observer")

    const attempt = yield* Queue.take(opened)

    for (let index = 0; index < 128; index++) yield* observer.observe(observation(`before-${index}`))
    yield* Queue.offer(attempt.replies, HistoryReply.cases.Failed.make({ kind: "busy" }))
    yield* TestClock.adjust("1 millis")

    for (let index = 0; index < 140; index++) yield* observer.observe(observation(`after-${index}`))
    yield* TestClock.adjust("1 millis")

    expect(problems.some((message) => message?.includes("busy"))).toBe(true)
    expect(problems.some((message) => message?.includes("overflow"))).toBe(false)
    expect(yield* Queue.size(attempt.sent)).toBe(0)

    yield* Deferred.succeed(stop, undefined)
    yield* TestClock.adjust("600 millis")
    yield* Fiber.join(life)
  }))

  it.effect("attempt disposal interrupts every suspended send before host retry", () => Effect.gen(function*() {
    const opened = yield* Queue.unbounded<{
      readonly id: number
      readonly ready: Deferred.Deferred<void>
      readonly receive: Ref.Ref<unknown>
    }>()

    const sent = yield* Queue.unbounded<string>()
    const alive = new Set<string>()
    let opens = 0

    const service = HistoryWorkers.of({
      open: () => Effect.gen(function*() {
        const id = ++opens
        const ready = yield* Deferred.make<void>()
        const receive = yield* Ref.make<unknown>(undefined)
        yield* Queue.offer(opened, { id, ready, receive })

        return {
          send: (command) => Effect.suspend(() => {
            const key = `${id}:${command._tag}(${command.sequence})`
            alive.add(key)

            return Queue.offer(sent, key).pipe(
              Effect.andThen(Effect.never),
              Effect.ensuring(Effect.sync(() => { alive.delete(key) })),
            )
          }),
          run: (handler, options) => Effect.gen(function*() {
            yield* Ref.set(receive, handler)
            yield* Deferred.await(ready)
            yield* options?.onSpawn ?? Effect.void

            return yield* Effect.never
          }),
        }
      }),
    })

    const published = yield* Deferred.make<HistoryObserver | undefined>()
    const stop = yield* Deferred.make<void>()

    const life = yield* Effect.scoped(Effect.gen(function*() {
      const observer = yield* createHistoryObserver({
        enabled: true,
        lifetime: "host",
        configPath: "unused",
        report: () => undefined,
      }).pipe(Effect.provideService(HistoryWorkers, service))

      yield* Deferred.succeed(published, observer)
      yield* Deferred.await(stop)
    })).pipe(Effect.forkChild)

    const observer = yield* Deferred.await(published)

    if (observer === undefined) throw new Error("missing observer")

    yield* observer.observe(observation("first"))
    const first = yield* Queue.take(opened)
    yield* Deferred.succeed(first.ready, undefined)
    expect(yield* Queue.take(sent)).toBe("1:Append(1)")
    yield* observer.observe(observation("second"))
    const firstReceive = yield* Ref.get(first.receive)

    // SAFETY: the fake worker stores only the observer reply handler in this cell.
    yield* (firstReceive as ReplyReceiver)(HistoryReply.cases.Stored.make({ sequence: 1 }))
    expect(yield* Queue.take(sent)).toBe("1:Append(2)")
    expect([...alive].sort()).toEqual(["1:Append(1)", "1:Append(2)"])

    yield* TestClock.adjust("5001 millis")

    for (let index = 0; index < 8; index++) yield* Effect.yieldNow
    expect([...alive]).toEqual([])

    yield* TestClock.adjust("30 seconds")
    const second = yield* Queue.take(opened)
    expect(second.id).toBe(2)

    for (let index = 0; index < 8; index++) yield* Effect.yieldNow
    expect([...alive]).toEqual([])

    yield* Deferred.succeed(stop, undefined)
    yield* TestClock.adjust("600 millis")
    yield* Fiber.join(life)
  }))

  it.effect("a fault received before owner retirement reports before run cleanup", () => Effect.gen(function*() {
    const opened = yield* Queue.unbounded<{
      readonly ready: Deferred.Deferred<void>
      readonly sent: Queue.Queue<HistoryCommand>
      readonly receive: Ref.Ref<unknown>
    }>()

    const faultCallback = yield* Deferred.make<() => void>()
    const finish = yield* Deferred.make<void>()
    const problems: Array<string | undefined> = []

    const service = HistoryWorkers.of({
      open: (_config, _termination, workerFault) => Effect.gen(function*() {
        const ready = yield* Deferred.make<void>()
        const sent = yield* Queue.unbounded<HistoryCommand>()
        const receive = yield* Ref.make<unknown>(undefined)
        yield* Deferred.succeed(faultCallback, workerFault)
        yield* Queue.offer(opened, { ready, sent, receive })

        return {
          send: (command) => Queue.offer(sent, command),
          run: (handler, options) => Effect.gen(function*() {
            yield* Ref.set(receive, handler)
            yield* Deferred.await(ready)
            yield* options?.onSpawn ?? Effect.void
            yield* Deferred.await(finish)

            return yield* Effect.never
          }),
        }
      }),
    })

    const published = yield* Deferred.make<HistoryObserver | undefined>()
    const stop = yield* Deferred.make<void>()

    const life = yield* Effect.scoped(Effect.gen(function*() {
      const observer = yield* createHistoryObserver({
        enabled: true,
        lifetime: "invocation",
        configPath: "unused",
        report: (message) => { problems.push(message) },
      }).pipe(Effect.provideService(HistoryWorkers, service))

      yield* Deferred.succeed(published, observer)
      yield* Deferred.await(stop)
    })).pipe(Effect.forkChild)

    const observer = yield* Deferred.await(published)

    if (observer === undefined) throw new Error("missing observer")

    yield* observer.observe(observation())
    const attempt = yield* Queue.take(opened)
    yield* Deferred.succeed(attempt.ready, undefined)
    const append = yield* Queue.take(attempt.sent)
    const receive = yield* Ref.get(attempt.receive)

    // SAFETY: the fake worker stores only the observer reply handler in this cell.
    yield* (receive as ReplyReceiver)(HistoryReply.cases.Stored.make({ sequence: append.sequence }))
    yield* TestClock.adjust("1 millis")
    yield* Deferred.succeed(stop, undefined)
    yield* TestClock.adjust("1 millis")
    const close = yield* Queue.take(attempt.sent)
    expect(HistoryCommand.guards.Close(close)).toBe(true)

    // SAFETY: the fake worker stores only the observer reply handler in this cell.
    yield* (receive as ReplyReceiver)(HistoryReply.cases.Closed.make({ sequence: close.sequence }))
    yield* TestClock.adjust("1 millis")
    const workerFault = yield* Deferred.await(faultCallback)
    workerFault()
    yield* TestClock.adjust("1 millis")
    expect(problems.some((message) => message?.includes("worker"))).toBe(true)

    yield* Deferred.succeed(finish, undefined)
    yield* TestClock.adjust("600 millis")
    yield* Fiber.join(life)
  }))

  it.effect("Windows reports unsupported platform without acquiring a worker", () => Effect.gen(function*() {
    const descriptor = Object.getOwnPropertyDescriptor(process, "platform")
    const reports: Array<string | undefined> = []
    let opens = 0

    Object.defineProperty(process, "platform", { configurable: true, value: "win32" })

    try {
      const service = HistoryWorkers.of({
        open: () => Effect.sync(() => { opens++ }).pipe(Effect.andThen(Effect.never)),
      })

      const observer = yield* createHistoryObserver({
        enabled: true,
        lifetime: "invocation",
        configPath: "unused",
        report: (message) => { reports.push(message) },
      }).pipe(Effect.provideService(HistoryWorkers, service))

      expect(observer).toBeUndefined()
      expect(opens).toBe(0)
      expect(reports).toHaveLength(1)
      expect(reports[0]).toContain("Windows")
    } finally {
      if (descriptor !== undefined) Object.defineProperty(process, "platform", descriptor)
    }
  }))
})
