# jevvy

Jevvy is a home for Jev-powered coding-agent plugins. `@jevvy/permissions` is currently the only public package. It is an allow-only reviewer for host-provided shell approval requests. It never blocks. The user and host remain the only sources of denial.

## Product language

- Use **Jevvy** for the project or brand, **Jevvy Permissions** for the product, and `@jevvy/permissions` for npm package references and commands.
- Introduce the product by its full name in consumer docs, setup/help text, and compatibility warnings. Use Jevvy as shorthand after that and in compact indicators. Preserve existing command names, config paths, and internal identifiers.
- Scope host-version requirements to the affected integration. Claude-only use does not require OpenCode. State the release where a compatibility requirement starts; keep current versions and pinning instructions in consumer docs rather than duplicating them here.

## Architecture

```text
packages/core/                 private provider-neutral judgment module
  src/types                    JSON, noul question, answer, and Effect client port
  src/system-one               shared System One HTTP adapter and wire schemas
  src/openrouter               OpenRouter provider configuration
  src/typesafe                 TypeSafe provider configuration
  src/vercel                   Vercel AI Gateway provider configuration
  src/zen                      OpenCode Zen provider configuration and compatibility parser
  src/openai                   OpenAI provider configuration
  src/microsoft                Microsoft provider configuration
  src/cloudflare               Cloudflare provider configuration
  src/laya                     Laya provider configuration
  src/custom                   user-configured System One endpoint
packages/permissions/          public `@jevvy/permissions` product
  src/config                   global provider credentials and permission policy
  src/config-file              every write to jevvy.jsonc, under the lock in src/config-lease
  src/provider-health          pauses after provider outages and rate limits
  src/review-control           per-harness toggle
  src/history                  optional review history shared by both harnesses
  src/init                     setup and removal planning, secure config writes, and harness installation
  src/questions                shipped inquiries and thresholds
  src/engine                   ask/allow policy, timeout, and process cache
  src/claude/evaluate          Claude Code hook input and output mapping
  src/claude/hook              global reviewer setup and hook protocol
  src/claude/controls          native Claude Code module for the toggle, indicator, and notes
  src/opencode/evaluate        OpenCode truth table without SDK wiring
  src/opencode/setup           OpenCode setup diagnostics
  src/opencode/index           OpenCode plugin adapter
eval/                          explicit maintainer-only live calibration
```

Providers and harnesses are independent dimensions inside the product. Every provider belongs to the private core module. OpenCode and Claude Code belong to the permissions adapter. Future harness adapters belong in `@jevvy/permissions`.

## Permission contract

