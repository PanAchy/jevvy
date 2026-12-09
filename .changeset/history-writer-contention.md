---
"@jevvy/permissions": patch
---

History keeps an observation when another writer still holds the database, and the worker reports ready before that wait so a hook that is shutting down does not see a late ready message.
