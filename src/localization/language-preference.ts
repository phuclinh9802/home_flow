import { resolveLanguage } from "./resolve-language";

import {
    DEFAULT_LANGUAGE_PREFERENCE,
    isLanguagePreference,
    type LanguagePreference,
    type SupportedLanguage,
} from "./types";

export function parseLanguagePreference(
  value: unknown,
): LanguagePreference {
  return isLanguagePreference(value)
    ? value
    : DEFAULT_LANGUAGE_PREFERENCE;
}

export function resolveEffectiveLanguage(
  preference: LanguagePreference,
  deviceLanguageTags: readonly string[],
): SupportedLanguage {
  if (preference === "system") {
    return resolveLanguage(deviceLanguageTags);
  }

  return preference;
}