- Enter through a host approval boundary, never a general pre-tool event.
- Preserve every host `allow` or `deny` finalized before Jevvy without a Jev call. When a harness exposes the finalized effect, review only `ask`.
- Document where each adapter runs and which native reviewers, prompts, or automatic outcomes remain after abstention.
- Review the complete shell command as one resource so operators, redirects, and working-directory changes remain visible to Jev. Every inquiry must allow.
- A review ask invites Jevvy review: OpenCode's exact `shell / * / ask`, or Claude Code's exact `Bash` or `Bash(*)` entry in `permissions.ask`. Global `permissions.reviewAskPatterns.opencode` additionally nominates winning ask resource-pattern strings for shell requests across effective rule sources; `.claude` nominates complete visible ask entries for Bash requests. Nomination uses exact membership, identifies rules rather than commands, and preserves uncertainty checks. Matching non-nominated Claude asks remain host-owned regardless of ordering. The host may prompt or automatically accept after abstention.
- OpenCode supplies effective agent and session rules. Claude Code's command hook does not expose matched rules, so inspect visible settings files and preserve matching host asks regardless of review-ask ordering; document uncovered sources. Abstain if the complete command or inspected configuration cannot be identified reliably.
- Map Jev allow to one-action host approval without creating a durable rule.
- Map Jev ask, timeout, malformed output, missing credentials, and provider failure to abstention. Abstention leaves the host's remaining permission flow unchanged.
- Read each harness's toggle when starting a review. OFF skips new reviews and cache lookups; started reviews finish normally. The toggle never changes host prompting or automatic acceptance.
- Surface actionable setup failures through host diagnostics without turning them into permission decisions.
- Limit local host-rule matching to distinguishing review asks from host asks. Never add local command verdicts, task authorization, credential detection, redaction, durable rules, or persistent decision records.
- Persist nothing about reviews, with two exceptions. The first is default-off global `metrics.enabled`: bounded, best-effort OpenCode and Claude Code per-review history in the separate private global `metrics/` directory. Verbatim commands and raw answers may contain secrets. Keep random event identities, actual judging models, review durations and allowlisted failure fields. Never copy provider credentials, question instructions, thresholds or separate host/user/task identity fields. Capacity eviction and drops make coverage incomplete. There is no age-based expiry. See History below.
- The second is `jevvy-provider-health.json` beside the configuration, because each Claude Code review is a new process. It holds only the failure kind, timing, and a hash of the provider settings, never commands, decisions, provider messages, or keys. A missing or broken file only costs one more provider request.
- After two provider failures in a row, or a rate limit, pause reviews and abstain at once. No pause lasts longer than five minutes, so recovery is noticed without a restart.
- Default-off global `permissions.transcriptNotes.enabled` shows one line per review through host messages: outcome, crossed question names, scores, limits and failure kind only. Never include the command or provider messages, change a decision, or let note failures surface. Keep OpenCode notes out of model requests.
- Read Jevvy questions, thresholds, and credential-source settings only from the global Jevvy path. Repositories must not control Jevvy's provider credentials, questions, or thresholds.
- Prefer the globally configured provider key, then its environment variable. OpenCode alone may fall back to an API key explicitly selected by global `providers.<name>.opencodeCredential`, through its integration API. Skip OAuth connections without resolving them; never read `auth.json` directly. Other host configuration reads remain limited to distinguishing review asks from host asks.
- Cache valid allow and ask judgments for the owning process lifetime. Do not cache unavailable results.

Question wording, thresholds, and model identity are one calibrated policy. A provider-specific model ID may reuse calibration only when its route is verified to serve the same model. Custom questions are supported, but only shipped defaults can carry Jevvy calibration evidence.

## User files

- Change `jevvy.jsonc` only through `src/config-file`. It keeps comments and links, holds the lock, and removes what a crashed write left behind.
- Edit OpenCode's configuration only after the user agrees, change only Jevvy's own rule, and undo the edit when it did not have the intended effect.
- `remove` deletes data only when the user chose to and no harness that may still use it is left unchecked. Never delete a file that Jevvy did not create.

## History

- Both harnesses store rows through the one synchronous function in `src/history/history-store.ts`, which takes the SQLite write lock first and waits its turn. Claude Code waits for a hook to exit, so its hook calls the function directly. OpenCode calls it in a worker thread and keeps failed batches in bounded memory to send again.
- Never open the database file outside SQLite. Closing it drops the locks that the process holds.
- History trouble never changes or fails a review. After a crash, a full disk, or an update, the next write must recover by itself.
- The history smokes require exactly one row for every expected review. Do not make them tolerate losses.

## Repo policy

Source, workflows, consumer docs, `AGENTS.md`, and licenses are tracked. Local agent and OpenCode workspace setup, research reports, design notes, ADRs, `ROADMAP.md`, and the `CONTEXT.md` glossary stay local and untracked under `.agents/`, `.opencode/`, `docs/`, or an ignored root path. Record durable code decisions in commit messages and keep domain language sharp in `CONTEXT.md`.

## Effect pinning

The repository pins the exact Effect version bundled by `@opencode/plugin`. Core, permissions, Effect platform packages, and Effect test tooling must use that version. Bump them only when OpenCode does. Keep effects and typed errors intact across internal module interfaces. Convert to promises only at an external process interface that requires one.

## Effect conventions

