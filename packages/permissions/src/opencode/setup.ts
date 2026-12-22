import {
  providerApiKeyEnvironment,
  providerDisplayName,
} from "../providers.ts"
import type { BuiltInProvider } from "../providers.ts"
import type { ShellReviewMode } from "./ask-rule.ts"

export const idleMessage = (mode: ShellReviewMode): string | undefined => {
  if (mode === "never-asks") return "OpenCode runs shell commands without asking, so Jevvy has nothing to review. Run npx @jevvy/permissions init to change that."

  if (mode === "asks-you") return "Your OpenCode ask rules all go to you, so Jevvy has nothing to review. List the rules Jevvy may review in permissions.reviewAskPatterns.opencode."

  if (mode === "blocked") return "Your OpenCode rules block shell commands, so Jevvy has nothing to review."

  return undefined
}

export const unreadableConfigurationMessage = (configPath: string): string =>
  `Jevvy could not read ${configPath}. Check that you can read the file and that it is valid.`

export const missingConfigurationMessage = (configPath: string): string =>
  `Jevvy is not reviewing commands because no provider is configured. Run "npx @jevvy/permissions init", or create ${configPath}. OpenCode permissions are unchanged.`

export const invalidConfigurationMessage = (configPath: string, detail: string): string =>
  `Jevvy is not reviewing commands because ${configPath} is invalid: ${detail}. Jevvy starts reviewing once the file is fixed. OpenCode permissions are unchanged.`

export const missingCredentialMessage = (provider: BuiltInProvider, configPath: string): string =>
  `${providerDisplayName(provider)} has no credential. Set ${providerApiKeyEnvironment(provider)}, add providers.${provider}.apiKey to ${configPath}, or run "npx @jevvy/permissions init". OpenCode permissions are unchanged.`

export const missingOpenCodeCredentialMessage = (
  provider: BuiltInProvider,
  integrationID: string,
  configPath: string,
): string =>
  `${providerDisplayName(provider)} has no credential. Jevvy could not read a key from the "${integrationID}" integration in OpenCode. Connect that integration, or add providers.${provider}.apiKey to ${configPath}, or set ${providerApiKeyEnvironment(provider)}. OpenCode permissions are unchanged.`
