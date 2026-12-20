import { describe, expect, test } from "@jest/globals";

import {
    parseLanguagePreference,
    resolveEffectiveLanguage,
} from "../language-preference";

import {
    DEFAULT_LANGUAGE_PREFERENCE,
    isLanguagePreference,
    LANGUAGE_PREFERENCES,
    type LanguagePreference,
    type SupportedLanguage,
} from "../types";

describe("Language preference", () => {
  test("defaults to the device language", () => {
    expect(DEFAULT_LANGUAGE_PREFERENCE).toBe("system");
  });

  test("defines exactly three preferences", () => {
    expect(LANGUAGE_PREFERENCES).toEqual([
      "system",
      "en",
      "vi",
    ]);
  });

  test.each(["system", "en", "vi"])(
    "accepts valid preference %s",
    (value) => {
      expect(isLanguagePreference(value)).toBe(true);
      expect(parseLanguagePreference(value)).toBe(value);
    },
  );

  test.each([
    null,
    undefined,
    "",
    "fr",
    "en-US",
    "vi-VN",
    "SYSTEM",
    123,
    {},
  ])("rejects invalid preference %j", (value) => {
    expect(isLanguagePreference(value)).toBe(false);
    expect(parseLanguagePreference(value)).toBe("system");
  });
});

describe("Effective language resolution", () => {
  const cases: [
    LanguagePreference,
    readonly string[],
    SupportedLanguage,
  ][] = [
    ["system", ["en-US"], "en"],
    ["system", ["vi-VN"], "vi"],
    ["system", ["fr-FR", "vi-VN"], "vi"],
    ["system", ["ja-JP"], "en"],
    ["system", [], "en"],
    ["en", ["vi-VN"], "en"],
    ["vi", ["en-US"], "vi"],
    ["vi", [], "vi"],
    ["en", [], "en"],
    ["system", ["vi-VN", "en-US"], "vi"],
  ];

  test.each(cases)(
    "resolves preference %s with device locales %j to %s",
    (preference, deviceLocales, expected) => {
      expect(
        resolveEffectiveLanguage(
          preference,
          deviceLocales,
        ),
      ).toBe(expected);
    },
  );
});