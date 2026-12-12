#!/usr/bin/env node

import { execFileSync, spawn } from "node:child_process"
import { randomUUID } from "node:crypto"
import { once } from "node:events"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Layer from "effect/Layer"
import * as Path from "effect/Path"
import * as Schema from "effect/Schema"
import * as NodeFileSystem from "@effect/platform-node/NodeFileSystem"
import * as NodePath from "@effect/platform-node/NodePath"

const replaceOne = (content, relative, absolute) => {
  const occurrences = content.split(relative).length - 1

  if (occurrences !== 1) throw new Error(`expected one README reference to ${relative}, found ${occurrences}`)

  return content.replace(relative, absolute)
}

const createReadme = (rootReadme) => {
  const withOpenCodeDemo = replaceOne(
    rootReadme,
    "./assets/jevvy-demo.gif",
    "https://raw.githubusercontent.com/PanAchy/jevvy/main/assets/jevvy-demo.gif",
  )

  const withClaudeDemo = replaceOne(
    withOpenCodeDemo,
    "./assets/jevvy-claude-demo.gif",
    "https://raw.githubusercontent.com/PanAchy/jevvy/main/assets/jevvy-claude-demo.gif",
  )

  const withDarkPermissionFlow = replaceOne(
    withClaudeDemo,
    "./assets/jevvy-permission-flow-dark.png",
    "https://raw.githubusercontent.com/PanAchy/jevvy/main/assets/jevvy-permission-flow-dark.png",
  )

  const withLightPermissionFlow = replaceOne(
    withDarkPermissionFlow,
    "./assets/jevvy-permission-flow-light.png",
    "https://raw.githubusercontent.com/PanAchy/jevvy/main/assets/jevvy-permission-flow-light.png",
  )

  const withToggleDemo = replaceOne(
    withLightPermissionFlow,
    "./assets/jevvy-toggle.gif",
    "https://raw.githubusercontent.com/PanAchy/jevvy/main/assets/jevvy-toggle.gif",
  )

  return replaceOne(
    withToggleDemo,
    "./assets/jevvy-indicator.svg",
    "https://raw.githubusercontent.com/PanAchy/jevvy/main/assets/jevvy-indicator.svg",
  )
}

const stripManifest = (original) => {
  const manifest = JSON.parse(original)
  delete manifest.scripts
  delete manifest.devDependencies

  return `${JSON.stringify(manifest, null, 2)}\n`
}

const readPackState = Schema.decodeUnknownEffect(Schema.fromJsonString(Schema.Struct({
  id: Schema.String,
  manifest: Schema.String,
  mode: Schema.Int,
  readme: Schema.String,
})))

const npmProcessId = Effect.fn("PackageReadme.npmProcessId")(function* () {
  const shell = process.ppid
  let parent

  if (process.platform === "linux") {
    const fs = yield* FileSystem.FileSystem
    const status = yield* fs.readFileString(`/proc/${shell}/status`)
    parent = /^PPid:[ \t]+(\d+)/m.exec(status)?.[1]
  } else {
    const options = { encoding: "utf8", timeout: process.platform === "win32" ? 20_000 : 5_000, windowsHide: true }
    parent = process.platform === "win32"
      ? execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", `(Get-CimInstance Win32_Process -Filter 'ProcessId = ${shell}').ParentProcessId`], options)
      : execFileSync("ps", ["-o", "ppid=", "-p", String(shell)], options)
  }

  const pid = Number(parent)

  if (!Number.isSafeInteger(pid) || pid < 2) throw new Error("could not identify the npm process for pack recovery")

  return pid
})

const isProcessRunning = (pid) => {
  try {
    process.kill(pid, 0)

    return true
  } catch (error) {
    if (error.code === "ESRCH") return false
    throw error
  }
}

const startRecovery = (script, id, npmPid) => Effect.promise(async () => {
  const recovery = spawn(process.execPath, [script, "recover", id, String(npmPid), String(process.pid)], {
    detached: true,
    stdio: "ignore",
    windowsHide: true,
  })

  await once(recovery, "spawn")
  recovery.unref()
})

