---
"@jevvy/permissions": minor
---

### Configuration

`npx @jevvy/permissions init` now notices when OpenCode runs every shell command without asking, which leaves Jevvy nothing to review. It offers to add the rule that makes OpenCode ask, and changes your OpenCode config only if you say yes.

### Reliability

The OpenCode indicator is neutral instead of green when OpenCode never sends Jevvy a shell command to review. `/jevvy` explains why.
