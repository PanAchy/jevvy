// Node (Claude Code) and Bun (OpenCode) processes store reviews in one history at the same time. No row may be lost.
import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { randomUUID } from "node:crypto"
import { mkdtemp, realpath, rm } from "node:fs/promises"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { checkHistoryCoverage, inspectHistory, loadHistoryCodec } from "./history-smoke-contract.mjs"

const WRITERS = 8

const writer = process.argv[2] === "--writer"

const packageRoot = resolve(process.argv[writer ? 3 : 2])

if (writer) {
  const [root, command] = process.argv.slice(4)
  const Effect = await import(pathToFileURL(createRequire(join(packageRoot, "package.json")).resolve("effect/Effect")))
  const { projectHistory } = await import(pathToFileURL(join(packageRoot, "dist/history.js")))
  const { writeHistory } = await import(pathToFileURL(join(packageRoot, "dist/history/history-store.js")))
  const event = projectHistory({ command, result: "explicit-ask", provider: "custom", tsMs: Date.now(), latencyMs: null }, randomUUID())

  await Effect.runPromise(writeHistory(join(root, "jevvy.jsonc"), [event], 10_000))
} else {
  const nodeOnly = process.argv.includes("--node-only")

  if (!nodeOnly) assert.ok(process.env.BUN_BIN, "Set BUN_BIN to a Bun executable")
  const root = await mkdtemp(join(await realpath(tmpdir()), "jevvy-history-writers-"))

  const run = (runtime, command) => new Promise((done, reject) => {
    const child = spawn(runtime, [fileURLToPath(import.meta.url), "--writer", packageRoot, root, command], { stdio: ["ignore", "ignore", "pipe"], timeout: 30_000 })
    let stderr = ""
    child.stderr.on("data", (chunk) => { stderr += chunk })
    child.on("error", reject)
    child.on("close", (code) => code === 0 ? done() : reject(new Error(`${command} exited ${code}: ${stderr}`)))
  })

  try {
    const runtimes = nodeOnly ? [process.execPath] : [process.execPath, process.env.BUN_BIN]
    const commands = Array.from({ length: WRITERS }, (_, index) => `echo writer-${index}`)
    await Promise.all(commands.map((command, index) => run(runtimes[index % runtimes.length], command)))

    const store = inspectHistory(join(root, "metrics"), await loadHistoryCodec(packageRoot))
    checkHistoryCoverage({ expected: commands.map((command) => ({ command })), store })
    assert.equal(store.rows.length, WRITERS)
    console.log(`History writer smoke passed: ${WRITERS} ${nodeOnly ? "Node" : "Node and Bun"} processes at once stored ${store.rows.length} rows`)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
}
