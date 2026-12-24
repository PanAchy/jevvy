import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Option from "effect/Option"
import * as Path from "effect/Path"
import * as Schedule from "effect/Schedule"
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

/** Whether the harness's command exists, whatever happens when it runs. */
export const hasHarnessCommand = Effect.fn("Init.hasHarnessCommand")(function*(harness: InitHarness) {
  const fs = yield* FileSystem.FileSystem
  const paths = yield* Path.Path
  const names = process.platform === "win32" ? [".exe", ".cmd", ".bat", ".ps1"].map((extension) => `${harness}${extension}`) : [harness]
  const folders = (process.env.PATH ?? "").split(process.platform === "win32" ? ";" : ":").filter((folder) => folder.length > 0)

  for (const folder of folders) {
    for (const name of names) {
      if (yield* fs.exists(paths.join(folder, name)).pipe(Effect.orElseSucceed(() => false))) return true
    }
  }

  return false
})

const captureHarness = Effect.fn("Init.captureHarness")(function*(harness: InitHarness, args: readonly string[], cwd: string) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner
  const handle = yield* spawner.spawn(harnessCommand(harness, args, { cwd }))

  const output = yield* Effect.all({
    code: handle.exitCode, stdout: Stream.mkString(Stream.decodeText(handle.stdout)), stderr: Stream.runDrain(handle.stderr),
  }, { concurrency: "unbounded" })

  return output.code === 0 ? output.stdout : undefined
}, Effect.scoped, Effect.option, Effect.map(Option.flatMap(Option.fromUndefinedOr)))

/** Runs a harness command quietly and returns its output. `None` means the command is missing, failed, or took too long. */
export const readHarness = Effect.fn("Init.readHarness")(function*(harness: InitHarness, args: readonly string[], retries = 0) {
  const fs = yield* FileSystem.FileSystem
  // An empty directory keeps the current project's settings out of the answer. Retries share it, because OpenCode loads plugins per directory.
  const cwd = yield* fs.makeTempDirectoryScoped({ prefix: "jevvy-init-" })

  return yield* captureHarness(harness, args, cwd).pipe(
    Effect.repeat({ until: Option.isSome, times: retries, schedule: Schedule.spaced("2 seconds") }),
  )
}, Effect.scoped, (effect, _harness, _args, retries = 0) => effect.pipe(
  Effect.timeout(retries === 0 ? "15 seconds" : "60 seconds"), Effect.option, Effect.map(Option.flatten),
))
