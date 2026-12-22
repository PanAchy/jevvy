---
"@jevvy/permissions": minor
---

### Configuration

Running `npx @jevvy/permissions init` again now offers your saved provider first and keeps its settings and API key if you want. It also updates Jevvy to the newest version in each agent, and replaces an older pinned OpenCode version instead of installing a second copy.

### Reliability

Configuration errors name the setting to fix, without showing its value. Setup reports a broken configuration before asking any questions.

If setup fails in one agent, it still finishes the other and says which one needs attention.
