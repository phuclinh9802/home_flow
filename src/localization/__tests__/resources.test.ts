import { describe, expect, test } from "@jest/globals";

import { resources } from "../resources";
import { en } from "../resources/en";
import { vi } from "../resources/vi";
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_NAMES,
  SUPPORTED_LANGUAGES,
} from "../types";

function flattenDictionary(
  dictionary: Record<string, unknown>,
  prefix = "",
): Record<string, string> {
  const result: Record<string, string> = {};

  for (const [key, value] of Object.entries(dictionary)) {
    const path = prefix ? `${prefix}.${key}` : key;

    if (typeof value === "string") {
      result[path] = value;
    } else if (value !== null && typeof value === "object") {
      Object.assign(
        result,
        flattenDictionary(value as Record<string, unknown>, path),
      );
    } else {
      throw new Error(`Invalid translation value: ${path}`);
    }
  }

  return result;
}

const english = flattenDictionary(en);
const vietnamese = flattenDictionary(vi);

function getInterpolationVariables(value: string): string[] {
  const matches = value.matchAll(/\{\{\s*([A-Za-z_][A-Za-z0-9_.]*)\s*\}\}/g);

  return [...new Set(Array.from(matches, (match) => match[1]))].sort();
}

const pluralGroups = [
  {
    key: "finance.recordedThisMonth",
    variants: ["zero", "one", "other"],
  },
  {
    key: "finance.recordedThisPeriod",
    variants: ["zero", "one", "other"],
  },
  {
    key: "transactionHistory.results",
    variants: ["one", "other"],
  },
  {
    key: "transactionHistory.records",
    variants: ["one", "other"],
  },
] as const;

describe("Localization resources", () => {
  test("registers every supported language", () => {
    expect(Object.keys(resources).sort()).toEqual(
      [...SUPPORTED_LANGUAGES].sort(),
    );
  });

  test("registers the default language", () => {
    expect(resources[DEFAULT_LANGUAGE]).toBeDefined();
  });

  test("uses the correct English dictionary", () => {
    expect(resources.en.translation).toBe(en);
  });

  test("uses the correct Vietnamese dictionary", () => {
    expect(resources.vi.translation).toBe(vi);
  });

  test("has matching translation keys", () => {
    expect(Object.keys(vietnamese).sort()).toEqual(Object.keys(english).sort());
  });

  test("contains translation keys", () => {
    expect(Object.keys(english).length).toBeGreaterThan(0);
  });

  test("contains no empty English translations", () => {
    for (const value of Object.values(english)) {
      expect(value.trim().length).toBeGreaterThan(0);
    }
  });

  test("contains no empty Vietnamese translations", () => {
    for (const value of Object.values(vietnamese)) {
      expect(value.trim().length).toBeGreaterThan(0);
    }
  });

  test("preserves Vietnamese language name", () => {
    expect(LANGUAGE_NAMES.vi).toBe("Tiếng Việt");
  });

  test("preserves Vietnamese accented characters", () => {
    expect(vi.common.save).toBe("Lưu");
    expect(vi.navigation.money).toBe("Tài chính");
    expect(vi.finance.transactions).toBe("Giao dịch");
  });

  test("provides localized navigation labels", () => {
    expect(en.navigation.home).toBe("Home");
    expect(vi.navigation.home).toBe("Nhà");
  });

  test("provides localized transaction actions", () => {
    expect(en.finance.addTransaction).toBe("Add transaction");

    expect(vi.finance.addTransaction).toBe("Thêm giao dịch");
  });
});

describe("Translation resource integrity", () => {
  test.each(Object.keys(english).sort())(
    "preserves interpolation variables for %s",
    (key) => {
      expect(vietnamese[key]).toBeDefined();

      expect(getInterpolationVariables(vietnamese[key])).toEqual(
        getInterpolationVariables(english[key]),
      );
    },
  );

  test.each(pluralGroups)(
    "provides required plural variants for $key",
    ({ key, variants }) => {
      for (const variant of variants) {
        const pluralKey = `${key}_${variant}`;

        expect(english[pluralKey]).toBeDefined();
        expect(vietnamese[pluralKey]).toBeDefined();

        expect(english[pluralKey].trim().length).toBeGreaterThan(0);

        expect(vietnamese[pluralKey].trim().length).toBeGreaterThan(0);
      }
    },
  );

  test.each(pluralGroups)(
    "preserves count interpolation for $key",
    ({ key }) => {
      for (const dictionary of [english, vietnamese]) {
        const singular = dictionary[`${key}_one`];
        const plural = dictionary[`${key}_other`];

        expect(getInterpolationVariables(singular)).toContain("formattedCount");

        expect(getInterpolationVariables(plural)).toContain("formattedCount");

        expect(getInterpolationVariables(singular)).toEqual(
          getInterpolationVariables(plural),
        );
      }
    },
  );

  test("has no malformed interpolation delimiters", () => {
    for (const dictionary of [english, vietnamese]) {
      const invalidKeys = Object.entries(dictionary)
        .filter(([, value]) => {
          const remaining = value.replace(
            /\{\{\s*[A-Za-z_][A-Za-z0-9_.]*\s*\}\}/g,
            "",
          );

          return remaining.includes("{{") || remaining.includes("}}");
        })
        .map(([key]) => key);

      expect(invalidKeys).toEqual([]);
    }
  });
});
