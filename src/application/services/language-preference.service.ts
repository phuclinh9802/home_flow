import type { AppSettingsRepositoryPort } from "@/application/ports/app-settings-repository";

import type { Clock } from "@/application/ports/runtime";

import { parseLanguagePreference } from "@/localization/language-preference";

import {
    isLanguagePreference,
    type LanguagePreference,
} from "@/localization/types";

export const LANGUAGE_PREFERENCE_KEY =
  "language_preference";

export class LanguagePreferenceService {
  constructor(
    private readonly repository: AppSettingsRepositoryPort,
    private readonly clock: Clock,
  ) {}

  async getPreference(): Promise<LanguagePreference> {
    const storedValue = await this.repository.get(
      LANGUAGE_PREFERENCE_KEY,
    );

    return parseLanguagePreference(storedValue);
  }

  async setPreference(
    preference: LanguagePreference,
  ): Promise<void> {
    if (!isLanguagePreference(preference)) {
      throw new Error("Invalid language preference.");
    }

    await this.repository.set(
      LANGUAGE_PREFERENCE_KEY,
      preference,
      this.clock.now(),
    );
  }
}