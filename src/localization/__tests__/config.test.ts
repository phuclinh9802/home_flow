import { describe, expect, test } from "@jest/globals";

import { createLocalizationInstance } from "../config";
import { en } from "../resources/en";
import { vi } from "../resources/vi";
import { DEFAULT_LANGUAGE } from "../types";

describe("Localization engine", () => {
  test("initializes successfully", async () => {
    const instance = await createLocalizationInstance();

    expect(instance.isInitialized).toBe(true);
  });

  test("uses English by default", async () => {
    const instance = await createLocalizationInstance();

    expect(instance.language).toBe(DEFAULT_LANGUAGE);
    expect(instance.t("common.save")).toBe("Save");
  });

  test("initializes explicitly in English", async () => {
    const instance = await createLocalizationInstance("en");

    expect(instance.t("navigation.money")).toBe("Money");
  });

  test("initializes explicitly in Vietnamese", async () => {
    const instance = await createLocalizationInstance("vi");

    expect(instance.language).toBe("vi");
    expect(instance.t("common.save")).toBe("Lưu");
  });

  test("translates nested financial keys", async () => {
    const instance = await createLocalizationInstance("vi");

    expect(instance.t("finance.cashInflow")).toBe("Tiền vào");
    expect(instance.t("finance.cashOutflow")).toBe("Tiền ra");
  });

  test("switches from English to Vietnamese", async () => {
    const instance = await createLocalizationInstance("en");

    await instance.changeLanguage("vi");

    expect(instance.language).toBe("vi");
    expect(instance.t("common.save")).toBe("Lưu");
  });

  test("switches from Vietnamese to English", async () => {
    const instance = await createLocalizationInstance("vi");

    await instance.changeLanguage("en");

    expect(instance.language).toBe("en");
    expect(instance.t("common.save")).toBe("Save");
  });

  test("supports repeated language switching", async () => {
    const instance = await createLocalizationInstance("en");

    await instance.changeLanguage("vi");
    await instance.changeLanguage("en");
    await instance.changeLanguage("vi");

    expect(instance.t("common.cancel")).toBe("Hủy");
  });

  test("falls back to English for an empty translation", async () => {
    const instance = await createLocalizationInstance("vi");

    const key = "common.save";

    const original = instance.getResource("vi", "translation", key);

    try {
      instance.addResource("vi", "translation", key, "");

      expect(instance.t(key)).toBe("Save");
    } finally {
      instance.addResource("vi", "translation", key, original);
    }
  });

  test("creates independent translation instances", async () => {
    const english = await createLocalizationInstance("en");
    const vietnamese = await createLocalizationInstance("vi");

    expect(english).not.toBe(vietnamese);

    expect(english.t("common.save")).toBe("Save");
    expect(vietnamese.t("common.save")).toBe("Lưu");
  });

  test("switching one instance does not affect another", async () => {
    const first = await createLocalizationInstance("en");
    const second = await createLocalizationInstance("en");

    await first.changeLanguage("vi");

    expect(first.t("common.save")).toBe("Lưu");
    expect(second.t("common.save")).toBe("Save");
  });

  test("preserves Vietnamese characters at runtime", async () => {
    const instance = await createLocalizationInstance("vi");

    expect(instance.t("finance.addTransaction")).toBe("Thêm giao dịch");

    expect(instance.t("settings.language")).toBe("Ngôn ngữ");
  });
});

