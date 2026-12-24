# jevvy

Jevvy Permissions (`@jevvy/permissions`) is an allow-only reviewer for the shell approval requests of coding agents. It approves one request or abstains. Denial belongs to the user and the host.

Providers live in the private `packages/core`. Harness adapters live in `packages/permissions`. Keep the two independent. Read the `AGENTS.md` nearest to the code you change.

## Permission contract

- Enter at the host's approval boundary, after the host's own allow and deny rules.
- The user's own ask rules win. Review only asks that the user left to Jevvy, and abstain when you cannot tell.
- Show Jev the complete shell command, including operators, redirects, and directory changes. Every inquiry must allow.
- Every failure is an abstention: timeout, malformed answer, missing key, provider outage, internal error. Explain setup failures through host diagnostics.
- The judgment is Jev's. Local code decides only whose ask it is.
- An approval covers one action. Cached judgments live as long as the process.
- Configuration comes only from the user's global Jevvy path, so that a repository cannot choose the provider, key, questions, or thresholds.
- Two things reach disk: opt-in review history, and a provider pause that holds no command, decision, or key. Get the user's agreement before adding a third.
- Question wording, thresholds, and model are calibrated together. After changing one, recalibrate with `npm run calibrate`, which makes live provider calls.

## User files

- Write `jevvy.jsonc` through `src/config-file.ts`, which preserves comments and links and handles locks and crashes.
- Change host configuration only with the user's agreement, limited to Jevvy's own entries, and undo an edit that did not work.
- Delete only files Jevvy created, when the user chose to and every harness that may use them was checked.

## Code

- Effect is pinned to the version `@opencode/plugin` bundles. Bump it only when OpenCode does.
- Convert Effects to promises only at a process boundary.
- Put corner cases in names, types, and tests. Reserve comments for surprising behavior of software we do not control, such as SQLite, Node, or a host.
- Fix lint findings at their source.
- Tests are deterministic and need no credentials.

## Writing

- Write "Jevvy Permissions" at first mention in consumer docs, then "Jevvy".
- Use commas, colons, or periods in place of em dashes, everywhere.
- `docs/`, `ROADMAP.md`, `CONTEXT.md`, `.agents/`, and `.opencode/` are local and untracked. Durable decisions go in commit messages.

## Checks

- Gate commits on exit codes. A grep of test output also matches failures.
- Run smokes in the background, one at a time, and apart from `npm run check`. They rebuild the same `dist`.
- Add the `full-package-smoke` label to a PR that changes packaging, dependencies, installers, or platform-specific behavior. Remove it once the matrix has passed.
- A live OpenCode session is evidence only while its plugin status endpoint reports `jevvy.permissions` as `active`.

## Releases

- `main` takes squash-merged PRs with green CI. Every user-visible change needs a changeset.
- Merging the "chore: version packages" PR publishes to npm, so the user does it.
- Rewrite that PR's notes last, because every merge to `main` regenerates them. Write one short bullet per change, for users, under headings such as `Permission behavior`, `Reliability`, `Configuration`, `Fixes`, or `Breaking changes`. Keep the PR, commit, and contributor links.
- Claude Code installs from the generated `claude-plugin` branch and reads `.claude-plugin/marketplace.json` live from `main`. Only the release workflow and the version PR change them. Rerun the workflow's last job if it fails.
