#!/usr/bin/env node

import { fileURLToPath } from "node:url"
import { claudePluginSource, setMarketplaceSource } from "./claude-plugin-tree.mjs"

// Claude Code reads the marketplace file from `main`, so any edit there is live as soon as it merges.
// Only the version PR may change it, which keeps what users get tied to a release.
setMarketplaceSource(fileURLToPath(new URL("../.claude-plugin/marketplace.json", import.meta.url)), claudePluginSource)
