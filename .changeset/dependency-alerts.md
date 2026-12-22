---
"@jevvy/permissions": patch
---

### Reliability

Update the OpenCode plugin SDK to 2.6.7, which brings in a patched `cross-spawn`. Jevvy does not load `cross-spawn` itself, but installing Jevvy also installed the vulnerable version.
