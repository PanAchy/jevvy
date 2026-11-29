import { describe, expect, it } from "@effect/vitest"
import * as Deferred from "effect/Deferred"
import * as Effect from "effect/Effect"
import * as Exit from "effect/Exit"
import * as Fiber from "effect/Fiber"
import { captureShellInvocation, commandFor, withShellCall } from "../src/opencode/command-capture.ts"

const toolCall = (id: string, sessionID = "ses_one") => ({ id, sessionID, messageID: "msg_one" })

const request = ({ id, sessionID, messageID }: ReturnType<typeof toolCall>) => ({
  sessionID,
  source: { type: "tool", messageID, id },
})

const shellInvocation = (command: string) => ({
  command,
  cwd: "/workspace",
  timeout: 1000,
  shell: "/bin/bash",
  env: {},
})

describe("OpenCode shell command capture", () => {
  it.effect("reads the final command across child fibers after a later shell hook rewrites it", () => Effect.gen(function*() {
    const call = toolCall("call")
    const invocation = shellInvocation("echo original")

    const command = yield* withShellCall(call, Effect.gen(function*() {
      yield* Fiber.join(yield* Effect.forkChild(captureShellInvocation(invocation)))
      invocation.command = "echo final && echo complete"

      return yield* Fiber.join(yield* Effect.forkChild(commandFor(request(call))))
    }))

    expect(command).toBe("echo final && echo complete")
    expect(yield* commandFor(request(call))).toBeUndefined()
  }))

  it.effect("keeps concurrent calls with identical input text separate", () => Effect.gen(function*() {
    const first = toolCall("call", "ses_one")
    const second = toolCall("call", "ses_two")
    const firstCaptured = yield* Deferred.make<void>()
    const secondCaptured = yield* Deferred.make<void>()

    const one = yield* Effect.forkChild(withShellCall(first, Effect.gen(function*() {
      const invocation = shellInvocation("echo same")

      yield* captureShellInvocation(invocation)
      yield* Deferred.succeed(firstCaptured, undefined)
      yield* Deferred.await(secondCaptured)
      invocation.command = "echo first"

      expect(yield* commandFor(request(second))).toBeUndefined()

      return yield* commandFor(request(first))
    })))

    const two = yield* Effect.forkChild(withShellCall(second, Effect.gen(function*() {
      yield* Deferred.await(firstCaptured)
      yield* captureShellInvocation(shellInvocation("echo same"))
      yield* Deferred.succeed(secondCaptured, undefined)

      return yield* commandFor(request(second))
    })))

    expect(yield* Fiber.join(one)).toBe("echo first")
    expect(yield* Fiber.join(two)).toBe("echo same")
  }))

  it.effect("ignores an unrelated shell invocation while a tool call is active", () => Effect.gen(function*() {
    const call = toolCall("call")
    const ready = yield* Deferred.make<void>()
    const unrelated = yield* Deferred.make<void>()

    const tool = yield* Effect.forkChild(withShellCall(call, Effect.gen(function*() {
      yield* Deferred.succeed(ready, undefined)
      yield* Deferred.await(unrelated)

      expect(yield* commandFor(request(call))).toBeUndefined()

      yield* captureShellInvocation(shellInvocation("echo same"))

      return yield* commandFor(request(call))
    })))

    yield* Deferred.await(ready)
    yield* captureShellInvocation(shellInvocation("echo same"))
    yield* Deferred.succeed(unrelated, undefined)

    expect(yield* Fiber.join(tool)).toBe("echo same")
  }))

  it.effect("requires the permission source to identify the wrapped tool call", () => Effect.gen(function*() {
    const call = toolCall("call")

    yield* withShellCall(call, Effect.gen(function*() {
      yield* captureShellInvocation(shellInvocation("echo hello"))

      expect(yield* commandFor({ sessionID: call.sessionID })).toBeUndefined()
      expect(yield* commandFor(request(toolCall("other")))).toBeUndefined()
      expect(yield* commandFor(request({ ...call, messageID: "msg_other" }))).toBeUndefined()
      expect(yield* commandFor(request(call))).toBe("echo hello")
    }))
  }))

  it.effect("abstains for multiple invocations in one tool call", () => Effect.gen(function*() {
    const call = toolCall("call")

    yield* withShellCall(call, Effect.gen(function*() {
      yield* captureShellInvocation(shellInvocation("echo first"))
      yield* captureShellInvocation(shellInvocation("echo second"))

      expect(yield* commandFor(request(call))).toBeUndefined()
    }))
  }))

  it.effect("abstains when a later hook clears the command", () => Effect.gen(function*() {
    const call = toolCall("call")
    const invocation = shellInvocation("echo hello")

    yield* withShellCall(call, Effect.gen(function*() {
      yield* captureShellInvocation(invocation)
      invocation.command = " "

      expect(yield* commandFor(request(call))).toBeUndefined()
    }))
  }))

  it.effect("does not retain a rejected call when the same command is requested again", () => Effect.gen(function*() {
    const declined = withShellCall(toolCall("declined"), Effect.gen(function*() {
      yield* captureShellInvocation(shellInvocation("echo hello"))

      return yield* Effect.die("declined")
    }))

    expect(Exit.isFailure(yield* Effect.exit(declined))).toBe(true)

    const next = toolCall("next")

    const command = yield* withShellCall(next, Effect.gen(function*() {
      yield* captureShellInvocation(shellInvocation("echo hello"))

      return yield* commandFor(request(next))
    }))

    expect(command).toBe("echo hello")
  }))
})
