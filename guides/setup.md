# Setup

Use `npx @jevvy/permissions init` for the guided path. This page covers setup without prompts, removal, manual installation, and the OpenCode Desktop indicator.

## Update or change settings

Run `npx @jevvy/permissions init` again. It updates Jevvy in the hosts you select, offers to keep your saved provider settings, and replaces an older pinned OpenCode version. Restart each host after an update. Settings changes apply without a restart.

## Without prompts

Add `--yes` and your choices to run setup from a script or a coding agent:

```bash
npx @jevvy/permissions init --yes --harness opencode --harness claude --provider zen
```

The API key comes from your saved settings, or from the provider's environment variable (`OPENCODE_API_KEY` for Zen), and is saved to your private Jevvy config. Use `--api-key-env NAME` to read another variable. Rerunning keeps your saved provider settings. `npx @jevvy/permissions init --help` lists every option.

For coding agents, `npx skills add PanAchy/jevvy --skill setup-permissions` installs a skill that covers setup and removal.

## Remove

```bash
npx @jevvy/permissions remove
```

This uninstalls Jevvy from the hosts you choose. It then asks whether to delete:

- your settings and saved API key
- your review history, which cannot be recovered
- the OpenCode rule that asks about every shell command, if you have it

The answer to each defaults to no. Settings and history are shared, so they can be deleted only once no host uses Jevvy. Without prompts, use `--yes` with `--delete-config`, `--delete-history`, or `--remove-shell-ask`.

## OpenCode

```bash
opencode plugin add @jevvy/permissions
```

Jevvy reviews shell commands that OpenCode would ask about. OpenCode asks about none by default, so `init` offers to add this rule to your global OpenCode config. For a manual install, add it to `permissions` yourself, before any specific shell rules:

```json
{ "action": "shell", "resource": "*", "effect": "ask" }
```

Jevvy Permissions 0.11.0 and newer require OpenCode 2.3.0 or newer. If you cannot upgrade OpenCode, pin Jevvy Permissions to a compatible release:

- OpenCode 2.2.2 through 2.2.7: `opencode plugin add @jevvy/permissions@0.10.2`
- OpenCode 2.0.27 through 2.2.1: `opencode plugin add @jevvy/permissions@0.9.0`
- OpenCode v2 before 2.0.27: `opencode plugin add @jevvy/permissions@0.5.1`

## Claude Code

```text
/plugin marketplace add PanAchy/jevvy
/plugin install jevvy-permissions@jevvy
```

## Desktop indicator

The header indicator needs OpenCode Desktop 2.6.4 or newer. It is experimental because it uses OpenCode Desktop's experimental GUI API. On older desktop versions the indicator does not appear, but Jevvy still reviews commands and `/jevvy` still works.

The first time, Desktop asks whether to enable the Jevvy Permissions plugin. Choose **Enable**. The one capability it requests, `server-rpc`, lets the indicator read and change Jevvy's on or off setting. Desktop asks again after an update that changes the indicator.

Keep the plugin in the desktop app's global `opencode.json(c)`. Disabling its GUI in **Settings > Extensions > Plugins** hides the indicator but does not disable permission review.

## Configuration

Provider presets, settings, and history operation are in [Configuration](configuration.md). Ask rule nomination is in [Delegate ask rules](review-asks.md).
