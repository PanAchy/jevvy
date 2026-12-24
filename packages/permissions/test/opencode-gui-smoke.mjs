import { runInNewContext } from "node:vm"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Layer from "effect/Layer"
import * as Path from "effect/Path"
import * as NodeFileSystem from "@effect/platform-node/NodeFileSystem"
import * as NodePath from "@effect/platform-node/NodePath"

const { exported, manifest, source } = await Effect.runPromise(
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const paths = yield* Path.Path
    const root = paths.resolve(process.argv[2] ?? "packages/permissions")
    const metadata = JSON.parse(yield* fs.readFileString(paths.join(root, "package.json")))
    const exported = metadata.exports["./gui-experimental"]
    const file = paths.resolve(root, exported)

    return {
      exported,
      manifest: yield* fs.readFileString(file),
      source: yield* fs.readFileString(paths.join(paths.dirname(file), "init.js")),
    }
  }).pipe(Effect.provide(Layer.merge(NodeFileSystem.layer, NodePath.layer))),
)

const ensure = (condition, message) => {
  if (!condition) throw new Error(message)
}

ensure(exported.endsWith("/plugin.toml"), "OpenCode Desktop needs the GUI export to be a plugin.toml")
ensure(manifest.includes('version = "1.0.0"'), "Changing the GUI version makes Desktop ask every user to approve it again")
ensure(manifest.includes('capabilities = ["server-rpc"]'), "GUI must ask only for the RPC capability it uses")

const until = async (check, message) => {
  const deadline = Date.now() + 5_000

  while (!check()) {
    if (Date.now() > deadline) throw new Error(message)

    await new Promise((done) => setTimeout(done, 2))
  }
}

const createSignal = () => {
  const listeners = new Set()
  let version = 0

  return {
    Connect: (listener) => { listeners.add(listener) },
    Fire: (...values) => {
      version++

      for (const listener of listeners) listener(...values)
    },
    Version: () => version,
  }
}

const createServer = (serverId, enabled) => ({
  session: { id: `session-${serverId}`, serverId, directory: `/fixture/${serverId}` },
  output: { enabled }, reads: 0, toggles: 0, failing: false, pending: undefined,
})

const a = createServer("a", true)
const b = createServer("b", false)
const servers = new Map([["a", a], ["b", b]])
const connected = createSignal()
const changed = createSignal()
const routedChanged = createSignal()
const toasts = []
const commands = []
const slots = []
let routed

const services = {
  Server: {
    Connected: connected,
    OnEvent: (prefix, options) => {
      ensure(prefix === "rpc.jevvy.permissions.control.changed", "GUI subscribed to the wrong event")
      ensure(options.allServers === true, "GUI must follow sessions on any connected server")

      return changed
    },
    RpcAsync: async (id, method, input, options) => {
      ensure(id === "jevvy.permissions.control" && input === undefined, "GUI called the wrong RPC")
      const server = servers.get(options.server)
      ensure(options.directory === server.session.directory, "GUI used another server's directory")

      if (method === "toggle") {
        server.toggles++

        if (!server.failing && server.toggle !== false) server.output = { enabled: !server.output.enabled }
      } else {
        ensure(method === "get", "GUI called an unknown RPC method")
        server.reads++
      }

      const output = server.pending === undefined ? server.output : await server.pending

      return server.failing ? { ok: false, status: 503 } : { ok: true, status: 200, json: { output } }
    },
  },
  Sessions: { Routed: () => routed, RoutedChanged: routedChanged },
  Toast: { Show: (toast) => toasts.push(toast) },
}

const modules = new Map([
  ["@opencode/plugin", { defineWindow: (setup) => setup }],
  ["@opencode/ui", {
    row: (props, children) => ({ props, children }),
    text: (value, props) => ({ value, props }),
  }],
])

const module = { exports: {} }

// OpenCode's timers count in seconds. These run a hundred times faster.
const delay = (seconds, run) => { setTimeout(run, seconds * 10).unref() }

runInNewContext(source, {
  module,
  require: (name) => {
    ensure(modules.has(name), `GUI unexpectedly requires ${name}`)

    return modules.get(name)
  },
  task: {
    spawn: (run, ...values) => { void run(...values) },
    wait: (seconds) => new Promise((done) => { delay(seconds, done) }),
    delay,
  },
}, { filename: "init.js" })

module.exports({
  GetService: (name) => services[name],
  CreateSignal: createSignal,
  AddCommand: (command) => commands.push(command),
  AddSlot: (slot) => slots.push(slot),
})

