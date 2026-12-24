import { describe, expect, it } from "@effect/vitest"
import { Context, Deferred, Effect, Exit, Fiber, Layer, Queue, Scope } from "effect"
import { TestClock } from "effect/testing"
import { ReviewPresentation, ReviewPresentationError } from "../src/review-presentation.ts"
import type { ReviewPresentationHost } from "../src/review-presentation.ts"
import type { ReviewStatus } from "../src/review-state.ts"
import type { ReviewIndicatorState } from "../src/review-indicator.ts"

const makeDisplay = Effect.fn("Test.makeDisplay")(function*(read: ReviewPresentationHost["read"], toggle: ReviewPresentationHost["toggle"]) {
  const frames: ReviewIndicatorState[] = []
  const reports: string[] = []
  const rendered = yield* Queue.unbounded<ReviewIndicatorState>()
  const scope = yield* Scope.make()
  yield* Effect.addFinalizer(() => Scope.close(scope, Exit.void))

  const context = yield* Layer.buildWithScope(ReviewPresentation.layer({
    read,
    toggle,
    render: (state) => {
      frames.push(state)

      if (frames.length > 1) Queue.offerUnsafe(rendered, state)
    },
    report: (message) => { reports.push(message) },
  }), scope)

  return { presentation: Context.get(context, ReviewPresentation), frames, reports, rendered, dispose: Scope.close(scope, Exit.void) }
})

