<div align="center">

# Jevvy

**Fast probabilistic judgments inside coding-agent workflows**

Plugins for coding agents, powered by fast decision models such as TypeSafe's [Jev](https://typesafe.ai).

</div>

## Jevvy Permissions

<p>
  <a href="https://www.npmjs.com/package/@jevvy/permissions"><img alt="npm version" src="https://img.shields.io/npm/v/%40jevvy%2Fpermissions?style=flat&labelColor=000000&color=000000" /></a>
  <a href="https://www.npmjs.com/package/@jevvy/permissions"><img alt="npm downloads" src="https://img.shields.io/npm/dm/%40jevvy%2Fpermissions?style=flat&labelColor=000000&color=000000" /></a>
</p>

Jevvy Permissions auto-approves harmless shell permission requests. Anything uncertain continues through your agent's normal permission flow.

### Permission contract

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/jevvy-permission-flow-dark.png" />
  <img src="./assets/jevvy-permission-flow-light.png" width="832" alt="Ask-mode permission flow. Your agent keeps final allow and deny decisions and asks not delegated to Jevvy. Jevvy checks delegated shell commands and approves each command once only when every check passes. Otherwise your agent asks you to approve. Automatic approval settings still apply." />
</picture>

Claude Code's command hook sees readable ask settings only. Managed, command-line, and session-only rules are not visible to it. See [Delegate ask rules](https://github.com/PanAchy/jevvy/blob/main/guides/review-asks.md) for which asks reach Jevvy.

## Requirements

- Node.js 22.19 or newer.
- OpenCode 2.3.0 or newer, Claude Code, or both. Claude-only use does not require OpenCode.

## Quickstart

```bash
npx @jevvy/permissions init
```

The setup command configures a provider and installs Jevvy in the harnesses you select. For manual installation, older OpenCode versions, and the desktop indicator, see [Setup](https://github.com/PanAchy/jevvy/blob/main/guides/setup.md).

To have your coding agent do it, paste this:

```text
Set up Jevvy Permissions for me by following https://raw.githubusercontent.com/PanAchy/jevvy/main/skills/setup-permissions/SKILL.md
```

To uninstall, run `npx @jevvy/permissions remove`. It asks before deleting your settings or review history.

## Supported providers

Jevvy Permissions supports OpenCode Zen, TypeSafe AI, OpenRouter, Vercel AI Gateway, Microsoft Decision, Cloudflare Clef, Laya, and OpenAI. It also supports custom System One-compatible endpoints.

Select one during `npx @jevvy/permissions init` or in [provider configuration](https://github.com/PanAchy/jevvy/blob/main/guides/configuration.md#providers-and-presets). Setup guides: [OpenAI](https://github.com/PanAchy/jevvy/blob/main/guides/openai.md), [Microsoft](https://github.com/PanAchy/jevvy/blob/main/guides/microsoft.md), [Cloudflare](https://github.com/PanAchy/jevvy/blob/main/guides/cloudflare.md), and [Laya](https://github.com/PanAchy/jevvy/blob/main/guides/laya.md).

## Demos

### OpenCode

![OpenCode demo showing a configured shell ask stays a human prompt, Jev approves a nonmatching complete command, and a risky command stays a human prompt](./assets/jevvy-demo.gif)

The isolated recording uses a test reviewer to request the nonmatching OpenCode approvals. Default host behavior is unchanged.

### Claude Code

![Claude Code demo showing a configured Bash ask stays a human prompt, Jev approves a nonmatching complete command, and a risky command stays a human prompt](./assets/jevvy-claude-demo.gif)

## Toggle Jevvy

| Host | Toggle | Indicator |
| --- | --- | --- |
| OpenCode | `/jevvy` or the command palette | Terminal footer, plus a header on Desktop 2.6.4 or newer |
| Claude Code | `/jevvy` | Terminal status row |

OpenCode applies the setting globally on the server. Claude Code keeps its own setting, independent of OpenCode. Turning auto-review off stops new reviews. Reviews already started finish normally. Host permission prompts and automatic approval settings stay unchanged.

The indicator is green when Jevvy is reviewing, red when you turned it off, and neutral when it cannot review or has nothing to review. When it is neutral, `/jevvy` says why instead of turning Jevvy off. You can also click the desktop indicator.

![The Jevvy indicator in the OpenCode terminal footer turning red from the command palette and green again](./assets/jevvy-toggle.gif)

The desktop header indicator is experimental. See [Setup](https://github.com/PanAchy/jevvy/blob/main/guides/setup.md#desktop-indicator) for the GUI requirement and its limits.

![Jevvy Desktop header states: green enabled, red disabled, neutral unavailable](./assets/jevvy-indicator.svg)

## Privacy

Reviews send the complete shell command and configured questions to your selected provider. Commands can contain secrets, and Jevvy does not redact or rewrite them.

Local review history is off by default. Set `metrics.enabled` to `true` in the global configuration. **Warning.** History stores commands verbatim and raw model answers for judged reviews, so the database can contain secrets. History is unavailable on Windows.

To inspect it, open `metrics/history.sqlite` beside the global configuration read-only with a SQLite client. See [Review history](https://github.com/PanAchy/jevvy/blob/main/guides/configuration.md#review-history) for the path, schema files, coverage limits, and privacy requirements.

## Configuration

Jevvy reads one global file at `~/.config/jevvy/jevvy.jsonc`. Project repositories cannot override it. JSONC comments and trailing commas are supported.

```jsonc
{
  "$schema": "https://raw.githubusercontent.com/PanAchy/jevvy/main/config.schema.json",
  "provider": "typesafe",
}
```

To see what Jevvy did with each request, turn on transcript notes during `init` or set `permissions.transcriptNotes.enabled` to `true`. See [Transcript notes](https://github.com/PanAchy/jevvy/blob/main/guides/configuration.md#transcript-notes).

Settings, approval questions, calibration, and history operation live in [Configuration](https://github.com/PanAchy/jevvy/blob/main/guides/configuration.md).
