import * as ChildProcess from "effect/process/ChildProcess"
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
