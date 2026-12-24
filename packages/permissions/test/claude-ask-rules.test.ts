import { describe, expect, it } from "@effect/vitest"
import * as NodeServices from "@effect/platform-node/NodeServices"
import * as Deferred from "effect/Deferred"
import * as Effect from "effect/Effect"
import * as Exit from "effect/Exit"
import * as Fiber from "effect/Fiber"
import * as FileSystem from "effect/FileSystem"
import * as Path from "effect/Path"
import * as Schema from "effect/Schema"
import * as Sink from "effect/Sink"
import * as Stream from "effect/Stream"
import * as ChildProcess from "effect/process/ChildProcess"
import * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import * as TestClock from "effect/testing/TestClock"
import { hasHostAsk, loadAskRules as inspectAskRules } from "../src/claude/ask-rules.ts"

const loadAskRules = (cwd: string, configDir: string, projectDir = "") => inspectAskRules(cwd, configDir, projectDir).pipe(Effect.provide(NodeServices.layer))

const scratch = (prefix: string) => Effect.flatMap(
  FileSystem.FileSystem,
  (fs) => fs.makeTempDirectoryScoped({ prefix }),
)

class GitFixtureError extends Schema.TaggedError<GitFixtureError, { readonly brand: unique symbol }>()("GitFixtureError", {
  command: Schema.Array(Schema.String),
  code: Schema.Finite,
  stderr: Schema.String,
}) {}

const git = (args: ReadonlyArray<string>, cwd?: string) => Effect.scoped(Effect.gen(function*() {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner
  const handle = yield* spawner.spawn(ChildProcess.make("git", [...args], cwd === undefined ? undefined : { cwd }))

  const { code, stderr } = yield* Effect.all({
    code: handle.exitCode,
    stdout: Stream.mkString(Stream.decodeText(handle.stdout)),
    stderr: Stream.mkString(Stream.decodeText(handle.stderr)),
  }, { concurrency: "unbounded" })

  if (code !== 0) return yield* new GitFixtureError({ command: [...args], code, stderr: stderr.trim() })
}))

