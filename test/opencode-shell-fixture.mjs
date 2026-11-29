import * as Effect from "effect/Effect"

export const createOpenCodeShellFixture = () => {
  const hooks = new Map()
  const hook = (name, handler) => Effect.sync(() => { hooks.set(name, handler) })

  const shell = {
    execute: ({ command, cwd, event }) => Effect.gen(function*() {
      yield* hooks.get("create.before")({ command, cwd, timeout: 1000, shell: "/bin/bash", env: {} })
      yield* hooks.get("evaluate")(event)
    }),
  }

  return {
    tool: {
      transform: (transform) => Effect.sync(() => {
        transform({
          update: (id, update) => {
            if (id === "shell") update(shell)
          },
        })
      }),
    },
    shell: { hook },
    permission: { hook },
    hasPermissionHook: () => hooks.has("evaluate"),
    evaluateShell: (event, command, cwd) => shell.execute({ command, cwd, event }, {
      sessionID: event.sessionID,
      messageID: event.source.messageID,
      id: event.source.id,
    }),
  }
}
