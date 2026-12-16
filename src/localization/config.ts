import { createInstance, type i18n } from "i18next";

import { resources } from "./resources";
import {
    DEFAULT_LANGUAGE,
    SUPPORTED_LANGUAGES,
    type SupportedLanguage,
} from "./types";

export async function createLocalizationInstance(
  language: SupportedLanguage = DEFAULT_LANGUAGE,
): Promise<i18n> {
  const instance = createInstance();

  await instance.init({
    resources: JSON.parse(JSON.stringify(resources)),
    lng: language,
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: [...SUPPORTED_LANGUAGES],

    ns: ["translation"],
    defaultNS: "translation",

    interpolation: {
      escapeValue: false,
    },

    returnNull: false,
    returnEmptyString: false,

    debug: false,
  });

  return instance;
}