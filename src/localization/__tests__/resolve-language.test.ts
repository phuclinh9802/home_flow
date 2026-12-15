import { describe, expect, test } from "@jest/globals";
import { resolveLanguage } from "../resolve-language";
import { isSupportedLanguage } from "../types";

describe("resolveLanguage", () => {
  test.each([
    [["en-US"], "en"],
    [["vi-VN"], "vi"],
    [["en-GB"], "en"],
    [["VI-vn"], "vi"],
    [["vi_VN"], "vi"],
    [[" vi-VN "], "vi"],
    [["fr-FR", "vi-VN"], "vi"],
    [["vi-VN", "en-US"], "vi"],
    [["en-US", "vi-VN"], "en"],
    [["ja-JP"], "en"],
    [[""], "en"],
    [[], "en"],
  ] as const)(
    "resolves %j to %s",
    (tags, expected) => {
      expect(resolveLanguage(tags)).toBe(expected);
    },
  );
});

describe("isSupportedLanguage", () => {
  test.each(["en", "vi"])(
    "accepts %s",
    (value) => {
      expect(isSupportedLanguage(value)).toBe(true);
    },
  );

  test.each(["fr", "en-US", "", null, undefined, 123])(
    "rejects %s",
    (value) => {
      expect(isSupportedLanguage(value)).toBe(false);
    },
  );
});