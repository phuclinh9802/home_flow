import { getLocales } from "expo-localization";

export function getDeviceLanguageTags():
  readonly string[] {
  return getLocales().map(
    (locale) => locale.languageTag,
  );
}