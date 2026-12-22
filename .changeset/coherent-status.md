---
"@jevvy/permissions": minor
---

### Configuration

OpenCode picks up changes to `jevvy.jsonc` without a restart, including finishing setup after the plugin is installed.

### Reliability

The indicator means the same thing in the OpenCode terminal, OpenCode Desktop, and Claude Code: green when Jevvy is reviewing, red when you turned it off, and neutral when it cannot review or has nothing to review. When it is neutral, `/jevvy` says why instead of turning Jevvy off. In Claude Code, `/jevvy` now also confirms each change.

### Fixes

Review history works when other users can read your Jevvy configuration folder, which is the usual default. Only you may write to it, and the history itself stays private to you.
