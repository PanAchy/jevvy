import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Option from "effect/Option"
import * as Stream from "effect/Stream"
import * as ChildProcess from "effect/process/ChildProcess"
import * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import * as CommandLine from "effect/process/CommandLine"
import * as Result from "effect/Result"
import type { InitHarness } from "./index.ts"

export const harnessCommand = (
  harness: InitHarness,
  args: readonly string[],
  options: { readonly inherit?: boolean; readonly platform?: NodeJS.Platform; readonly cwd?: string } = {},
) => {
  const shell = (options.platform ?? process.platform) === "win32"
  const command = shell ? Result.getOrThrow(CommandLine.join([harness, ...args], { format: "windows" })) : harness

  return ChildProcess.make(command, shell ? [] : args, {
    shell,
    cwd: options.cwd,
    stdin: options.inherit ? "inherit" : "pipe",
    stdout: options.inherit ? "inherit" : "pipe",
    stderr: options.inherit ? "inherit" : "pipe",
  })
}

/** Runs a harness command that only reports. `None` means the command is missing or failed. */
export const readHarness = Effect.fn("Init.readHarness")(function*(harness: InitHarness, args: readonly string[]) {
  const fs = yield* FileSystem.FileSystem
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner
  // An empty directory keeps the current project's settings out of the answer.
  const cwd = yield* fs.makeTempDirectoryScoped({ prefix: "jevvy-init-" })
  const handle = yield* spawner.spawn(harnessCommand(harness, args, { cwd }))

  const output = yield* Effect.all({
    code: handle.exitCode, stdout: Stream.mkString(Stream.decodeText(handle.stdout)), stderr: Stream.runDrain(handle.stderr),
  }, { concurrency: "unbounded" })

  return output.code === 0 ? output.stdout : undefined
}, Effect.scoped, Effect.timeout("15 seconds"), Effect.option, Effect.map(Option.flatMap(Option.fromUndefinedOr)))
