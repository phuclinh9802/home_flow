import { createContext } from "react";

import type {
    LanguagePreference,
    SupportedLanguage,
} from "@/localization/types";

export type LocalizationContextValue = {
  readonly preference: LanguagePreference;

  readonly language: SupportedLanguage;

  readonly locale: string;

  readonly isChangingLanguage: boolean;

  setPreference(
    preference: LanguagePreference,
  ): Promise<void>;
};

export const LocalizationContext =
  createContext<LocalizationContextValue | null>(
    null,
  );