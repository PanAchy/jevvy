---
"@jevvy/permissions": patch
---

### Reliability

When your provider is down or not answering, commands no longer each wait for the timeout. After two failures in a row Jevvy stops asking for a minute, and your agent's normal permission flow continues. Commands Jevvy already reviewed keep their answer in OpenCode.

A pause requested by the provider, such as after a rate limit, now lasts at most five minutes, so adding credit takes effect without a restart. Claude Code now respects these pauses too, and a command the provider finds too large no longer counts as an outage.

Jevvy no longer stops reviewing silently if a Claude Code update adds a permission mode or drops a field that Jevvy does not use.
