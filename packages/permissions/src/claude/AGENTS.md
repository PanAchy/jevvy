# Claude Code adapter

- Review on `PermissionRequest`. `PreToolUse` runs before Claude Code's own rules, so it is outside the contract.
- Answer with a one-action `allow`, or abstain with exit 0 and nothing on stdout or stderr. A transcript note may add only a `systemMessage`.
- The hook does not learn which rule matched. Inspect the visible settings files, and abstain when they or the command cannot be identified reliably.
- Claude Code does not show a `systemMessage` from `PermissionRequest`. `controls.js` therefore runs the hook itself, logs the note, and forwards the event with `jevvy_reviewed: true`. That marker may only suppress a review.
- Each review is a new process, and Claude Code waits for it to exit. Keep work after the answer short.
- After changing the manifest, hook registration, or bundle, run `npm run build:permissions && npm run smoke:claude`. `npm run smoke:claude:permissions` drives real permission prompts and needs the Claude Code version pinned in CI.
