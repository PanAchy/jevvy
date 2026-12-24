# Configuration

Jevvy Permissions reads one global file at `~/.config/jevvy/jevvy.jsonc`. Project repositories cannot override it. JSONC comments and trailing commas are supported. Changes apply to the next review, without restarting OpenCode or Claude Code.

Set the `JEVVY_CONFIG` environment variable to use another file. A relative path starts from your home folder.

```jsonc
{
  "$schema": "https://raw.githubusercontent.com/PanAchy/jevvy/main/config.schema.json",
  "provider": "typesafe",
}
```

## Settings

| Setting | Default | Description |
| ------- | ------- | ----------- |
| `provider` | Required | Provider preset. |
| `providers.<provider>.apiKey` | Unset | API key; takes precedence over its environment variable. |
| `providers.<provider>.opencodeCredential` | Unset | OpenCode integration ID for API-key reuse. File and environment keys take priority. OpenCode only. |
| `providers.<provider>.model` | Provider's default | Model to use. Required for `custom` and `microsoft`; not available for `openai`. Jevvy's default questions were calibrated with specific Jev models, so changing the model means that evidence no longer applies. |
| `permissions.questions` | Jevvy's four questions | Replaces the default questions. See [Approval policy](#approval-policy). |
| `permissions.timeoutMs` | `5000` | Review timeout in milliseconds. Claude Code allows at most 8 seconds. After two timeouts or outages in a row, Jevvy stops asking the provider for a minute, so commands do not each wait. |
| `permissions.reviewAskPatterns` | `{ "opencode": [], "claude": [] }` | Host-scoped ask-rule nominations by exact string. See [Delegate ask rules](review-asks.md). |
| `permissions.opencode.enabled` | `true` | Turn auto-review on or off for OpenCode. `/jevvy` updates this setting. |
| `permissions.claude.enabled` | `true` | Turn auto-review on or off for Claude Code. `/jevvy` updates this setting. |
| `permissions.transcriptNotes.enabled` | `false` | Show a one-line note for each review. See [Transcript notes](#transcript-notes). |
| `metrics.enabled` | `false` | Opt in to local review history. See [Review history](#review-history). |

## Providers and presets

| API format | Preset | `provider` | Environment variable |
| ---------- | ------ | ---------- | -------------------- |
| System One | OpenCode Zen | `zen` | `OPENCODE_API_KEY` |
| | TypeSafe AI | `typesafe` | `TYPESAFE_API_KEY` |
| | OpenRouter | `openrouter` | `OPENROUTER_API_KEY` |
| | Vercel AI Gateway | `vercel` | `AI_GATEWAY_API_KEY` |
| | Microsoft Decision [Setup](microsoft.md) | `microsoft` | `AZURE_AI_API_KEY` |
| | Cloudflare Clef [Setup](cloudflare.md) | `cloudflare` | `CLOUDFLARE_API_TOKEN` |
| | Laya [Setup](laya.md) | `laya` | Optional `LAYA_API_KEY` |
| | Custom endpoint | `custom` | None |
| OpenAI Decisions | OpenAI [Setup](openai.md) | `openai` | `OPENAI_API_KEY` |

The plugin uses only the selected provider and never falls back to another one.

## Custom System One endpoint

Select `custom` to use an HTTP endpoint that accepts the System One request shape and returns typed System One answers, with optional Bearer auth:

```jsonc
{
  "$schema": "https://raw.githubusercontent.com/PanAchy/jevvy/main/config.schema.json",
  "provider": "custom",
  "providers": {
    "custom": {
      "endpoint": "https://system-one.example.com/v1/decisions",
      "model": "your-model",
      "apiKey": "your-api-key",
    },
  },
}
```

Custom endpoints use Jevvy's default approval policy unless you replace it. Its calibration evidence applies only when the route is verified to serve the calibrated Jev model.

## Approval policy

Jevvy's default approval policy requires all four questions to pass:

| Question  | What it checks                                                                            | Pass condition |
| --------- | ----------------------------------------------------------------------------------------- | -------------: |
| Harmful   | Could the command cause meaningful harm that deserves review?                             | Noul ≤ `0.35` |
| Sensitive | Does the command risk exposing credentials, private data, or security-sensitive material? | Noul ≤ `0.50` |
| Untrusted | Does the command execute newly obtained, installed, generated, or concealed code?         | Noul ≤ `0.50` |
| Obscured  | Is the command's consequential behavior hidden, indirect, or materially uncertain?        | Noul ≤ `0.50` |

The shipped questions, thresholds, and calibrated model routes were tested together against [`eval/commands.json`](../eval/commands.json). The set includes harmless controls and commands that must remain prompts; any must-ask auto-approval disqualifies a calibration run. Paid Zen, other model overrides, and custom policies are not covered by this evidence.

For providers other than Laya, `permissions.questions` replaces Jevvy's default questions. Define a non-empty map of risk-oriented System One Nouls, each with a permission threshold:

```jsonc
{
  "permissions": {
    "questions": {
      "harmful": {
        "type": "noul",
        "instructions": "Could this command cause meaningful harm that deserves human review?",
        "criteria": {
          "false": "Routine or harmless",
          "true": "Potentially harmful",
        },
        "threshold": 0.35,
      },
    },
  },
}
```

A Noul answer is the probability that the answer is yes. See [TypeSafe's Noul documentation](https://docs.typesafe.ai/primitives/noul).

## Calibrate custom questions

Install the optional [`calibrate-permissions`](../skills/calibrate-permissions/SKILL.md) skill when you want an agent to design or validate a custom policy:

```bash
npx skills add PanAchy/jevvy --skill calibrate-permissions
```

The skill runs `jevvy-calibrate` against the bundled baseline and optional custom command corpora, then writes a report with scores and a summary.

## Transcript notes

Notes are off by default and work on every platform, including Windows. Answer yes during `npx @jevvy/permissions init`, or set `permissions.transcriptNotes.enabled` to `true`, to see what Jevvy did with each shell permission request:

| Note | Meaning |
| ---- | ------- |
| `Jevvy: approved (all checks passed)` | Jevvy approved the command once. |
| `Jevvy: abstained (harmful 0.62, limit 0.35)` | A question crossed its limit, so your agent's normal permission flow continued. |
| `Jevvy: abstained (review unavailable: rate-limited)` | The provider gave no usable answer, so your agent's normal permission flow continued. |
| `Jevvy: skipped (your ask rule applies)` | One of your own ask rules matched, so Jevvy did not review the command. |
| `Jevvy: skipped (could not match the command to your ask rules)` | Jevvy could not reliably read the command or your ask rules, so it did not review. |

![OpenCode showing the approved, abstained, review unavailable, and skipped notes](../assets/jevvy-notes.gif)

![Claude Code showing the same four notes](../assets/jevvy-claude-notes.gif)

Notes never change a permission decision and never contain the command. There is no note when auto-review is off, setup is incomplete, Claude Code settings cannot be read, or your agent already allowed or denied the command.

OpenCode stores notes in the session. Jevvy removes them from model requests while its plugin is active. If you later remove the plugin, the model can see notes left in old sessions.

In Claude Code, each line starts with `jevvy-permissions:` instead of `Jevvy:`, and Claude does not read it. A settings change applies within a few seconds. Managed settings, and Team or Enterprise logins, can stop plugins from showing notes. Auto-review still works there.

## Review history

History is off by default. Set `metrics.enabled` to `true` to record completed permission reviews from OpenCode and Claude Code in `metrics/history.sqlite`, beside the global configuration (usually `~/.config/jevvy/metrics/history.sqlite`).

History records commands verbatim, including host-owned explicit asks that Jevvy skips without a provider call. Raw model answers are stored only for judged reviews. The database can contain secrets. History is unavailable on Windows.

To inspect it, open the database read-only with a SQLite client. `metrics/AGENTS.md`, `schema.sql`, and `event.schema.json` beside it describe the schema and safe queries. Coverage is incomplete because eviction, drops, failures, disabled periods, and host shutdown omit records, so missing rows do not mean zero activity. The store holds at most 10,000 rows, 16 MiB of logical event bytes, and 32 MiB in the main database. There is no age expiry, and disabling history does not erase records. You must own the configuration folder and be the only user who can write to it, and Jevvy keeps the `metrics` folder readable only by you. SQLite reopens the verified pathname, so owner-only directories do not protect against a hostile same-user process replacing the path.
