# @jevvy/permissions

## 0.11.1

### Permission behavior

- [#138](https://github.com/PanAchy/jevvy/pull/138) [`dfb4c18`](https://github.com/PanAchy/jevvy/commit/dfb4c1826d9bc72b251b9cb0fc8221fc4ea609de) - In Claude Code, your ask rules now cover more ways to write the same command. A rule such as `Bash(git push *)` also covers `sudo git push`, `/usr/bin/git push`, and extra spaces. Rules from the folder you started in still apply after a `cd`.

- [#138](https://github.com/PanAchy/jevvy/pull/138) [`dfb4c18`](https://github.com/PanAchy/jevvy/commit/dfb4c1826d9bc72b251b9cb0fc8221fc4ea609de) - Claude Code requests to run outside the sandbox are always left to you. Jevvy also no longer reviews commands in a project whose Claude Code settings change Jevvy's configuration or provider key.

- [#138](https://github.com/PanAchy/jevvy/pull/138) [`dfb4c18`](https://github.com/PanAchy/jevvy/commit/dfb4c1826d9bc72b251b9cb0fc8221fc4ea609de) - In OpenCode, Jevvy no longer answers a request that another plugin raised for a command your rules allow, or one that OpenCode could not analyze while you have a specific shell ask rule.

### Reliability

- [#139](https://github.com/PanAchy/jevvy/pull/139) [`4d4087f`](https://github.com/PanAchy/jevvy/commit/4d4087f287ad02a1430f896719f822f04eba3cd3) - When your provider is down, commands no longer each wait for the timeout. After two failures in a row, Jevvy stops asking for a minute and your agent's normal permission flow continues.

- [#139](https://github.com/PanAchy/jevvy/pull/139) [`4d4087f`](https://github.com/PanAchy/jevvy/commit/4d4087f287ad02a1430f896719f822f04eba3cd3) - A pause requested by the provider, such as after a rate limit, lasts at most five minutes, so adding credit takes effect without a restart. Claude Code now respects these pauses too.

- [#139](https://github.com/PanAchy/jevvy/pull/139) [`4d4087f`](https://github.com/PanAchy/jevvy/commit/4d4087f287ad02a1430f896719f822f04eba3cd3) - Jevvy no longer stops reviewing silently when a Claude Code update adds a permission mode or drops a field that Jevvy does not use.

- [#140](https://github.com/PanAchy/jevvy/pull/140) [`158dcc6`](https://github.com/PanAchy/jevvy/commit/158dcc672b2ad11b8c889a7dd21deedb0af22d60) - When you replace or disconnect a key in OpenCode, Jevvy notices at the next review instead of after a restart. A key lookup that does not answer delays a command by at most two seconds.

- [#142](https://github.com/PanAchy/jevvy/pull/142) [`9a16fc1`](https://github.com/PanAchy/jevvy/commit/9a16fc16b3d2a4b2ab633a1743c9787821a0e6eb) - Review history stores far more reliably when several agents work at once. Before, 24 Claude Code reviews at the same moment stored only a third. A review now waits up to five seconds for its turn. Claude Code reviews with history on also finish faster.

- [#142](https://github.com/PanAchy/jevvy/pull/142) [`9a16fc1`](https://github.com/PanAchy/jevvy/commit/9a16fc16b3d2a4b2ab633a1743c9787821a0e6eb) - OpenCode keeps a review that could not be saved and tries again, instead of dropping it.

- [#136](https://github.com/PanAchy/jevvy/pull/136) [`886b7cf`](https://github.com/PanAchy/jevvy/commit/886b7cf4a561aba083e45c8a38de42d9126dc972) - Installing Jevvy no longer installs `@opencode/plugin` or the `tar`, `glob`, and `minimatch` packages it brought in. OpenCode supplies the plugin SDK itself.

### Configuration

- [#141](https://github.com/PanAchy/jevvy/pull/141) [`fb40f6f`](https://github.com/PanAchy/jevvy/commit/fb40f6fa33f2ac2673533eb4bb3afff9148cedc3) - Jevvy edits a linked `jevvy.jsonc`, as used by dotfile managers, instead of replacing the link with a separate file. Setup keeps your comments inside provider settings.

- [#141](https://github.com/PanAchy/jevvy/pull/141) [`fb40f6f`](https://github.com/PanAchy/jevvy/commit/fb40f6fa33f2ac2673533eb4bb3afff9148cedc3) - A relative `JEVVY_CONFIG` now starts from your home folder, not the current project.

- [#141](https://github.com/PanAchy/jevvy/pull/141) [`fb40f6f`](https://github.com/PanAchy/jevvy/commit/fb40f6fa33f2ac2673533eb4bb3afff9148cedc3) - Setup no longer says it is ready when Jevvy would reject a provider setting. Both name the setting to fix.

### Fixes

- [#141](https://github.com/PanAchy/jevvy/pull/141) [`fb40f6f`](https://github.com/PanAchy/jevvy/commit/fb40f6fa33f2ac2673533eb4bb3afff9148cedc3) - `remove --delete-config` and `--delete-history` stop when an agent that may still use Jevvy could not be checked.

- [#141](https://github.com/PanAchy/jevvy/pull/141) [`fb40f6f`](https://github.com/PanAchy/jevvy/commit/fb40f6fa33f2ac2673533eb4bb3afff9148cedc3) - Removing the OpenCode ask rule keeps your comments and can no longer break a compact config.

- [#141](https://github.com/PanAchy/jevvy/pull/141) [`fb40f6f`](https://github.com/PanAchy/jevvy/commit/fb40f6fa33f2ac2673533eb4bb3afff9148cedc3) - A crash while changing the configuration no longer blocks or loses later changes, and an API key it left in a temporary file is removed at the next change.

- [#140](https://github.com/PanAchy/jevvy/pull/140) [`158dcc6`](https://github.com/PanAchy/jevvy/commit/158dcc672b2ad11b8c889a7dd21deedb0af22d60) - The indicator is on, and can be turned off, when any of your OpenCode agents asks about shell commands, not only the build agent. It no longer keeps showing an old state when an answer is slow or lost.

- [#142](https://github.com/PanAchy/jevvy/pull/142) [`9a16fc1`](https://github.com/PanAchy/jevvy/commit/9a16fc16b3d2a4b2ab633a1743c9787821a0e6eb) - Review history no longer stops for good after an update, a crash, or a full disk, or because of another file in its folder, such as `.DS_Store`.

- [#142](https://github.com/PanAchy/jevvy/pull/142) [`9a16fc1`](https://github.com/PanAchy/jevvy/commit/9a16fc16b3d2a4b2ab633a1743c9787821a0e6eb) - After the system clock was wrong, review history no longer removes new reviews and keeps old ones.

## 0.11.0

### Breaking changes

- [#124](https://github.com/PanAchy/jevvy/pull/124) [`0e616b9`](https://github.com/PanAchy/jevvy/commit/0e616b9cb28cb517e87761e275c18baae7f6da5e) - The OpenCode integration now requires OpenCode 2.3.0 or newer. On OpenCode 2.2.2 through 2.2.7, pin `@jevvy/permissions@0.10.2`. Claude Code support is unchanged.

- [#129](https://github.com/PanAchy/jevvy/pull/129) [`11f3e29`](https://github.com/PanAchy/jevvy/commit/11f3e29e91f49316194ac73fae9b6a31adb4b670) - The desktop header indicator works again on the rebuilt OpenCode Desktop, and now needs Desktop 2.6.4 or newer. Desktop asks once whether to enable it. On older versions the indicator no longer appears, but Jevvy still reviews commands and `/jevvy` still works.

### Configuration

- [#127](https://github.com/PanAchy/jevvy/pull/127) [`4c52b23`](https://github.com/PanAchy/jevvy/commit/4c52b239af5c59ce81d9761e8fa324ac76b87a90) - Remove Jevvy from OpenCode and Claude Code with `npx @jevvy/permissions remove`. It keeps your settings, saved API key, and review history unless you choose to delete them.

- [#127](https://github.com/PanAchy/jevvy/pull/127) [`4c52b23`](https://github.com/PanAchy/jevvy/commit/4c52b239af5c59ce81d9761e8fa324ac76b87a90) - Run `init` and `remove` without prompts from scripts and coding agents, for example `npx @jevvy/permissions init --yes --harness claude --provider zen`. API keys come from your saved settings or the environment, never from an option. The new `setup-permissions` skill teaches coding agents to install, change, and remove Jevvy.

- [#128](https://github.com/PanAchy/jevvy/pull/128) [`7d2c732`](https://github.com/PanAchy/jevvy/commit/7d2c732adea3dfa5bf7b4a84ee4b4fa66afb80ad) - Run `npx @jevvy/permissions init` again to update Jevvy or change settings. It offers to keep your saved provider and API key, and replaces an older pinned OpenCode version instead of installing a second copy.

- [#126](https://github.com/PanAchy/jevvy/pull/126) [`42850b4`](https://github.com/PanAchy/jevvy/commit/42850b48d00ab47c8d4e6f035c88eafb921dcd38) - `init` notices when OpenCode runs every shell command without asking, which leaves Jevvy nothing to review. It offers to add the rule that makes OpenCode ask, and changes your OpenCode config only if you say yes.

- [#134](https://github.com/PanAchy/jevvy/pull/134) [`e3402d7`](https://github.com/PanAchy/jevvy/commit/e3402d732a54707066a3f4e749dfd248f8ff5ee8) - OpenCode picks up changes to `jevvy.jsonc` without a restart, including finishing setup after the plugin is installed.

- [#124](https://github.com/PanAchy/jevvy/pull/124) [`0e616b9`](https://github.com/PanAchy/jevvy/commit/0e616b9cb28cb517e87761e275c18baae7f6da5e) - See whether Jevvy approved, abstained from, or skipped each shell permission request with one-line transcript notes in OpenCode and Claude Code, including on Windows. They are off by default. `init` asks whether to turn them on, or set `permissions.transcriptNotes.enabled`.

### Reliability

- [#126](https://github.com/PanAchy/jevvy/pull/126) [`42850b4`](https://github.com/PanAchy/jevvy/commit/42850b48d00ab47c8d4e6f035c88eafb921dcd38), [#134](https://github.com/PanAchy/jevvy/pull/134) [`e3402d7`](https://github.com/PanAchy/jevvy/commit/e3402d732a54707066a3f4e749dfd248f8ff5ee8) - The indicator means the same thing in the OpenCode terminal, OpenCode Desktop, and Claude Code: green when Jevvy is reviewing, red when you turned it off, and neutral when it cannot review or has nothing to review. When it is neutral, `/jevvy` says why instead of turning Jevvy off. In Claude Code, `/jevvy` also confirms each change.

- [#128](https://github.com/PanAchy/jevvy/pull/128) [`7d2c732`](https://github.com/PanAchy/jevvy/commit/7d2c732adea3dfa5bf7b4a84ee4b4fa66afb80ad) - Configuration errors name the setting to fix, without showing its value, and `init` reports a broken configuration before asking any questions. If setup fails in one agent, it still finishes the other and says which one needs attention.

- [#130](https://github.com/PanAchy/jevvy/pull/130) [`4ff06d9`](https://github.com/PanAchy/jevvy/commit/4ff06d963fa9fd5cb24973be22913b93d0bada92) - Update the OpenCode plugin SDK to 2.6.7, which brings in a patched `cross-spawn`. Jevvy does not load `cross-spawn` itself, but installing Jevvy also installed the vulnerable version.

### Fixes

- [#125](https://github.com/PanAchy/jevvy/pull/125) [`3e12b02`](https://github.com/PanAchy/jevvy/commit/3e12b02118c305801db8f7522cd1fe712614ee3e) - Installing Jevvy in Claude Code works again with npm 12, which refused the previous download. Claude Code now installs it straight from GitHub. The install commands stay the same.

- [#134](https://github.com/PanAchy/jevvy/pull/134) [`e3402d7`](https://github.com/PanAchy/jevvy/commit/e3402d732a54707066a3f4e749dfd248f8ff5ee8) - Review history works when other users can read your Jevvy configuration folder. Only you may write to it, and the history itself stays private to you.

## 0.10.2

### Reliability

- [#118](https://github.com/PanAchy/jevvy/pull/118) [`4848916`](https://github.com/PanAchy/jevvy/commit/48489164838f953b71c6ae87a8860a6d7180e6bd) - Retry saving review history when another writer briefly holds the database, including during startup.

### Fixes

- [#98](https://github.com/PanAchy/jevvy/pull/98) [`f17fa4c`](https://github.com/PanAchy/jevvy/commit/f17fa4c1d63170e9e5cff7a41b52141a6f6871bb) - Leave Bash permission requests to Claude Code when the timeout is too large to parse as a finite number.

- [#119](https://github.com/PanAchy/jevvy/pull/119) [`7704e92`](https://github.com/PanAchy/jevvy/commit/7704e92b0d26a8fa585c7fbcb58a52b75fcf6de4) - Use the default one-minute rate-limit cooldown when a provider's `Retry-After` delay overflows during conversion to milliseconds.

## 0.10.1

### Compatibility

- [#94](https://github.com/PanAchy/jevvy/pull/94) [`05edd87`](https://github.com/PanAchy/jevvy/commit/05edd873cef63c4577b4ae73a237b4851be63f0d) - Update the OpenCode SDK to 2.4.5. The integration still supports OpenCode 2.2.2 and newer.

### Fixes

- [#89](https://github.com/PanAchy/jevvy/pull/89) [`90cc21f`](https://github.com/PanAchy/jevvy/commit/90cc21fe6ba76293649919ab176d5f54b82e1638) - Clear OpenCode history writer warnings after the next successful write. Keep warnings about dropped reviews, show configuration-read errors, and stop repeating active warnings when toggling Jevvy Permissions.

- [#91](https://github.com/PanAchy/jevvy/pull/91) [`88f2747`](https://github.com/PanAchy/jevvy/commit/88f274734fcb507b6548682384cfd5b7333b1b4a) - Remove repository-only scripts and development dependencies from the published npm package.

## 0.10.0

### Breaking changes

- [#85](https://github.com/PanAchy/jevvy/pull/85) [`4b08496`](https://github.com/PanAchy/jevvy/commit/4b08496530c597d5ddedf43d204e16219c6d7367) - The OpenCode integration now requires OpenCode 2.2.2 or newer. If you cannot upgrade from OpenCode 2.0.27 through 2.2.1, pin Jevvy Permissions to 0.9.0. Claude Code support is unchanged.

### Fixes

- [#80](https://github.com/PanAchy/jevvy/pull/80) [`88df3aa`](https://github.com/PanAchy/jevvy/commit/88df3aa9f88ced1d67fef88999d4848b14461a75) Thanks [@VesperQuartz](https://github.com/VesperQuartz)! - Restore shell permission reviews on OpenCode 2.4 without changing which requests stay with OpenCode.

- [#83](https://github.com/PanAchy/jevvy/pull/83) [`83d71f1`](https://github.com/PanAchy/jevvy/commit/83d71f16d49ddb01c00d285bc0283d3f33af8a3c) - Align the plugin with the OpenCode 2.4.3 SDK.

- [#82](https://github.com/PanAchy/jevvy/pull/82) [`7df0b9d`](https://github.com/PanAchy/jevvy/commit/7df0b9d4f7c582f60081e8a6b09bb306251a32fc) - Simplify setup documentation and fix missing indicator and toggle images in the npm README.

### Reliability

- [#84](https://github.com/PanAchy/jevvy/pull/84) [`4e4aef0`](https://github.com/PanAchy/jevvy/commit/4e4aef032c79081d9bb0293ea28140ec8f1a84d2) - Fix review history warnings: successful shutdowns no longer report incomplete history, and worker failures still do without misleading overflow warnings.

### Configuration

- [#78](https://github.com/PanAchy/jevvy/pull/78) [`a8246bc`](https://github.com/PanAchy/jevvy/commit/a8246bcfd73d8886578820664f014fa630e355fa) - Document the review indicators and `/jevvy` toggle with updated demos. The OpenCode Desktop indicator remains experimental.

## 0.9.0

### New providers

- [#70](https://github.com/PanAchy/jevvy/pull/70) [`73adf25`](https://github.com/PanAchy/jevvy/commit/73adf252d0e4a28304b1dcd31017bf79a68e2fa1) - Add Cloudflare Clef and Clef-flash support for both harnesses. Each model needs its own calibration; requests over 8 KiB abstain rather than risk command truncation.

### Permission behavior

- [#69](https://github.com/PanAchy/jevvy/pull/69) [`0b1f0bc`](https://github.com/PanAchy/jevvy/commit/0b1f0bc3cb235199ca8369332a4fa46921da6154) - Add a red/green Jevvy indicator with click-to-toggle controls in the session header for OpenCode Desktop 2.2.0 or newer through its experimental GUI API. `/jevvy` remains available without the GUI.

### Reliability

- [#76](https://github.com/PanAchy/jevvy/pull/76) [`24b350c`](https://github.com/PanAchy/jevvy/commit/24b350c7c622d4c72cd351ee5a67fb78d8230ef1) - Retry brief history storage contention during worker startup so concurrent Claude Code hooks keep their observations.

### Fixes

- [#75](https://github.com/PanAchy/jevvy/pull/75) [`79a8146`](https://github.com/PanAchy/jevvy/commit/79a81462c252b9b8f0948c2cd0dab137d6d8cd09), [#70](https://github.com/PanAchy/jevvy/pull/70) [`73adf25`](https://github.com/PanAchy/jevvy/commit/73adf252d0e4a28304b1dcd31017bf79a68e2fa1) - Describe Microsoft Decision as a setup guide after a live compatibility check. Model-specific calibration remains required.

- [#68](https://github.com/PanAchy/jevvy/pull/68) [`7f0f516`](https://github.com/PanAchy/jevvy/commit/7f0f516cd76e188c7d6946dc165cb913a1e0e30b) Thanks [@dependabot](https://github.com/apps/dependabot)! - Update the locked Undici dependency to 8.12.3 for upstream TLS and HTTP security fixes.

## 0.8.0

### New providers

- [#53](https://github.com/PanAchy/jevvy/pull/53) [`3294e69`](https://github.com/PanAchy/jevvy/commit/3294e69d45d9628847dcc3229bda7384d425a817) - Add OpenAI Decisions (`gpt-6-luna`) and Microsoft-Decision-1 via Azure Foundry. Non-Jev models require their own calibration.

### Permission behavior

- [#67](https://github.com/PanAchy/jevvy/pull/67) [`f66ac99`](https://github.com/PanAchy/jevvy/commit/f66ac994c580f31517259e22fd2102befc8e429a) - Let Jevvy Permissions review selected shell ask rules with `permissions.reviewAskPatterns`. Nominations are exact and host-scoped. Other host asks and finalized allow/deny decisions stay unchanged. Claude inspects visible settings only.

### Configuration

- [#64](https://github.com/PanAchy/jevvy/pull/64) [`892a954`](https://github.com/PanAchy/jevvy/commit/892a954c97739f2fb0c9adddb9de9db009076b12) - Enable private local review history for both hosts with `"metrics": { "enabled": true }` in global configuration. Off by default, POSIX-only and best effort; it never changes permission decisions. **Verbatim commands and raw answers may contain secrets.** Disabling history does not erase records.

- [#63](https://github.com/PanAchy/jevvy/pull/63) [`0673cbf`](https://github.com/PanAchy/jevvy/commit/0673cbf1fe57dbc3b4f34db8bf760bc21f61c6ec) Thanks [@futafi](https://github.com/futafi)! - Explicitly reuse an OpenCode API key with `providers.<name>.opencodeCredential` after global credentials and environment variables. OAuth connections are skipped; Claude credentials are unchanged.

### Reliability

- [#67](https://github.com/PanAchy/jevvy/pull/67) [`f66ac99`](https://github.com/PanAchy/jevvy/commit/f66ac994c580f31517259e22fd2102befc8e429a) - Update the OpenCode SDK to 2.1.3, retaining OpenCode 2.0.27+ support. Claude-only use does not require OpenCode.

### Fixes

- [#53](https://github.com/PanAchy/jevvy/pull/53) [`3294e69`](https://github.com/PanAchy/jevvy/commit/3294e69d45d9628847dcc3229bda7384d425a817) - Fix custom-question encoding and Microsoft deployment calibration. Add provider-name filtering during setup.

## 0.7.0

### Breaking changes

- [#61](https://github.com/PanAchy/jevvy/pull/61) [`cf41ba2`](https://github.com/PanAchy/jevvy/commit/cf41ba26bbcc2aeb165b31055878be0136a68196) - Zen now defaults to **paid `jev-1.13`**. Set `providers.zen.model` to `"jev-1.13-free"` to use the limited-time free route. Paid Zen does not inherit the free route's calibration attribution.

### Configuration

- [#61](https://github.com/PanAchy/jevvy/pull/61) [`cf41ba2`](https://github.com/PanAchy/jevvy/commit/cf41ba26bbcc2aeb165b31055878be0136a68196) - Choose a model with `providers.<provider>.model` for Zen, TypeSafe, OpenRouter, or Vercel. Jevvy Permissions sends the exact identifier without fallback and preserves it during setup. Unverified models can use shipped questions without inheriting calibration attribution.

- [#60](https://github.com/PanAchy/jevvy/pull/60) [`3312d21`](https://github.com/PanAchy/jevvy/commit/3312d21f51c0a3df17b87fa818a84212d39a2e5a) - Set `permissions.timeoutMs` to change the provider timeout in either harness. The default remains 5000 ms. Host deadlines may end reviews sooner; timeout leaves host permission handling unchanged.

- [#40](https://github.com/PanAchy/jevvy/pull/40) [`74b785e`](https://github.com/PanAchy/jevvy/commit/74b785e5b5f8e0a1d6b4ea08f87ef91d6d65674e) - Use Jevvy Permissions consistently in setup and help. Clarify that OpenCode 2.0.27 is required only for the OpenCode integration, starting in 0.6.0.

- [#41](https://github.com/PanAchy/jevvy/pull/41) [`4a275d7`](https://github.com/PanAchy/jevvy/commit/4a275d776cd29ed212f3bdaa9880cba9cc03400d) - Explain permission handling with plain-language documentation and readable light and dark diagrams, including the npm README.

### Reliability

- [#45](https://github.com/PanAchy/jevvy/pull/45) [`8bb92f5`](https://github.com/PanAchy/jevvy/commit/8bb92f5ba658578e51a44108b19ec2f04823f60c) - Improve setup with Unicode-safe layouts, masked credentials, clean cancellation, and support for Windows `.cmd` harness installers.

- [#46](https://github.com/PanAchy/jevvy/pull/46) [`06b03c5`](https://github.com/PanAchy/jevvy/commit/06b03c5929e8ac7f7990c9a307df7755f0369c88) - Check selected harness CLIs before saving setup. Warn about unsupported or unrecognized OpenCode versions and require an explicit override to continue.

- [#44](https://github.com/PanAchy/jevvy/pull/44) [`c9f3f81`](https://github.com/PanAchy/jevvy/commit/c9f3f81589c8b3a0b0f4bc1e778188a68e8671c0) - Release Claude Code settings inspection on timeout or interruption while preserving host asks and linked-worktree settings.

- [#43](https://github.com/PanAchy/jevvy/pull/43) [`4d08c2e`](https://github.com/PanAchy/jevvy/commit/4d08c2e7fb9546fa6400daaa3f53852dd83a49ac) - Load global configuration through Effect filesystem services while preserving credential-file permissions and setup diagnostics.

### Fixes

- [#59](https://github.com/PanAchy/jevvy/pull/59) [`ad50af2`](https://github.com/PanAchy/jevvy/commit/ad50af25e6eb5b54c6693be4e8743c12ecec0874) - Send Zen API keys as Bearer tokens so paid-model requests authenticate correctly.

- [#42](https://github.com/PanAchy/jevvy/pull/42) [`7143594`](https://github.com/PanAchy/jevvy/commit/7143594d45b8c61d42bc0ecef0f12808583a072a) - Execute provider judgments during calibration. Preserve interrupted runs, record invalid responses as errors, and refuse to overwrite existing calibration artifacts.

## 0.6.0

### Configuration

- [#36](https://github.com/PanAchy/jevvy/pull/36) [`99446f5`](https://github.com/PanAchy/jevvy/commit/99446f54723f02dc5315a827be43927b5c823d91) - Add independent persistent review controls for OpenCode and Claude Code through `/jevvy`. Each harness's enabled setting is stored in the global `jevvy.jsonc`; existing configurations remain enabled by default.

- [#36](https://github.com/PanAchy/jevvy/pull/36) [`99446f5`](https://github.com/PanAchy/jevvy/commit/99446f54723f02dc5315a827be43927b5c823d91) - Make `/jevvy` available in OpenCode's web and terminal interfaces. Confirmations do not start a model request. The web UI displays them in its native Updates rows; live indicators and arbitrary plugin notifications are not currently supported there.

### Permission behavior

- Turning Jevvy OFF skips new reviews and cached judgments without changing the host's permission handling. Reviews already started finish normally. Turning Jevvy back ON resumes review.

- [#36](https://github.com/PanAchy/jevvy/pull/36) [`99446f5`](https://github.com/PanAchy/jevvy/commit/99446f54723f02dc5315a827be43927b5c823d91) - Treat Claude Code's exact `Bash` and `Bash(*)` catch-all ask rules as invitations to Jevvy review, matching OpenCode's shell catch-all behavior. Other matching configured asks remain with the host. Abstention leaves native prompting or automatic acceptance unchanged.

### Reliability

- Show a text-only green/red Jevvy indicator in both terminals, with a brief blink when the setting changes. Reflect changes from other sessions and configuration edits without restarting.

- Serialize configuration updates across processes and initialization, keep credential-bearing writes private, and recover expired writer locks.

### Fixes

- [#36](https://github.com/PanAchy/jevvy/pull/36) [`99446f5`](https://github.com/PanAchy/jevvy/commit/99446f54723f02dc5315a827be43927b5c823d91) - Fix loading on OpenCode 2.0.27 by aligning the plugin and bundled runtime with Effect 4.0.1.

### Breaking changes

- Requires OpenCode 2.0.27 or later. For earlier OpenCode v2 versions, pin `@jevvy/permissions@0.5.1`.

## 0.5.1

### Fixes

- [#32](https://github.com/PanAchy/jevvy/pull/32) [`0664375`](https://github.com/PanAchy/jevvy/commit/06643750688e09c033cb8a31f0c71b4b1d1aca3e) - Restore OpenCode shell review when the winning permission rule is exactly `shell / * / ask`. Specific asks remain human-only, existing allows bypass review, and denies stay blocked. Jevvy approves only the current action; uncertainty or provider failure leaves the human prompt intact.

### Configuration

- Show the required catch-all shell ask rule after interactive setup so commands can reach Jevvy for review.

### Reliability

- Update the OpenCode plugin dependency to 2.0.26, with real-host shell review checks on OpenCode 2.0.18 and 2.0.26.

## 0.5.0

Jevvy 0.5.0 adds Laya as a provider and keeps explicit host-configured shell asks in the human permission flow.

### New providers

- [#28](https://github.com/PanAchy/jevvy/pull/28) [`b8a6350`](https://github.com/PanAchy/jevvy/commit/b8a6350aba91d02cc933a709df9ae0d138abfa6f) - Add Laya with a default local endpoint, configurable server URL, checkpoint and Bearer-key settings, and routed-checkpoint verification. Its policy is scoped to Laya and bound to a checkpoint rather than inheriting Jev's thresholds. Calibration records both the verified checkpoint and Laya's reported model family.

### Permission behavior

- [#26](https://github.com/PanAchy/jevvy/pull/26) [`b206d12`](https://github.com/PanAchy/jevvy/commit/b206d12e3702926e65e64dbad57523ff1a5450c9) - Preserve visible configured shell asks as human prompts in OpenCode and Claude Code. Review eligible shell requests as complete final commands, including OpenCode plugin rewrites; when Jevvy does not approve, leave the host's permission flow unchanged.

## 0.4.0

Jevvy 0.4.0 adds Claude Code permission review, multi-harness setup, and Node.js 22 support while preserving each coding agent's native permission flow whenever Jevvy abstains.

### New harnesses

- [#24](https://github.com/PanAchy/jevvy/pull/24) [`5073e5d`](https://github.com/PanAchy/jevvy/commit/5073e5dcd9b151bb2b1d123524069c24e4c50398) - Add a Claude Code plugin that reviews Bash `PermissionRequest` events and grants one-action approval only when every Jevvy inquiry passes. All uncertain and unavailable outcomes leave Claude Code's remaining permission flow unchanged.

### Configuration

- [#24](https://github.com/PanAchy/jevvy/pull/24) [`5073e5d`](https://github.com/PanAchy/jevvy/commit/5073e5dcd9b151bb2b1d123524069c24e4c50398) - Let `jevvy init` install OpenCode, Claude Code, or both from one multi-select setup flow.

- [#24](https://github.com/PanAchy/jevvy/pull/24) [`5073e5d`](https://github.com/PanAchy/jevvy/commit/5073e5dcd9b151bb2b1d123524069c24e4c50398) - Report invalid Jevvy configuration and missing provider credentials when a Claude Code session starts, without changing any permission decision.

### Reliability

- [#24](https://github.com/PanAchy/jevvy/pull/24) [`5073e5d`](https://github.com/PanAchy/jevvy/commit/5073e5dcd9b151bb2b1d123524069c24e4c50398) - Support Node.js 22.19 and newer for setup, provider review, and Claude Code hooks.

### Fixes

- [#24](https://github.com/PanAchy/jevvy/pull/24) [`5073e5d`](https://github.com/PanAchy/jevvy/commit/5073e5dcd9b151bb2b1d123524069c24e4c50398) - Correct the MIT license attribution in the repository and published package.

### Breaking changes

- [#24](https://github.com/PanAchy/jevvy/pull/24) [`5073e5d`](https://github.com/PanAchy/jevvy/commit/5073e5dcd9b151bb2b1d123524069c24e4c50398) - Stop reading OpenCode login credentials for OpenCode Zen. Every harness now uses the selected provider's API key from the global Jevvy configuration or its native environment variable.

## 0.3.0

Jevvy 0.3.0 adds assisted setup and custom System One providers, with explicit provider selection and clearer setup guidance.

### New providers

- [#21](https://github.com/PanAchy/jevvy/pull/21) [`1c18ec3`](https://github.com/PanAchy/jevvy/commit/1c18ec362359242adc91f178f2ed6f9730c28bee) - Connect Jevvy to any System One-compatible HTTP endpoint with a configurable endpoint URL, model ID, and optional Bearer API key. This includes authenticated hosted routes and compatible local servers.

### Configuration

- [#21](https://github.com/PanAchy/jevvy/pull/21) [`1c18ec3`](https://github.com/PanAchy/jevvy/commit/1c18ec362359242adc91f178f2ed6f9730c28bee) - Add `jevvy init`, an interactive setup workflow that configures a provider, stores credentials in the protected global Jevvy file, and installs the selected harness integration.

- [#23](https://github.com/PanAchy/jevvy/pull/23) [`aeb5760`](https://github.com/PanAchy/jevvy/commit/aeb57602bfaffacf8d7bfee6d254193de5452502) - Clarify that missing provider setup can be completed with either `jevvy init` or a manually created global configuration file.

### Breaking changes

- [#21](https://github.com/PanAchy/jevvy/pull/21) [`1c18ec3`](https://github.com/PanAchy/jevvy/commit/1c18ec362359242adc91f178f2ed6f9730c28bee) - Remove automatic provider selection. Jevvy now requires an explicit `provider` in `~/.config/jevvy/jevvy.jsonc`. Existing installations using `provider: "auto"` must run `npx @jevvy/permissions init` or select a provider manually. Until configuration and required credentials are available, OpenCode reports Jevvy as failed and its remaining permission flow continues unchanged.

- [#21](https://github.com/PanAchy/jevvy/pull/21) [`1c18ec3`](https://github.com/PanAchy/jevvy/commit/1c18ec362359242adc91f178f2ed6f9730c28bee) - Custom approval policies now use a numeric `threshold` directly on each question. Replace an `atMost` threshold object with its numeric `value`. Custom Inquiries must describe reasons for human review, so lower answers pass. Rewrite and recalibrate policies that previously used `atLeast`.

## 0.2.0

Jevvy 0.2.0 expands provider choice and strengthens provider failure handling without changing its abstention-first permission behavior.

### New providers

- [#17](https://github.com/PanAchy/jevvy/pull/17) [`582c7bd`](https://github.com/PanAchy/jevvy/commit/582c7bd6e6cc77b9e01297d8330c4065c14e2b02) - Add OpenRouter as a configurable Jev provider through its TypeSafe-compatible System One endpoint.

- [#18](https://github.com/PanAchy/jevvy/pull/18) [`0e50d79`](https://github.com/PanAchy/jevvy/commit/0e50d7985d39da2e2c9785e269f7f4a94ecf7e84) - Add Vercel AI Gateway as a supported provider.

### Reliability

- [#10](https://github.com/PanAchy/jevvy/pull/10) [`ed85087`](https://github.com/PanAchy/jevvy/commit/ed850872abd89efedba5d44fcf286a42fac37007) - Use one Effect runtime throughout provider evaluation, permission review, OpenCode integration, and calibration, with typed provider failures that preserve native permission prompts when Jevvy cannot decide.

- [#12](https://github.com/PanAchy/jevvy/pull/12) [`1bf3bf8`](https://github.com/PanAchy/jevvy/commit/1bf3bf8beb1e922f4239c75b6380fcb66cdd32db) - Report structured provider failures in OpenCode server logs and apply bounded provider cooldowns after rate limits or exhausted credits while preserving native permission prompts.

### Provider infrastructure

- [#13](https://github.com/PanAchy/jevvy/pull/13) [`a1047a4`](https://github.com/PanAchy/jevvy/commit/a1047a45eddab82ae762beab842ca8e082c3301a) - Send provider requests through Effect HTTP with Schema-backed JSON encoding and decoding, and document a copyable TypeSafe API key configuration.

## 0.1.0

### Minor Changes

- [`e2e88ed`](https://github.com/PanAchy/jevvy/commit/e2e88ed7583a55d5ff479f3e529a0f5232083f03) - Release Jevvy's OpenCode permission reviewer with calibrated harmless-command approval, global provider configuration, custom policy calibration, and abstention-safe failure behavior.
