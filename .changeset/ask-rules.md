---
"@jevvy/permissions": patch
---

### Permission behavior

Jevvy now leaves more commands to you when your own ask rules may cover them.

In Claude Code, an ask rule such as `Bash(git push *)` now also covers `sudo git push`, `/usr/bin/git push` and extra spaces, in the command or in the rule. Rules from the folder you started in still apply after a `cd`. Requests to run outside the sandbox are always left to you. A project can no longer point Jevvy at another configuration or provider key through its Claude Code settings: Jevvy does not review commands there.

In OpenCode, Jevvy no longer answers a request that another plugin raised for a command your rules allow, or one that OpenCode could not analyze while you have a specific shell ask rule.
