---
name: setup-permissions
description: Install, set up, change, or remove Jevvy Permissions, the shell command auto-approval plugin for OpenCode and Claude Code. Use when the user asks to install, configure, switch provider, troubleshoot setup, or uninstall Jevvy.
---

# Set up or remove Jevvy Permissions

Use Jevvy's own commands. Do not edit `jevvy.jsonc` or the host's plugin settings by hand when a command covers it.

**Never ask for, read, or repeat an API key.** If one is needed, have the user enter it in their own terminal.

## Install

Requires Node.js 22.19 or newer, and OpenCode 2.3.0 or newer, Claude Code, or both.

1. Ask the user which hosts to use (OpenCode, Claude Code) and which provider they have an account with.
2. Tell the user that Jevvy sends each complete shell command it reviews to that provider, unredacted. Continue only if they agree.
3. Run setup:

   ```bash
   npx --yes @jevvy/permissions init --yes --harness opencode --harness claude --provider zen
   ```

   Keep only the hosts they chose. `npx @jevvy/permissions init --help` lists every provider and option. Rerunning keeps saved settings, so `--provider` is needed only the first time or to switch.
4. If it reports no API key, ask the user to run `npx @jevvy/permissions init` in their own terminal, which asks for the key privately. Then skip to step 5.
5. If it says OpenCode runs shell commands without asking, explain the choice: Jevvy stays idle until OpenCode asks. With the change, Jevvy approves harmless commands and OpenCode asks the user about the rest. Only if they agree, rerun with `--shell-ask`.
6. Ask the user to restart each host.

For Laya, OpenAI, Microsoft, or Cloudflare, tell the user that Jevvy's default questions are not calibrated for that model. The `calibrate-permissions` skill covers this. Laya approves nothing until it has a calibrated policy.

## Update or change settings

- Update Jevvy: rerun setup with the same hosts, then have the user restart them.
- Transcript notes: rerun setup with `--transcript-notes` or `--no-transcript-notes`.
- Pause or resume reviews: the user runs `/jevvy` in the host.
- Everything else: [Configuration](https://github.com/PanAchy/jevvy/blob/main/guides/configuration.md).

## Remove

```bash
npx --yes @jevvy/permissions remove --yes
```

This uninstalls Jevvy everywhere it is installed, and keeps its settings and review history. Add `--harness` to remove it from one host only.

Ask the user before adding any of these:

- `--delete-config` deletes the settings and any saved API key.
- `--delete-history` deletes the review history, which cannot be recovered.
- `--remove-shell-ask` removes the OpenCode rule that asks about every shell command. OpenCode may then run commands without asking.

## If something fails

Report the message as shown. A nonzero exit means setup or removal did not finish. Do not work around a refused step by editing files.
