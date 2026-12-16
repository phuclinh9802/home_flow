import type { SupportedLanguage } from "../types";

import { en } from "./en";
import { vi } from "./vi";

export const resources = {
  en: {
    translation: en,
  },
  vi: {
    translation: vi,
  },
} satisfies Record<
  SupportedLanguage,
  { translation: typeof en }
>;

export type TranslationDictionary = typeof en;