# Setup

Use `npx @jevvy/permissions init` for the guided path. This page covers manual installation and the OpenCode Desktop indicator.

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

The desktop header indicator is experimental because it uses OpenCode Desktop's experimental GUI API. Keep the plugin in the desktop app's global `opencode.json(c)` to load its GUI. Disabling its GUI in **Settings > Extensions > Plugins** hides the controls but does not disable permission review.

## Configuration

Provider presets, settings, and history operation are in [Configuration](configuration.md). Ask rule nomination is in [Delegate ask rules](review-asks.md).
