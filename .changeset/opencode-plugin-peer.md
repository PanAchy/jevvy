---
"@jevvy/permissions": patch
---

### Reliability

Installing Jevvy Permissions no longer installs `@opencode/plugin` or the `tar`, `glob`, and `minimatch` packages it brought in. OpenCode supplies `@opencode/plugin` when it loads the plugin.