describe("native review presentation", () => {
  it.effect.each([
    [{ enabled: true, problem: "Fix setup" }, undefined, ["Fix setup"], ["Fix setup", "Fix setup"]],
    [{ enabled: true, idle: "Nothing to review" }, undefined, [], ["Nothing to review"]],
    [{ enabled: true, warning: "History is off" }, true, ["History is off"], ["History is off", "History is off"]],
    [{ enabled: false }, false, [], []],
    [{ enabled: true }, true, [], []],
  ] as const)("shows %j as %s and always answers a toggle", ([status, expected, unprompted, answered]) => Effect.gen(function*() {
    const display = yield* makeDisplay(Effect.succeed(status), Effect.succeed(status))
    yield* display.presentation.refresh
    yield* display.presentation.refresh
    expect(display.reports).toEqual(unprompted)
    yield* display.presentation.toggle

    expect(display.frames.at(-1)?.enabled).toBe(expected)
    expect(display.reports).toEqual(answered)
  }))

  it.effect("keeps controls available while initial loading is pending and skips overlapping reads", () => Effect.gen(function*() {
    const entered = yield* Deferred.make<void>()
    const pending = yield* Deferred.make<ReviewStatus>()
    let reads = 0

    const display = yield* makeDisplay(Effect.gen(function*() {
      reads++
      yield* Deferred.succeed(entered, undefined)

      return yield* Deferred.await(pending)
    }), Effect.succeed({ enabled: false }))

    yield* Deferred.await(entered)
    yield* display.presentation.refresh
    yield* display.presentation.refresh
    expect(reads).toBe(1)
    yield* Deferred.succeed(pending, { enabled: true })
    expect(yield* Queue.take(display.rendered)).toEqual({ enabled: true, dimmed: false })
  }))

  it.effect("serializes a toggle after a pending read so an old read cannot overwrite it", () => Effect.gen(function*() {
    const entered = yield* Deferred.make<void>()
    const pending = yield* Deferred.make<ReviewStatus>()

    const display = yield* makeDisplay(Effect.gen(function*() {
      yield* Deferred.succeed(entered, undefined)

      return yield* Deferred.await(pending)
    }), Effect.succeed({ enabled: false }))

    yield* Deferred.await(entered)
    const toggle = yield* display.presentation.toggle.pipe(Effect.forkChild)
    yield* Deferred.succeed(pending, { enabled: true })
    yield* Fiber.join(toggle)
    expect(display.frames.map((state) => state.enabled)).toEqual([undefined, true, false])
  }))

  it.effect("serializes repeated toggle commands", () => Effect.gen(function*() {
    let enabled = true
    let toggles = 0

    const display = yield* makeDisplay(Effect.sync(() => ({ enabled })), Effect.gen(function*() {
      const previous = enabled
      yield* Effect.yieldNow
      enabled = !previous
      toggles++

      return { enabled }
    }))

    yield* Queue.take(display.rendered)
    yield* Effect.all([display.presentation.toggle, display.presentation.toggle], { concurrency: "unbounded" })
    expect(toggles).toBe(2)
    expect(display.frames.at(-1)?.enabled).toBe(true)
  }))

  it.effect("reconciles external changes on the shared polling clock", () => Effect.gen(function*() {
    let enabled = true
    const display = yield* makeDisplay(Effect.sync(() => ({ enabled })), Effect.succeed({ enabled: false }))
    yield* Queue.take(display.rendered)
    enabled = false

    yield* TestClock.adjust("2 seconds")
    expect((yield* Queue.take(display.rendered)).enabled).toBe(false)
  }))

  it.effect("disposal interrupts pending reads and blocks queued toggles and late UI work", () => Effect.gen(function*() {
    const entered = yield* Deferred.make<void>()
    let toggles = 0

    const display = yield* makeDisplay(Effect.gen(function*() {
      yield* Deferred.succeed(entered, undefined)

      return yield* Effect.never
    }), Effect.sync(() => { toggles++;

 return { enabled: false } }))

    yield* Deferred.await(entered)
    const toggle = yield* display.presentation.toggle.pipe(Effect.forkChild)
    yield* display.dispose
    yield* Fiber.join(toggle)
    yield* display.presentation.refresh
    yield* display.presentation.toggle
    expect(toggles).toBe(0)
    expect(display.frames).toEqual([{ enabled: undefined, dimmed: false }])
    expect(display.reports).toEqual([])
    yield* TestClock.adjust("5 seconds")
    expect(display.frames).toEqual([{ enabled: undefined, dimmed: false }])
  }))

  it.effect("disposal does not cancel an already-started persisted toggle", () => Effect.gen(function*() {
    const entered = yield* Deferred.make<void>()
    const finish = yield* Deferred.make<void>()
    let enabled = true

    const display = yield* makeDisplay(Effect.succeed({ enabled }), Effect.gen(function*() {
      yield* Deferred.succeed(entered, undefined)
      yield* Deferred.await(finish)
      enabled = false

      return { enabled }
    }))

    yield* Queue.take(display.rendered)
    const toggle = yield* display.presentation.toggle.pipe(Effect.forkChild)
    yield* Deferred.await(entered)
    yield* display.dispose
    const frameCount = display.frames.length
    yield* Deferred.succeed(finish, undefined)
    yield* Fiber.join(toggle)
    expect(enabled).toBe(false)
    expect(display.frames.length).toBe(frameCount)
    yield* TestClock.adjust("5 seconds")
    expect(display.frames.length).toBe(frameCount)
  }))

  it.effect("deduplicates diagnostics through toggles and reports them again after recovery", () => Effect.gen(function*() {
    let status: ReviewStatus = { enabled: true, problem: "Configure a provider" }
    const display = yield* makeDisplay(Effect.sync(() => status), Effect.succeed({ enabled: false }))
    yield* display.presentation.refresh
    yield* display.presentation.refresh
    expect(display.reports).toEqual(["Configure a provider"])
    yield* display.presentation.toggle
    yield* display.presentation.refresh
    expect(display.reports).toEqual(["Configure a provider", "Configure a provider"])
    status = { enabled: true }
    yield* display.presentation.refresh
    status = { problem: "Configure a provider" }
    yield* display.presentation.refresh
    expect(display.reports).toEqual(["Configure a provider", "Configure a provider", "Configure a provider"])
    expect(display.frames.at(-1)?.enabled).toBeUndefined()
  }))

  it.effect("never changes the setting from a neutral indicator, even when setup was just fixed", () => Effect.gen(function*() {
    let status: ReviewStatus = { enabled: true, problem: "Configure a provider" }
    let toggles = 0

    const display = yield* makeDisplay(Effect.sync(() => status), Effect.sync(() => {
      toggles++

      return { enabled: false }
    }))

    yield* display.presentation.refresh
    status = { enabled: true }
    expect(yield* display.presentation.toggle).toEqual({ enabled: true })
    expect(toggles).toBe(0)
    yield* display.presentation.toggle
    expect(toggles).toBe(1)
    expect(display.frames.at(-1)?.enabled).toBe(false)
  }))

  it.effect("becomes neutral and recovers when an answer never arrives", () => Effect.gen(function*() {
    let reads = 0
    const display = yield* makeDisplay(Effect.suspend(() => ++reads === 2 ? Effect.never : Effect.succeed({ enabled: true })), Effect.succeed({ enabled: false }))
    yield* display.presentation.refresh
    expect(display.frames.at(-1)?.enabled).toBe(true)
    yield* TestClock.adjust("11 seconds")
    expect(display.reports).toEqual(["Jevvy did not answer in time."])
    yield* TestClock.adjust("5 seconds")
    expect(display.frames.at(-1)?.enabled).toBe(true)
  }))
})
