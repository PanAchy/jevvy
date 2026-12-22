import { build } from "esbuild"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Layer from "effect/Layer"
import * as Path from "effect/Path"
import * as NodeFileSystem from "@effect/platform-node/NodeFileSystem"
import * as NodePath from "@effect/platform-node/NodePath"

const root = new URL("../packages/permissions/", import.meta.url)

const absWorkingDir = await Effect.runPromise(
  Path.Path.use((paths) => paths.fromFileUrl(root)).pipe(Effect.provide(NodePath.layer)),
)

const common = {
  absWorkingDir,
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
}

await build({
  ...common,
  entryPoints: { core: "src/core.ts", "core-schemas": "src/core-schemas.ts" },
  splitting: true,
  external: ["effect", "effect/*"],
  outdir: "dist",
})

const { createHistoryMetadata } = await import(new URL("dist/history/metadata.js", root))

await Effect.runPromise(
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const paths = yield* Path.Path
    const output = yield* paths.fromFileUrl(new URL("dist/history/metadata-values.js", root))
    yield* fs.writeFileString(output, `export const historyMetadata = Object.freeze(${JSON.stringify(createHistoryMetadata())});\n`)

    // OpenCode Desktop reads this folder as source, so it is copied rather than bundled.
    const gui = yield* paths.fromFileUrl(new URL("src/opencode/gui", root))
    yield* fs.copy(gui, yield* paths.fromFileUrl(new URL("dist/gui", root)))
  }).pipe(Effect.provide(Layer.merge(NodeFileSystem.layer, NodePath.layer))),
)

await build({
  ...common,
  entryPoints: { "claude-hook": "dist/claude/main.js" },
  mainFields: ["module", "main"],
  banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
  minifySyntax: true,
  outdir: "dist",
})

await build({
  ...common,
  entryPoints: {
    "claude-control": "dist/claude/control.js",
    "claude-history-worker": "dist/claude/history-worker.js",
  },
  mainFields: ["module", "main"],
  banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
  minifySyntax: true,
  outdir: "dist",
})

await build({
  absWorkingDir,
  entryPoints: ["src/claude/controls.js"],
  bundle: true,
  platform: "browser",
  format: "esm",
  target: "es2023",
  minifySyntax: true,
  outfile: "dist/claude-controls.js",
})
