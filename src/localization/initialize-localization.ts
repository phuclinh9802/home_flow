import type { i18n } from "i18next";

import type { LanguagePreferenceService } from "@/application/services/language-preference.service";

import { createLocalizationInstance } from "./config";
import { resolveEffectiveLanguage } from "./language-preference";

import type {
    LanguagePreference,
    SupportedLanguage,
} from "./types";

export type LocalizationSession = {
  readonly preference: LanguagePreference;
  readonly language: SupportedLanguage;
  readonly instance: i18n;
};

export async function prepareLocalizationSession(
  preference: LanguagePreference,
  deviceLanguageTags: readonly string[],
): Promise<LocalizationSession> {
  const language = resolveEffectiveLanguage(
    preference,
    deviceLanguageTags,
  );

  const instance =
    await createLocalizationInstance(language);

  return {
    preference,
    language,
    instance,
  };
}

export async function initializeLocalization(
  service: Pick<
    LanguagePreferenceService,
    "getPreference"
  >,
  deviceLanguageTags: readonly string[],
): Promise<LocalizationSession> {
  const preference = await service.getPreference();

  return prepareLocalizationSession(
    preference,
    deviceLanguageTags,
  );
}