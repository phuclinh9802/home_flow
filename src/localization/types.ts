export const SUPPORTED_LANGUAGES = ["en", "vi"] as const;

export type SupportedLanguage =
  (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: SupportedLanguage = "en";

export const LANGUAGE_LOCALES = {
  en: "en-US",
  vi: "vi-VN",
} as const satisfies Record<SupportedLanguage, string>;

export const LANGUAGE_NAMES = {
  en: "English",
  vi: "Tiếng Việt",
} as const satisfies Record<SupportedLanguage, string>;

export function isSupportedLanguage(
  value: unknown,
): value is SupportedLanguage {
  return value === "en" || value === "vi";
}

export const LANGUAGE_PREFERENCES = [
  "system",
  ...SUPPORTED_LANGUAGES,
] as const;

export type LanguagePreference =
  (typeof LANGUAGE_PREFERENCES)[number];

export const DEFAULT_LANGUAGE_PREFERENCE:
  LanguagePreference = "system";

export function isLanguagePreference(
  value: unknown,
): value is LanguagePreference {
  return value === "system" || isSupportedLanguage(value);
}