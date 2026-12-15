import {
    DEFAULT_LANGUAGE,
    isSupportedLanguage,
    type SupportedLanguage,
} from "./types";

export function resolveLanguage(
  languageTags: readonly string[],
): SupportedLanguage {
  for (const tag of languageTags) {
    const language = tag
      .trim()
      .toLowerCase()
      .split(/[-_]/)[0];

    if (isSupportedLanguage(language)) {
      return language;
    }
  }

  return DEFAULT_LANGUAGE;
}