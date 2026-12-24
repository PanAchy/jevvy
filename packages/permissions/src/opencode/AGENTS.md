# OpenCode adapter

- Keep policy in `evaluate.ts` and `../engine.ts`, and SDK wiring in `index.ts`.
- Use `@opencode/plugin/effect`. Tie every registration, fiber, and client to the plugin scope.
- Take an OpenCode key only through the integration API, and only the one that `opencodeCredential` names. OAuth connections stay unresolved.
- Keep transcript notes out of model requests.
- A live session is evidence only while the plugin status endpoint reports `jevvy.permissions` as `active`.
