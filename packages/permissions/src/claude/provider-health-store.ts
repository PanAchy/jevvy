import { createHash } from "node:crypto"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Path from "effect/Path"
import * as Redacted from "effect/Redacted"
import * as Schema from "effect/Schema"
import { providerHealthPath } from "../config-path.ts"
import { ProviderHealth } from "../provider-health.ts"
import type { ProviderHealthStore } from "../provider-health.ts"
import type { ProviderSelection } from "../providers.ts"

const StoredHealth = Schema.fromJsonString(Schema.Struct({ connection: Schema.String, health: ProviderHealth }))

/** Changes with the provider, its settings, or its key, and reveals none of them. */
const connectionOf = (selection: ProviderSelection): string => createHash("sha256")
  .update(JSON.stringify({ ...selection, apiKey: selection.apiKey === undefined ? undefined : Redacted.value(selection.apiKey) }))
  .digest("hex")
  .slice(0, 16)

/**
 * Each Claude Code review is a new process, so a pause must live in a file. Every failure here is ignored: the only
 * effect is one more provider request.
 */
export const createProviderHealthStore = Effect.fn("ProviderHealthStore.create")(function*(configPath: string, selection: ProviderSelection) {
  const fs = yield* FileSystem.FileSystem
  const paths = yield* Path.Path
  const file = providerHealthPath(configPath)
  const connection = connectionOf(selection)

  const read = fs.readFileString(file).pipe(
    Effect.flatMap(Schema.decodeEffect(StoredHealth)),
    Effect.map((stored) => stored.connection === connection ? stored.health : undefined),
    Effect.orElseSucceed(() => undefined),
  )

  const write = (health: ProviderHealth) => Effect.scoped(Effect.gen(function*() {
    const temporary = yield* fs.makeTempFileScoped({ directory: paths.dirname(file), prefix: ".jevvy-health-" })
    yield* fs.writeFileString(temporary, yield* Schema.encodeEffect(StoredHealth)({ connection, health }))
    yield* fs.rename(temporary, file)
  }))

  return {
    read,
    // Reads again, since another review may have saved a pause while this one waited.
    update: (change) => Effect.gen(function*() {
      const current = yield* read
      const next = change(current)

      if (next !== undefined) yield* write(next)
      else if (current !== undefined) yield* fs.remove(file, { force: true })
    }).pipe(Effect.ignore),
  } satisfies ProviderHealthStore
})
