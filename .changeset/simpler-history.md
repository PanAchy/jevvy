---
"@jevvy/permissions": patch
---

### Reliability

Review history now keeps every review when several agents work at once. With 24 Claude Code reviews at the same moment, only a third were stored before. In OpenCode, a review that could not be saved is kept and tried again instead of being dropped, and the warning stays until it is stored.

Claude Code reviews with history on also finish faster, because no worker thread is started for each command.

### Fixes

- History no longer stops for good after an update, or after a crash or full disk while it was being set up.
- Other files in the `metrics` folder, such as `.DS_Store`, no longer turn history off.
- After the system clock was wrong, the history no longer removes new reviews and keeps old ones.
