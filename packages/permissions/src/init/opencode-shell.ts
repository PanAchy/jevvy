import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Option from "effect/Option"
import * as Path from "effect/Path"
import * as Schema from "effect/Schema"
import { applyEdits, modify, parse } from "jsonc-parser"
import type { ParseError } from "jsonc-parser"
import { Rule, lastShellCatchAll, shellReviewMode, specificShellRules } from "../opencode/ask-rule.ts"
import type { ShellReviewMode } from "../opencode/ask-rule.ts"
import { readHarness } from "./harness-command.ts"

const SHELL_ASK = { action: "shell", resource: "*", effect: "ask" } as const

const Agents = Schema.fromJsonString(Schema.Array(Schema.Struct({ id: Schema.String, permissions: Schema.Array(Rule) })))

const OpenCodeConfig = Schema.Struct({ permissions: Schema.optionalKey(Schema.Array(Rule)) })

const runOpenCode = (args: readonly string[]) => readHarness("opencode", args)

/** OpenCode's global configuration directory. `None` means OpenCode could not say. */
export const opencodeConfigDirectory = runOpenCode(["debug", "paths"]).pipe(
  Effect.map(Option.flatMap((output) => Option.fromUndefinedOr(output.match(/^config\s+(.+?)\s*$/m)?.[1]))),
)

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

const keptSpecificRules = (before: readonly Rule[], after: readonly Rule[]): boolean =>
  JSON.stringify(specificShellRules(after)) === JSON.stringify(specificShellRules(before))

/** True when shell asks now reach Jevvy and every specific shell rule still applies. */
export const addedOnlyShellAsk = (before: readonly Rule[], after: readonly Rule[]): boolean =>
  shellReviewMode(after, []) === "reviewed" && keptSpecificRules(before, after)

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

/** Removes the rule `init` adds. `undefined` means the config does not contain it. */
export const removeShellAsk = (raw: string): string | undefined => {
  const errors: ParseError[] = []
  const document = Schema.decodeUnknownOption(OpenCodeConfig)(parse(raw, errors, { allowTrailingComma: true }))

  if (errors.length > 0 || Option.isNone(document)) return undefined

  const index = (document.value.permissions ?? []).reduce((last, rule, position) =>
    rule.action === SHELL_ASK.action && rule.resource === SHELL_ASK.resource && rule.effect === SHELL_ASK.effect ? position : last, -1)

  return index < 0 ? undefined : applyEdits(raw, modify(raw, ["permissions", index], undefined, {}))
}

const globalConfigFile = Effect.fn("Init.opencodeConfigFile")(function*() {
  const fs = yield* FileSystem.FileSystem
  const paths = yield* Path.Path
  const directory = yield* opencodeConfigDirectory

  if (Option.isNone(directory)) return undefined

  for (const name of ["opencode.json", "opencode.jsonc"]) {
    const file = paths.join(directory.value, name)

    if (yield* fs.exists(file)) return file
  }

  return undefined
})

/** Edits OpenCode's global config, and restores it unless OpenCode's effective rules changed as intended. */
const editShellRules = Effect.fn("Init.editShellRules")(function*(
  edit: (raw: string) => string | undefined,
  intended: (before: readonly Rule[], after: readonly Rule[]) => boolean,
) {
  const fs = yield* FileSystem.FileSystem
  const file = yield* globalConfigFile()
  const before = yield* readShellRules()

  if (file === undefined || Option.isNone(before)) return false

  const original = yield* fs.readFileString(file)
  const updated = edit(original)

  if (updated === undefined) return false

  yield* fs.writeFileString(file, updated)

  const after = yield* readShellRules()

  if (Option.isSome(after) && intended(before.value, after.value)) return true

  yield* fs.writeFileString(file, original)

  return false
}, Effect.orElseSucceed(() => false))

export const enableShellReview = () => editShellRules(addShellAsk, addedOnlyShellAsk)

export const disableShellReview = () => editShellRules(removeShellAsk, keptSpecificRules)

export const hasShellAsk = Effect.fn("Init.hasShellAsk")(function*() {
  const fs = yield* FileSystem.FileSystem
  const file = yield* globalConfigFile()

  return file !== undefined && removeShellAsk(yield* fs.readFileString(file)) !== undefined
}, Effect.orElseSucceed(() => false))
