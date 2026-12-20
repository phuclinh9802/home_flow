import { describe, expect, it } from "@jest/globals";

import { en } from "@/localization/resources/en";
import { vi } from "@/localization/resources/vi";
import { normalizeSearchText } from "@/localization/search/normalize-search-text";

import type { SystemCategoryId } from "../category-display-name";

import {
    getCategorySearchTerms,
    matchesCategorySearch,
} from "../category-search";

const electricity = Object.freeze({
  id: "electricity",
  name: "Electricity",
  isSystem: true,
});

const categoryIds = Object.keys(en.categories) as SystemCategoryId[];

describe("getCategorySearchTerms", () => {
  it("returns normalized bilingual search terms", () => {
    expect(getCategorySearchTerms(electricity)).toEqual([
      "electricity",
      "tien dien",
    ]);
  });

  it.each(categoryIds)("includes both languages for %s", (id) => {
    const terms = getCategorySearchTerms({
      id,
      name: en.categories[id],
      isSystem: true,
    });

    expect(terms).toContain(normalizeSearchText(en.categories[id]));

    expect(terms).toContain(normalizeSearchText(vi.categories[id]));
  });

  it("preserves additional stored category names", () => {
    expect(
      getCategorySearchTerms({
        ...electricity,
        name: "Electric utility",
      }),
    ).toEqual(["electric utility", "electricity", "tien dien"]);
  });

  it("deduplicates equivalent names", () => {
    expect(
      getCategorySearchTerms({
        ...electricity,
        name: "TIỀN ĐIỆN",
      }),
    ).toEqual(["tien dien", "electricity"]);
  });

  it("preserves unknown system category names", () => {
    expect(
      getCategorySearchTerms({
        id: "future-category",
        name: "Chi phí khác",
        isSystem: true,
      }),
    ).toEqual(["chi phi khac"]);
  });

  it("does not add aliases to custom categories", () => {
    expect(
      getCategorySearchTerms({
        id: "electricity",
        name: "My custom category",
        isSystem: false,
      }),
    ).toEqual(["my custom category"]);
  });

  it("removes empty search terms", () => {
    expect(
      getCategorySearchTerms({
        id: "custom",
        name: "   ",
        isSystem: false,
      }),
    ).toEqual([]);
  });

  it("does not mutate category data", () => {
    getCategorySearchTerms(electricity);

    expect(electricity).toEqual({
      id: "electricity",
      name: "Electricity",
      isSystem: true,
    });
  });
});

describe("matchesCategorySearch", () => {
  it.each([
    "electricity",
    "ELECTRICITY",
    "electric",
    "Tiền điện",
    "TIỀN ĐIỆN",
    "tien dien",
    "dien",
    "điện",
    "  tien dien  ",
    "tien    dien",
    "",
    "   ",
  ])("matches electricity using %j", (query) => {
    expect(matchesCategorySearch(electricity, query)).toBe(true);
  });

  it.each(["water", "tien nuoc", "insurance", "unmatched"])(
    "rejects unrelated query %j",
    (query) => {
      expect(matchesCategorySearch(electricity, query)).toBe(false);
    },
  );

  it("matches custom Vietnamese names", () => {
    expect(
      matchesCategorySearch(
        {
          id: "custom",
          name: "Sửa chữa nhà",
          isSystem: false,
        },
        "sua chua",
      ),
    ).toBe(true);
  });

  it("does not translate custom categories", () => {
    expect(
      matchesCategorySearch(
        {
          id: "electricity",
          name: "Custom category",
          isSystem: false,
        },
        "tien dien",
      ),
    ).toBe(false);
  });

  it("matches unknown system category names", () => {
    expect(
      matchesCategorySearch(
        {
          id: "future-category",
          name: "Chi phí mới",
          isSystem: true,
        },
        "chi phi",
      ),
    ).toBe(true);
  });

  it("does not match across separate aliases", () => {
    expect(matchesCategorySearch(electricity, "electricity tien")).toBe(false);
  });
});
