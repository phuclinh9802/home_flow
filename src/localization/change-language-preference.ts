import type { LanguagePreferenceService } from "@/application/services/language-preference.service";

import {
    prepareLocalizationSession,
    type LocalizationSession,
} from "./initialize-localization";

import {
    isLanguagePreference,
    type LanguagePreference,
} from "./types";

export async function changeLanguagePreference(
  service: Pick<
    LanguagePreferenceService,
    "setPreference"
  >,
  current: LocalizationSession,
  preference: LanguagePreference,
  deviceLanguageTags: readonly string[],
): Promise<LocalizationSession> {
  if (!isLanguagePreference(preference)) {
    throw new Error("Invalid language preference.");
  }

  if (current.preference === preference) {
    return current;
  }

  const next = await prepareLocalizationSession(
    preference,
    deviceLanguageTags,
  );

  await service.setPreference(preference);

  return next;
}