import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Option from "effect/Option"
import * as Path from "effect/Path"
import * as Schema from "effect/Schema"
import * as Stream from "effect/Stream"
import * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import { applyEdits, modify, parse } from "jsonc-parser"
import type { ParseError } from "jsonc-parser"
import { Rule, lastShellCatchAll, shellReviewMode, specificShellRules } from "../opencode/ask-rule.ts"
import type { ShellReviewMode } from "../opencode/ask-rule.ts"
import { harnessCommand } from "./harness-command.ts"

const SHELL_ASK = { action: "shell", resource: "*", effect: "ask" } as const

const Agents = Schema.fromJsonString(Schema.Array(Schema.Struct({ id: Schema.String, permissions: Schema.Array(Rule) })))

const OpenCodeConfig = Schema.Struct({ permissions: Schema.optionalKey(Schema.Array(Rule)) })

const runOpenCode = Effect.fn("Init.runOpenCode")(function*(args: readonly string[]) {
  const fs = yield* FileSystem.FileSystem
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner
  // An empty directory keeps the current project's rules out of the answer.
  const cwd = yield* fs.makeTempDirectoryScoped({ prefix: "jevvy-init-" })
  const handle = yield* spawner.spawn(harnessCommand("opencode", args, { cwd }))

  const output = yield* Effect.all({
    code: handle.exitCode, stdout: Stream.mkString(Stream.decodeText(handle.stdout)), stderr: Stream.runDrain(handle.stderr),
  }, { concurrency: "unbounded" })

  return output.code === 0 ? output.stdout : undefined
}, Effect.scoped, Effect.timeout("15 seconds"), Effect.option, Effect.map(Option.flatMap(Option.fromUndefinedOr)))

const readShellRules = Effect.fn("Init.readShellRules")(function*() {
  const output = yield* runOpenCode(["debug", "agents", "--standalone"])

  return output.pipe(
    Option.flatMap(Schema.decodeUnknownOption(Agents)),
    Option.flatMap((agents) => Option.fromUndefinedOr(agents.find((agent) => agent.id === "build"))),
    Option.map((agent) => agent.permissions),
  )
})

/** Asks OpenCode for its effective global rules. `undefined` means OpenCode could not say. */
export const inspectShellReview = Effect.fn("Init.inspectShellReview")(function*(nominated: readonly string[]) {
  const rules = yield* readShellRules()

  return Option.getOrUndefined(Option.map(rules, (value): ShellReviewMode => shellReviewMode(value, nominated)))
})

/** True when shell asks now reach Jevvy and every specific shell rule still applies. */
export const addedOnlyShellAsk = (before: readonly Rule[], after: readonly Rule[]): boolean =>
  shellReviewMode(after, []) === "reviewed"
  && JSON.stringify(specificShellRules(after)) === JSON.stringify(specificShellRules(before))

export const addShellAsk = (raw: string): string | undefined => {
  const errors: ParseError[] = []
  const document = Schema.decodeUnknownOption(OpenCodeConfig)(parse(raw, errors, { allowTrailingComma: true }))

  if (errors.length > 0 || Option.isNone(document)) return undefined

  const rules = document.value.permissions
  const formattingOptions = { insertSpaces: true, tabSize: 2, eol: "\n" }

  if (rules === undefined) return applyEdits(raw, modify(raw, ["permissions"], [SHELL_ASK], { formattingOptions }))

  // The last matching rule wins, so go after any catch-all and before the user's specific rules.
  const index = lastShellCatchAll(rules) + 1

  return applyEdits(raw, modify(raw, ["permissions", index], SHELL_ASK, { formattingOptions, isArrayInsertion: true }))
}

/** Adds the shell ask rule to OpenCode's global config, and restores the file if any other shell rule would change. */
export const enableShellReview = Effect.fn("Init.enableShellReview")(function*() {
  const fs = yield* FileSystem.FileSystem
  const paths = yield* Path.Path
  const output = yield* runOpenCode(["debug", "paths"])
  const directory = Option.getOrUndefined(output)?.match(/^config\s+(.+?)\s*$/m)?.[1]

  const before = yield* readShellRules()

  if (directory === undefined || Option.isNone(before)) return false

  for (const name of ["opencode.json", "opencode.jsonc"]) {
    const file = paths.join(directory, name)

    if (!(yield* fs.exists(file))) continue

    const original = yield* fs.readFileString(file)
    const updated = addShellAsk(original)

    if (updated === undefined) return false

    yield* fs.writeFileString(file, updated)

    const after = yield* readShellRules()

    if (Option.isSome(after) && addedOnlyShellAsk(before.value, after.value)) return true

    yield* fs.writeFileString(file, original)

    return false
  }

  return false
}, Effect.orElseSucceed(() => false))
