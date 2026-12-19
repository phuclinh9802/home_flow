import { describe, expect, test } from "@jest/globals";

import { createLocalizationInstance } from "@/localization/config";
import { en } from "@/localization/resources/en";
import { vi } from "@/localization/resources/vi";

import {
    getCategoryDisplayName,
    isSystemCategoryId,
    type SystemCategoryId,
} from "../category-display-name";

const CATEGORY_IDS = [
  "mortgage-interest",
  "electricity",
  "water",
  "natural-gas",
  "internet",
  "home-security",
  "home-maintenance",
  "lawn-care",
  "pest-control",
  "home-improvements",
  "property-taxes",
  "home-insurance",
  "hoa-fees",
  "miscellaneous",
  "rental-income",
  "utility-reimbursement",
  "mortgage-principal",
  "mortgage-escrow",
] as const satisfies readonly SystemCategoryId[];

describe("System category localization", () => {
  test("provides translations for all 18 system categories", () => {
    expect(Object.keys(en.categories).sort()).toEqual([...CATEGORY_IDS].sort());

    expect(Object.keys(vi.categories).sort()).toEqual([...CATEGORY_IDS].sort());
  });

  test.each(CATEGORY_IDS)("recognizes system category %s", (id) => {
    expect(isSystemCategoryId(id)).toBe(true);
  });

  test.each(CATEGORY_IDS)(
    "localizes category %s in both languages",
    async (id) => {
      const english = await createLocalizationInstance("en");

      const vietnamese = await createLocalizationInstance("vi");

      const category = Object.freeze({
        id,
        name: en.categories[id],
        isSystem: true,
      });

      expect(getCategoryDisplayName(category, english.t)).toBe(
        en.categories[id],
      );

      expect(getCategoryDisplayName(category, vietnamese.t)).toBe(
        vi.categories[id],
      );

      expect(category.id).toBe(id);
      expect(category.name).toBe(en.categories[id]);
      expect(category.isSystem).toBe(true);
    },
  );

  test.each([
    "",
    "unknown-category",
    "Electricity",
    "constructor",
    "toString",
    "__proto__",
  ])("rejects unsupported category ID %s", (id) => {
    expect(isSystemCategoryId(id)).toBe(false);
  });

  test.each(["en", "vi"] as const)(
    "preserves unknown system categories in %s",
    async (language) => {
      const instance = await createLocalizationInstance(language);

      expect(
        getCategoryDisplayName(
          {
            id: "future-system-category",
            name: "Future category",
            isSystem: true,
          },
          instance.t,
        ),
      ).toBe("Future category");
    },
  );

  test.each(["en", "vi"] as const)(
    "preserves custom category names in %s",
    async (language) => {
      const instance = await createLocalizationInstance(language);

      expect(
        getCategoryDisplayName(
          {
            id: "custom-category",
            name: "Sửa chữa nhà & Garden",
            isSystem: false,
          },
          instance.t,
        ),
      ).toBe("Sửa chữa nhà & Garden");
    },
  );

  test("does not translate non-system categories with known IDs", async () => {
    const instance = await createLocalizationInstance("vi");

    expect(
      getCategoryDisplayName(
        {
          id: "electricity",
          name: "My custom electricity category",
          isSystem: false,
        },
        instance.t,
      ),
    ).toBe("My custom electricity category");
  });

  test("updates display names without modifying stored data", async () => {
    const instance = await createLocalizationInstance("en");

    const category = Object.freeze({
      id: "electricity",
      name: "Electricity",
      isSystem: true,
    });

    expect(getCategoryDisplayName(category, instance.t)).toBe("Electricity");

    await instance.changeLanguage("vi");

    expect(getCategoryDisplayName(category, instance.t)).toBe("Tiền điện");

    await instance.changeLanguage("en");

    expect(getCategoryDisplayName(category, instance.t)).toBe("Electricity");

    expect(category).toEqual({
      id: "electricity",
      name: "Electricity",
      isSystem: true,
    });
  });
});
