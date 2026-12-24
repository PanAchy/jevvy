# Claude Code adapter

Use Claude Code's synchronous `PermissionRequest` event with the `Bash` matcher. `PreToolUse` is outside Jevvy's approval-boundary contract.

- Decode the complete hook input before loading configuration or calling a provider.
- Emit only the documented one-action `allow` response. Never emit deny, ask, `updatedInput`, or `updatedPermissions`.
- Use a `SessionStart` `systemMessage` to report invalid configuration or missing credentials without making a permission decision.
- Permission-request abstention is exit 0 with zero stdout and stderr bytes. This includes Jev ask, timeout, malformed output, unavailable setup, provider failure, and unsupported input. Opt-in `permissions.transcriptNotes.enabled` adds only a `systemMessage`, never a decision.
- Claude Code does not display `systemMessage` from `PermissionRequest`. With notes on, the native module in `controls.js` runs the command hook as a child, logs its note, and forwards the event with `jevvy_reviewed: true` so the registered command hook stays silent. That marker can only suppress a review, never approve. Another hook's decision wins. Without a note, forward the original event so the registered hook reviews as usual.
- Keep hook protocol mapping in `evaluate.ts`, global reviewer setup in `hook.ts`, and process I/O in `main.ts`.
- Treat each command-hook invocation as its own process lifetime. Claude Code waits for that process to exit, so keep optional history writes short, bounded, and silent. Provider pauses are the only state shared between invocations. Do not add a daemon or durable judgment cache.