- Prefer Effect filesystem, path, clock, scheduling, and process modules over direct Node APIs. Isolate necessary native interop in host adapters, the configuration lock, and the history store.
- Name public and domain-significant workflows with stable `Effect.fn("Domain.operation")` identifiers.
- Model domain failures with `Schema.TaggedError` and yield them directly inside `Effect.gen`. Preserve interruption as control flow rather than converting it to provider unavailability.
- Decode unknown input once at the boundary that owns it. Prefer Schema codecs for JSON wire formats over manual parsing in implementation code.
- Introduce `Context.Service` and `Layer` for dependencies that are shared, replaceable, or lifecycle-bound. Keep small pure factories as factories.

## Branches and PRs

`main` gets changes only through PRs with green CI. Use `feat/x`, `fix/x`, and `chore/x` branches. Squash-merge one clean commit per PR. Every user-visible change gets a changeset. Release tags are package-qualified, such as `@jevvy/permissions@0.1.0`. Never force-push `main`.

## Release notes

- Keep notes terse: one short bullet per user-visible change. Retain essential setup, privacy and compatibility caveats; leave implementation details in docs.

Write public changelog entries and GitHub release notes for users rather than around Changesets bump types. Use only relevant headings such as `New harnesses`, `New providers`, `Permission behavior`, `Configuration`, `Reliability`, `Fixes`, and `Breaking changes`; omit empty sections. Keep `major`, `minor`, and `patch` in changeset metadata rather than public section headings. Preserve generated PR, commit, and contributor attribution links when reshaping a release entry.

Reshape the version PR last. Every merge to `main` regenerates it and discards the edits. Merging it publishes the release.

## Harness dev loops

Run `npm run smoke:opencode` to verify the packed plugin reports an actionable setup failure without configuration and activates for a configured credential-free custom endpoint. Local dogfood configuration stays untracked. Confirm `jevvy.permissions` is `active` through OpenCode's plugin status endpoint before treating any live session behavior as evidence.

Run `npm run smoke:package`, `npm run smoke:opencode`, and `npm run smoke:claude:permissions` as background jobs because they can take several minutes. Do not overlap them with `npm run check` or other builds because the build scripts clean `dist`.

Add the `full-package-smoke` label to a PR for one Linux, Windows, and macOS x64/arm64 package matrix when it changes package files, exports, bins, bundled artifacts, dependencies, build tooling, installers, or platform-specific filesystem or process behavior. Remove the label after the matrix completes so later pushes use normal PR CI.

Claude Code installs from the `claude-plugin` branch, not npm: it fetches npm sources as remote tarballs, which npm 12 refuses by default. The release workflow's last job stages that branch from the published npm package with `scripts/publish-claude-plugin.mjs`. Never edit the branch by hand, and rerun that job if it fails. Claude Code also reads `.claude-plugin/marketplace.json` live from `main`, so only the version PR changes it, through `npm run changeset:version`. Never change its source in another PR.

Run `npm run build:permissions && npm run smoke:claude` after changing the Claude Code plugin manifest, hook registration, or bundle path. The smoke validates both manifests and loads the plugin into an isolated Claude Code host. Run `npm run smoke:package` to verify the packed hook remains dependency-free and silent on abstention. `npm run smoke:claude:permissions` drives real native permission flows through an isolated interactive host with localhost fake providers; it requires a POSIX Python PTY and the CI-pinned Claude executable, not an authenticated account.

## Commit discipline

Never gate a commit on grep of test output. Grep also matches failing summaries. Gate on exit codes and amend immediately if a red commit slips through.

## Writing style

No em dashes anywhere: replies, code strings, docs, or commits.

Code comments are an anti-pattern. Express corner cases and exceptions through code structure, names, and tests instead.

## Test surface

Core and engine tests are deterministic and credential-free. Use `it.effect` for Effect workflows and ordinary `it` for pure code. OpenCode behavior is tested through `createEvaluate` and fake reviewers. Real provider calls belong only in the explicit calibration harness.

## Lint

Fix lint findings at their source. Never silence or weaken a rule just to pass.
