const statusPath = (directory) => `/api/rpc/jevvy.permissions.control/get?location[directory]=${encodeURIComponent(directory)}`

const createSession = async (api, directory) => {
  const session = await api("POST", "/api/session", { title: "Jevvy native command smoke", location: { directory } })

  return session.data.id
}

const runJevvyCommand = async (api, id) => {
  await api("POST", `/api/session/${id}/command`, { name: "jevvy", text: "" })
  const pending = await api("GET", `/api/session/${id}/inbox`)
  const last = pending.data.at(-1)

  if (last?.type !== "synthetic") throw new Error("Native /jevvy did not record an answer")

  const context = await api("GET", `/api/session/${id}/context`)

  if (context.data.some((message) => message.type === "assistant" || message.type === "idle")) {
    throw new Error("Native /jevvy unexpectedly started a model turn")
  }

  return last.payload.description
}

/** Expects OpenCode's default rules, which never ask about shell commands. */
export const verifyIdleControl = async (api, directory) => {
  const commands = await api("GET", `/api/command?location[directory]=${encodeURIComponent(directory)}`)

  if (commands.data.filter((entry) => entry.name === "jevvy").length !== 1) {
    throw new Error("Native /jevvy must be registered exactly once")
  }

  const description = await runJevvyCommand(api, await createSession(api, directory))
  const status = await api("POST", statusPath(directory), {})

  if (!description.includes("without asking") || status.output.enabled !== true || !status.output.idle?.includes("without asking")) {
    throw new Error(`Jevvy did not explain that it has nothing to review: ${JSON.stringify({ description, status })}`)
  }
}

/** Expects a rule that asks about shell commands. */
export const verifyControlToggle = async (api, directory) => {
  const session = await createSession(api, directory)

  for (const enabled of [false, true]) {
    const description = await runJevvyCommand(api, session)
    const status = await api("POST", statusPath(directory), {})

    if (status.output.enabled !== enabled || status.output.idle !== undefined) throw new Error("Native /jevvy did not persist the expected state")

    if (description !== `Jevvy ${enabled ? "enabled" : "disabled"}`) throw new Error("Native /jevvy did not confirm its persisted state")
  }
}

/** Finishes setup while the server runs. */
export const verifyLiveSetup = async (api, directory, finishSetup) => {
  finishSetup()
  const status = await api("POST", statusPath(directory), {})

  if (status.output.problem !== undefined || status.output.enabled !== true) {
    throw new Error(`Jevvy needs a restart to notice finished setup: ${JSON.stringify(status)}`)
  }
}
