---
"@jevvy/permissions": patch
---

### Fixes

When you replace or disconnect a key in OpenCode, Jevvy notices at the next review instead of using the old key until a restart. A slow or failing key lookup no longer holds up your shell commands.

The Jevvy indicator is now on, and can be turned off, when any of your OpenCode agents asks about shell commands, not only the build agent. Pressing a neutral indicator only explains why it is neutral and never turns Jevvy off. It also no longer keeps showing an old state when an answer is slow or lost.

Changing the configuration while OpenCode runs no longer drops recent reviews from the history.