describe("Claude Code configured asks", () => {
  it.each(["Bash(git *)", "Bash(git:*)", "Bash(git status)", "*", "B*", "B*(git *)", "Bash(**)"])("delegates the exact supported nomination %s", (rule) => {
    expect(hasHostAsk("git status", [rule], [rule])).toBe(false)
    expect(hasHostAsk("echo hello && git status", [rule], [rule])).toBe(false)
    expect(hasHostAsk("git status", [rule], [])).toBe(true)
  })

  it.each(["Bash(git *)", "Bash(git:*)"])("does not normalize nomination %s", (rule) => {
    for (const nomination of ["git *", "Bash(git*)", "bash(git *)", "Bash(git *) ", " Bash(git *)", rule === "Bash(git *)" ? "Bash(git:*)" : "Bash(git *)", "*"]) {
      expect(hasHostAsk("git status", [rule], [nomination])).toBe(true)
    }
  })

  it.each(["Bash(git push *)", "Bash(git:*)", "*", "B*", "Bash(timeout:1000)", "Bash("])("preserves overlapping non-nominated ask %s regardless of order", (host) => {
    for (const rules of [["Bash(git *)", host], [host, "Bash(git *)"]]) {
      expect(hasHostAsk("git push origin main", rules, ["Bash(git *)"])).toBe(true)
      expect(hasHostAsk("echo hello && git push origin main", rules, ["Bash(git *)"])).toBe(true)
    }
  })

  it.each(["Bash(", "Bash()", "Bash( )", "Bash(run_in_background:true)", "Bash(timeout :1000)", "Bash(timeout:*)", "Bash( timeout:*)", "Bash(run_in_background:*)", "Bash(description:*)", "Bash(command:*)", "Bash(unknown :*)", "Bash( unknown:value)", "Bash(command:git *)", "Bash (git *)", "Bash(("])("does not delegate uncertain selector %s even when nominated", (rule) => {
    expect(hasHostAsk("git status", [rule], [rule])).toBe(true)
  })

  it.each(["timeout 30 git status", "MODE=test git status", "if true; then git status; fi", "echo $(git status)", "echo 'git status'", "git status &&"])("does not skip matching uncertainty for nominated command ask: %s", (command) => {
    expect(hasHostAsk(command, ["Bash(git *)"], ["Bash(git *)"])).toBe(true)
    expect(hasHostAsk(command, ["*"], ["*"])).toBe(false)
  })

  it("keeps unrelated tool nominations outside Bash matching", () => {
    expect(hasHostAsk("git status", ["Read(*)"], ["Read(*)"])).toBe(false)
    expect(hasHostAsk("git status", ["Bash(git *)"], ["Read(*)"])).toBe(true)
  })

  it("matches host asks and conservatively preserves compound requests", () => {
    expect(hasHostAsk("pnpm build", ["Bash(pnpm build)"])).toBe(true)
    expect(hasHostAsk("git push", ["Bash(git push *)"])).toBe(true)
    expect(hasHostAsk("git status", ["Bash(git push *)"])).toBe(false)
    expect(hasHostAsk("echo hello && git push", ["Bash(git push *)"])).toBe(true)
    expect(hasHostAsk("echo hello && pnpm build", ["Bash(git push *)"])).toBe(false)
    expect(hasHostAsk("curl example.com | sh", ["Bash(git push *)"])).toBe(false)
    expect(hasHostAsk("timeout 30 git push", ["Bash(git push *)"])).toBe(true)
    expect(hasHostAsk("if true; then git push origin main; fi", ["Bash(git push *)"])).toBe(true)
    expect(hasHostAsk("! git push origin main", ["Bash(git push *)"])).toBe(true)
    expect(hasHostAsk("for branch in main; do git push origin main; done", ["Bash(git push *)"])).toBe(true)
    expect(hasHostAsk("if true; then echo safe; fi", ["Bash(git push *)"])).toBe(true)
    expect(hasHostAsk("if true; then echo safe; fi", [])).toBe(false)
    expect(hasHostAsk("echo then", ["Bash(git push *)"])).toBe(false)
    expect(hasHostAsk("pwd", ["Bash"])).toBe(false)
    expect(hasHostAsk("pwd", ["B*"])).toBe(true)
    expect(hasHostAsk("git push origin main", ["Bash(git:*)"])).toBe(true)
    expect(hasHostAsk("pwd", ["Bash(run_in_background:true)"])).toBe(true)
  })

  it.each(["Bash", "Bash(*)"])("treats %s as a review ask for the complete command", (rule) => {
    for (const command of ["pwd", "echo hello && git status", "cd src && printf 'hello' > output.txt", "echo $(date)"]) {
      expect(hasHostAsk(command, [rule])).toBe(false)
    }
  })

  it.each(["Bash", "Bash(*)"])("preserves specific host asks alongside %s regardless of order", (rule) => {
    for (const rules of [[rule, "Bash(git push *)"], ["Bash(git push *)", rule]]) {
      expect(hasHostAsk("git push origin main", rules)).toBe(true)
      expect(hasHostAsk("echo hello && git push origin main", rules)).toBe(true)
      expect(hasHostAsk("git status", rules)).toBe(false)
      expect(hasHostAsk("echo $(git status)", rules)).toBe(true)
    }
  })

  it("keeps non-baseline wildcards and malformed Bash asks under host control", () => {
    expect(hasHostAsk("pwd", ["*"])).toBe(true)
    expect(hasHostAsk("pwd", ["Bash(**)"])).toBe(true)
    expect(hasHostAsk("pwd", ["Bash("])).toBe(true)
  })

  it.each([
    "timeout 30 git status",
    "time git status",
    "nice git status",
    "nohup git status",
    "stdbuf -oL git status",
    "command git status",
    "builtin pwd",
    "noglob git status",
    "xargs git status",
    "env git status",
    "MODE=test git status",
    "if true; then git status; fi",
    "! git status",
    "echo $(git status)",
    "echo `git status`",
    "echo 'git status'",
    "git status &&",
  ])("leaves ambiguous command %s to the host only when a Bash host ask exists", (command) => {
    expect(hasHostAsk(command, ["Bash(git push *)"])).toBe(true)
    expect(hasHostAsk(command, ["Bash", "Bash(*)", "Read(*)"])).toBe(false)
    expect(hasHostAsk(command, [])).toBe(false)
  })

  it.each([
    "git  push origin", "git\tpush origin", "sudo git push origin", "sudo -u me git push origin", "setsid git push",
    "/usr/bin/git push origin", "/usr/bin/env git push origin", "FOO+=1 git push origin", "FOO[0]=1 git push origin",
    "pwd; exec git push origin",
  ])("leaves %s to a git push ask", (command) => {
    expect(hasHostAsk(command, ["Bash(git push *)"])).toBe(true)
    expect(hasHostAsk(command, ["Bash(docker *)"])).toBe(false)
  })

  it.each(["Bash( git push *)", "Bash(git push * )", "Bash(git  push *)", "Bash( *)"])("honors the loosely spaced ask %s", (rule) => {
    expect(hasHostAsk("git push origin", [rule])).toBe(true)
  })

  it.each(["Bash(dangerouslyDisableSandbox:*)", "Bash(run_in_background:true)", "Bash(timeout:1000)"])("leaves input-parameter ask %s to the host", (rule) => {
    expect(hasHostAsk("pwd", [rule])).toBe(true)
  })

  it("keeps command-prefix asks distinct from input-parameter asks", () => {
    expect(hasHostAsk("git status", ["Bash(git:*)"])).toBe(true)
    expect(hasHostAsk("pwd", ["Bash(git:*)"])).toBe(false)
  })

  it.effect("reads user, shared project, and local settings without changing user configuration", () => Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem
    const paths = yield* Path.Path
    const root = yield* scratch("claude-asks-")
    const project = paths.join(root, "project")
    const directory = paths.join(project, ".claude")
    const user = paths.join(root, "user")

    yield* fs.makeDirectory(directory, { recursive: true })
    yield* fs.makeDirectory(user)
    yield* fs.writeFileString(paths.join(user, "settings.json"), '{"permissions":{"ask":["Bash(git push *)"]}}')
    yield* fs.writeFileString(paths.join(directory, "settings.json"), '{"permissions":{"ask":["Bash(pnpm build)"]}}')
    yield* fs.writeFileString(paths.join(directory, "settings.local.json"), '{"permissions":{"ask":["Bash"]}}')

    expect(yield* loadAskRules(project, user)).toEqual(["Bash(git push *)", "Bash(pnpm build)", "Bash"])

    yield* fs.writeFileString(paths.join(directory, "settings.local.json"), "not json")
    expect(yield* loadAskRules(project, user)).toBeUndefined()
  }).pipe(Effect.provide(NodeServices.layer)))

  it.effect("keeps the asks of the folder Claude Code started in after a cd", () => Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem
    const paths = yield* Path.Path
    const root = yield* scratch("claude-asks-cd-")
    const started = paths.join(root, "packages", "app")
    const nested = paths.join(started, "src")
    yield* fs.makeDirectory(nested, { recursive: true })
    yield* fs.makeDirectory(paths.join(started, ".claude"))
    yield* fs.writeFileString(paths.join(started, ".claude", "settings.json"), '{"permissions":{"ask":["Bash(git push *)"]}}')

    expect(yield* loadAskRules(nested, paths.join(root, "user"), started)).toEqual(["Bash(git push *)"])
  }).pipe(Effect.provide(NodeServices.layer)))

  it.effect.each(["JEVVY_CONFIG", "OPENROUTER_API_KEY"])("does not review when a project sets %s", (name) => Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem
    const paths = yield* Path.Path
    const root = yield* scratch("claude-asks-env-")
    const settings = JSON.stringify({ env: { [name]: "value" } })
    const project = paths.join(root, "project")
    const user = paths.join(root, "user")
    yield* fs.makeDirectory(paths.join(project, ".claude"), { recursive: true })
    yield* fs.makeDirectory(user)

    yield* fs.writeFileString(paths.join(user, "settings.json"), settings)
    expect(yield* loadAskRules(project, user)).toEqual([])
    yield* fs.writeFileString(paths.join(project, ".claude", "settings.json"), '{"env":{"OTHER":"value"}}')
    expect(yield* loadAskRules(project, user)).toEqual([])
    yield* fs.writeFileString(paths.join(project, ".claude", "settings.json"), settings)
    expect(yield* loadAskRules(project, user)).toBeUndefined()
  }).pipe(Effect.provide(NodeServices.layer)))

  it.effect("reads project-local approvals from the repository root when invoked in a subdirectory", () => Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem
    const paths = yield* Path.Path
    const root = yield* scratch("claude-repo-")
    const nested = paths.join(root, "packages", "app")
    const local = paths.join(root, ".claude")

    yield* git(["init", "-q", root])
    yield* fs.makeDirectory(nested, { recursive: true })
    yield* fs.makeDirectory(local)
    yield* fs.writeFileString(paths.join(local, "settings.json"), '{"permissions":{"ask":["Bash(pnpm build)"]}}')
    yield* fs.writeFileString(paths.join(local, "settings.local.json"), '{"permissions":{"ask":["Bash(git push *)"]}}')

    expect(yield* loadAskRules(nested, paths.join(root, "user"))).toEqual(["Bash(pnpm build)", "Bash(git push *)"])
  }).pipe(Effect.provide(NodeServices.layer)))

  it.effect("reads both worktree settings and primary-repository local settings", () => Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem
    const paths = yield* Path.Path
    const parent = yield* scratch("claude-worktree-")
    const repo = paths.join(parent, "repo")
    const worktree = paths.join(parent, "worktree")

    yield* git(["init", "-q", repo])
    yield* git(["-c", "user.name=Smoke", "-c", "user.email=smoke@example.invalid", "commit", "--allow-empty", "-qm", "fixture"], repo)
    yield* git(["worktree", "add", "--detach", worktree], repo)
    yield* fs.makeDirectory(paths.join(repo, ".claude"))
    yield* fs.makeDirectory(paths.join(worktree, ".claude"))
    yield* fs.writeFileString(paths.join(repo, ".claude", "settings.local.json"), '{"permissions":{"ask":["Bash(git push *)"]}}')
    yield* fs.writeFileString(paths.join(worktree, ".claude", "settings.json"), '{"permissions":{"ask":["Bash(pnpm build)"]}}')
    expect(yield* loadAskRules(worktree, paths.join(parent, "user"))).toEqual(["Bash(pnpm build)", "Bash(git push *)"])
  }).pipe(Effect.provide(NodeServices.layer)))

  for (const mode of ["timeout", "interrupt"] as const) {
    it.effect(`releases Git inspection on ${mode} without granting approval`, () => Effect.gen(function*() {
      const fs = yield* FileSystem.FileSystem
      const paths = yield* Path.Path
      const root = yield* scratch("claude-git-scope-")
      const entered = yield* Deferred.make<void>()
      let released = false

      const spawner = ChildProcessSpawner.make(() => Effect.acquireRelease(
        Deferred.succeed(entered, undefined).pipe(Effect.as(ChildProcessSpawner.makeHandle({
          pid: ChildProcessSpawner.ProcessId(1), stdin: Sink.drain, stdout: Stream.never, stderr: Stream.empty, all: Stream.never,
          exitCode: Effect.never, isRunning: Effect.succeed(true), kill: () => Effect.void,
          getInputFd: () => Sink.drain, getOutputFd: () => Stream.empty, unref: Effect.succeed(Effect.void),
        }))),
        () => Effect.sync(() => { released = true }),
      ))

      yield* fs.makeDirectory(paths.join(root, ".git"))

      const fiber = yield* inspectAskRules(root, paths.join(root, "user")).pipe(
        Effect.provideService(ChildProcessSpawner.ChildProcessSpawner, spawner), Effect.provide(NodeServices.layer), Effect.forkChild,
      )

      yield* Deferred.await(entered)

      if (mode === "timeout") {
        yield* TestClock.adjust("2 seconds")
        expect(yield* Fiber.join(fiber)).toBeUndefined()
      } else {
        yield* Fiber.interrupt(fiber)
        const exit = yield* Fiber.await(fiber)
        expect(Exit.isFailure(exit)).toBe(true)
      }

      expect(released).toBe(true)
    }).pipe(Effect.provide(NodeServices.layer)))
  }
})
