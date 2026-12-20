export { createLocalizationInstance } from "./config";
export { resolveLanguage } from "./resolve-language";

export {
    parseLanguagePreference,
    resolveEffectiveLanguage
} from "./language-preference";

export {
    DEFAULT_LANGUAGE,
    DEFAULT_LANGUAGE_PREFERENCE, isLanguagePreference,
    isSupportedLanguage, LANGUAGE_LOCALES,
    LANGUAGE_NAMES,
    LANGUAGE_PREFERENCES,
    SUPPORTED_LANGUAGES
} from "./types";

export type {
    LanguagePreference,
    SupportedLanguage
} from "./types";

export type { TranslationKey } from "./translation-keys";