ensure(commands.length === 1 && commands[0].id === "toggle", "GUI must register exactly one toggle command")
ensure(slots.length === 1 && slots[0].at === "session.header", "GUI must register its indicator in the session header")

const view = { Memo: (_key, _version, render) => render(), Handler: (run) => run }
const render = (server, active = true) => slots[0].render(view, { active, sessionId: server.session.id })
const color = (server) => render(server)?.children[0].props.color

const route = (server) => {
  routed = server?.session
  routedChanged.Fire()
}

ensure(render(a) === null, "GUI must hide its indicator without a routed session")
route(a)
ensure(color(a) === "text-weak", "GUI must stay neutral until the server answers")
await until(() => color(a) === "status-success", "GUI did not load ON")
ensure(render(a).children[0].value === "Jevvy" && render(a).props.role === "button", "GUI must render its compact header button")
ensure(render(a).props.help.includes("is on") && render(a).props.label.includes("is on"), "GUI must explain its enabled state accessibly")
ensure(render(a, false) === null, "GUI must hide an inactive timeline's indicator")
ensure(render(b) === null, "GUI must not show another session's status")

render(a).props.onPress()
await until(() => color(a) === "status-danger", "GUI press did not toggle OFF")
ensure(a.toggles === 1, "GUI press must persist exactly one toggle")
await until(() => render(a).props.opacity < 1, "GUI indicator did not blink")
await until(() => render(a).props.opacity === 1, "GUI indicator did not recover from its blink")

commands[0].run()
await until(() => color(a) === "status-success", "GUI command did not toggle ON")

a.output = { enabled: false }
changed.Fire()
await until(() => color(a) === "status-danger", "GUI did not follow an external toggle")

route(b)
ensure(color(b) === "text-weak", "GUI kept another server's state during a switch")
await until(() => color(b) === "status-danger", "GUI did not follow the selected server")

b.output = { problem: "Configure a provider on server B" }
changed.Fire()
await until(() => toasts.length === 1, "GUI hid an actionable setup problem")
ensure(color(b) === "text-weak" && render(b).props.help === "Configure a provider on server B", "GUI setup problem must be neutral and explained")

const problemReads = b.reads
await until(() => b.reads > problemReads + 1, "GUI did not retry after a setup problem")
ensure(toasts.length === 1, "GUI repeated the same setup problem")
b.output = { enabled: true, idle: "There is nothing to review." }
await until(() => render(b).props.help.includes("nothing to review"), "GUI did not explain an idle setup")
ensure(color(b) === "text-weak", "Idle GUI status must be neutral")
b.output = { enabled: true }
await until(() => color(b) === "status-success", "GUI did not recover without an event")

b.output = { enabled: true, idle: "There is nothing to review." }
await until(() => color(b) === "text-weak", "GUI missed a configuration change that sent no event")
const toastsBeforeAsking = toasts.length
b.toggle = false
render(b).props.onPress()
await until(() => toasts.length === toastsBeforeAsking + 1, "GUI press did not explain a neutral indicator")
ensure(toasts.at(-1).description === "There is nothing to review.", "GUI press gave the wrong reason")
b.toggle = true
b.output = { enabled: true }
const togglesWhileNeutral = b.toggles
if (color(b) === "text-weak") render(b).props.onPress()
ensure(b.toggles === togglesWhileNeutral, "GUI press on a neutral indicator must not change the setting")
await until(() => color(b) === "status-success", "GUI did not follow a recovered setup")

b.failing = true
commands[0].run()
await until(() => toasts.length === toastsBeforeAsking + 2, "GUI hid a failed toggle")
ensure(color(b) === "text-weak", "GUI must not guess the status after a failed toggle")
b.failing = false
await until(() => color(b) === "status-success", "GUI did not recover from a failed toggle")

b.pending = new Promise(() => {})
b.output = { enabled: false }
changed.Fire()
await until(() => color(b) === "text-weak", "GUI kept an outdated state after an answer never arrived")
b.pending = undefined
await until(() => color(b) === "status-danger", "GUI did not recover from an answer that never arrived")

let finishRead
b.pending = new Promise((finish) => { finishRead = finish })
changed.Fire()
route(a)
await until(() => color(a) === "status-danger", "GUI did not restore server A's state")
finishRead({ enabled: true })
await new Promise((done) => setTimeout(done, 5))
ensure(color(a) === "status-danger", "Stale server reply overwrote GUI state")

route(undefined)
ensure(render(a) === null, "GUI must hide its indicator when the session closes")
const toggles = a.toggles + b.toggles
commands[0].run()
ensure(a.toggles + b.toggles === toggles, "GUI toggled without an owning server")

console.log("OpenCode GUI plugin smoke passed")
process.exit(0)
