---
"@jevvy/permissions": minor
---

### Configuration

`npx @jevvy/permissions remove` uninstalls Jevvy from OpenCode and Claude Code. It keeps your settings, saved API key, and review history unless you choose to delete them.

`init` and `remove` can also run without prompts, so scripts and coding agents can use them. Add `--yes` and your choices, for example `npx @jevvy/permissions init --yes --harness claude --provider zen`. API keys come from your saved settings or the environment, never from an option.

A new `setup-permissions` skill teaches coding agents to install, change, and remove Jevvy.
