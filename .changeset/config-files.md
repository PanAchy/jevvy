---
"@jevvy/permissions": patch
---

### Configuration

Jevvy now keeps a linked `jevvy.jsonc`, as used by dotfile managers, instead of replacing the link with a separate file. Setup keeps your comments inside provider settings, and setup and Jevvy now name the same wrong provider setting instead of setup saying it is ready.

A relative `JEVVY_CONFIG` now starts from your home folder, not the current project.

### Fixes

- `remove --delete-config` and `--delete-history` stop when a host that may still use Jevvy could not be checked, and never delete a `metrics` folder that is not Jevvy's.
- Removing the OpenCode ask rule keeps your comments and can no longer break a compact config.
- A lock or unfinished file left by a crash no longer blocks changes, loses one, or keeps an API key on disk.
