# Setup

Use `npx @jevvy/permissions init` for the guided path. This page covers manual installation and the OpenCode Desktop indicator.

## OpenCode

```bash
opencode plugin add @jevvy/permissions
```

The OpenCode 2.0.27 requirement applies starting in Jevvy Permissions 0.6.0. For OpenCode v2 versions before 2.0.27, use Jevvy Permissions 0.5.1:

```bash
opencode plugin add @jevvy/permissions@0.5.1
```

## Claude Code

```text
/plugin marketplace add PanAchy/jevvy
/plugin install jevvy-permissions@jevvy
```

## Desktop indicator

The desktop header indicator is experimental because it uses OpenCode Desktop's experimental GUI API. Keep the plugin in the desktop app's global `opencode.json(c)` to load its GUI. Disabling its GUI in **Settings > Extensions > Plugins** hides the controls but does not disable permission review.

## Configuration

Provider presets, settings, and history operation are in [Configuration](configuration.md). Ask rule nomination is in [Delegate ask rules](review-asks.md).