const [command, recoveryId, npmOwner, prepareOwner] = process.argv.slice(2)

await Effect.runPromise(
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const paths = yield* Path.Path
    const script = yield* paths.fromFileUrl(new URL(import.meta.url))
    const root = paths.dirname(paths.dirname(script))
    const source = paths.join(root, "README.md")
    const workspace = paths.join(root, "packages", "permissions")
    const readmePath = paths.join(workspace, "README.md")
    const manifestPath = paths.join(workspace, "package.json")
    const stateDirectory = paths.join(root, ".agents")
    const statePath = paths.join(stateDirectory, "permissions-pack-state.json")

    const readOptional = (path) => fs.readFileString(path).pipe(
      Effect.catchReason("PlatformError", "NotFound", () => Effect.undefined),
    )

    const replaceManifest = (manifest, mode) => Effect.scoped(Effect.gen(function* () {
      const temporary = yield* fs.makeTempFileScoped({ directory: stateDirectory, prefix: "permissions-manifest-" })
      yield* fs.writeFileString(temporary, manifest)
      yield* fs.chmod(temporary, mode)
      yield* fs.rename(temporary, manifestPath)
    }))

    const clean = (expectedId) => Effect.gen(function* () {
      const raw = yield* readOptional(statePath)

      if (raw === undefined) return
      const state = yield* readPackState(raw)

      if (expectedId !== undefined && state.id !== expectedId) return
      const manifest = yield* fs.readFileString(manifestPath)

      if (manifest !== state.manifest) {
        if (manifest !== stripManifest(state.manifest)) throw new Error(`refusing to overwrite modified ${manifestPath}; original is in ${statePath}`)

        yield* replaceManifest(state.manifest, state.mode)
      }

      const readme = yield* readOptional(readmePath)

      if (readme !== undefined) {
        if (readme !== state.readme) throw new Error(`refusing to remove modified ${readmePath}`)

        yield* fs.remove(readmePath, { force: true })
      }

      yield* fs.remove(statePath, { force: true })
    })

    if (command === "clean") return yield* clean(undefined)

    if (command === "recover" && recoveryId !== undefined) {
      const owners = [Number(npmOwner), Number(prepareOwner)]

      if (owners.some((pid) => !Number.isSafeInteger(pid) || pid < 2)) throw new Error("invalid process ID for pack recovery")

      while ((yield* fs.exists(statePath)) && owners.some(isProcessRunning)) yield* Effect.sleep("25 millis")

      return yield* clean(recoveryId)
    }

    if (command !== "prepare") throw new Error("usage: package-readme.mjs <prepare|clean>")

    const readme = createReadme(yield* fs.readFileString(source))
    const existingReadme = yield* readOptional(readmePath)

    if (existingReadme !== undefined && existingReadme !== readme) throw new Error(`refusing to overwrite ${readmePath}`)

    const manifest = yield* fs.readFileString(manifestPath)
    const mode = (yield* fs.stat(manifestPath)).mode & 0o7777
    const stripped = stripManifest(manifest)
    const id = randomUUID()
    const npmPid = process.env.npm_lifecycle_event === "prepack" ? yield* npmProcessId() : undefined
    yield* fs.makeDirectory(stateDirectory, { recursive: true, mode: 0o700 })
    yield* Effect.scoped(Effect.gen(function* () {
      const temporary = yield* fs.makeTempFileScoped({ directory: stateDirectory, prefix: "permissions-pack-" })
      yield* fs.writeFileString(temporary, JSON.stringify({ id, manifest, mode, readme }))
      yield* fs.link(temporary, statePath)
    }))

    yield* Effect.gen(function* () {
      if (npmPid !== undefined) yield* startRecovery(script, id, npmPid)

      if ((yield* fs.readFileString(manifestPath)) !== manifest) throw new Error(`refusing to overwrite modified ${manifestPath}`)
      yield* fs.writeFileString(readmePath, readme)
      yield* replaceManifest(stripped, mode)
    }).pipe(Effect.onError(() => clean(id)))
  }).pipe(Effect.withSpan("PackageReadme.run"), Effect.provide(Layer.merge(NodeFileSystem.layer, NodePath.layer))),
)
