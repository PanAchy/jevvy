---
"@jevvy/permissions": patch
---

Report history as incomplete when a worker exits abnormally or faults after acknowledging close, or acknowledges a command out of order. Observations after history has terminally failed are not buffered, so they cannot produce a later overflow diagnostic.
