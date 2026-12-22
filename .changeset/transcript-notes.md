---
"@jevvy/permissions": minor
---

### Breaking changes

The OpenCode integration now requires OpenCode 2.3.0 or newer. On OpenCode 2.2.2 through 2.2.7, pin `@jevvy/permissions@0.10.2`.

### Configuration

Add default-off `permissions.transcriptNotes.enabled` to show whether Jevvy approved, abstained from, or skipped each shell permission request in OpenCode and Claude Code. Works on Windows. `npx @jevvy/permissions init` asks whether to turn it on.