describe("Localization runtime integrity", () => {
  test("falls back to English when Vietnamese resources are missing", async () => {
    const instance = await createLocalizationInstance("vi");

    instance.removeResourceBundle("vi", "translation");

    expect(instance.hasResourceBundle("vi", "translation")).toBe(false);

    expect(instance.t("common.save")).toBe("Save");

    expect(instance.t("navigation.money")).toBe("Money");
  });

  test.each(["fr", "ja", "de"])(
    "falls back to English for unsupported language %s",
    async (language) => {
      const instance = await createLocalizationInstance("vi");

      await instance.changeLanguage(language);

      expect(instance.resolvedLanguage).toBe("en");

      expect(instance.t("common.save")).toBe("Save");

      expect(instance.t("navigation.money")).toBe("Money");
    },
  );

  test("isolates resource mutations between instances", async () => {
    const first = await createLocalizationInstance("vi");
    const second = await createLocalizationInstance("vi");

    first.addResource(
      "vi",
      "translation",
      "common.save",
      "Temporary test value",
    );

    expect(first.t("common.save")).toBe("Temporary test value");

    expect(second.t("common.save")).toBe("Lưu");

    expect(vi.common.save).toBe("Lưu");
  });

  test("preserves source dictionaries when runtime resources change", async () => {
    const instance = await createLocalizationInstance("en");

    instance.addResource(
      "en",
      "translation",
      "common.save",
      "Temporary English value",
    );

    instance.addResource(
      "vi",
      "translation",
      "common.save",
      "Temporary Vietnamese value",
    );

    expect(en.common.save).toBe("Save");
    expect(vi.common.save).toBe("Lưu");

    const fresh = await createLocalizationInstance("en");

    expect(fresh.t("common.save")).toBe("Save");

    await fresh.changeLanguage("vi");

    expect(fresh.t("common.save")).toBe("Lưu");
  });

  test("isolates resource removal between instances", async () => {
    const first = await createLocalizationInstance("vi");
    const second = await createLocalizationInstance("vi");

    first.removeResourceBundle("vi", "translation");

    expect(first.t("common.save")).toBe("Save");
    expect(second.t("common.save")).toBe("Lưu");
  });

  test("preserves user-provided text during interpolation", async () => {
    const instance = await createLocalizationInstance("vi");

    const name = "Nhà của Phillip & Family";

    expect(instance.t("home.manageProperty", { name })).toBe(`Quản lý ${name}`);

    await instance.changeLanguage("en");

    expect(instance.t("home.manageProperty", { name })).toBe(`Manage ${name}`);
  });
});

describe("Localization pluralization integrity", () => {
  test.each([0, 1, 2, 1250, 10000])(
    "resolves English transaction counts: %i",
    async (count) => {
      const instance = await createLocalizationInstance("en");

      const formattedCount = new Intl.NumberFormat("en-US").format(count);

      const expected =
        count === 0
          ? "No transactions recorded this month."
          : `${formattedCount} recorded transaction${count === 1 ? "" : "s"} this month.`;

      expect(
        instance.t("finance.recordedThisMonth", {
          count,
          formattedCount,
        }),
      ).toBe(expected);
    },
  );

  test.each([0, 1, 2, 1250, 10000])(
    "resolves Vietnamese transaction counts: %i",
    async (count) => {
      const instance = await createLocalizationInstance("vi");

      const formattedCount = new Intl.NumberFormat("vi-VN").format(count);

      const expected =
        count === 0
          ? "Chưa ghi nhận giao dịch nào trong tháng này."
          : `Đã ghi nhận ${formattedCount} giao dịch trong tháng này.`;

      expect(
        instance.t("finance.recordedThisMonth", {
          count,
          formattedCount,
        }),
      ).toBe(expected);
    },
  );

  test.each(["en", "vi"] as const)(
    "resolves all transaction plural groups in %s",
    async (language) => {
      const instance = await createLocalizationInstance(language);

      for (const count of [0, 1, 2, 1250, 10000]) {
        const formattedCount = new Intl.NumberFormat(
          language === "en" ? "en-US" : "vi-VN",
        ).format(count);

        const filtered = formattedCount;

        const options = {
          count,
          formattedCount,
          filtered,
        };

        const results = [
          instance.t("finance.recordedThisMonth", options),
          instance.t("finance.recordedThisPeriod", options),
          instance.t("transactionHistory.results", options),
          instance.t("transactionHistory.records", options),
        ];

        for (const result of results) {
          expect(result.trim().length).toBeGreaterThan(0);
          expect(result).not.toContain("{{");
          expect(result).not.toContain("}}");
          expect(result).not.toMatch(/^(finance|transactionHistory)\./);
        }
      }
    },
  );
});
