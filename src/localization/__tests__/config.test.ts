import { describe, expect, test } from "@jest/globals";

import { createLocalizationInstance } from "../config";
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

  test("falls back to English for a missing translation", async () => {
    const instance = await createLocalizationInstance("vi");

    const key = "common.save";

    const original = instance.getResource(
      "vi",
      "translation",
      key,
    );

    try {
      instance.addResource("vi", "translation", key, "");

      expect(instance.t(key)).toBe("Save");
    } finally {
      instance.addResource(
        "vi",
        "translation",
        key,
        original,
      );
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

    expect(instance.t("finance.addTransaction")).toBe(
      "Thêm giao dịch",
    );

    expect(instance.t("settings.language")).toBe(
      "Ngôn ngữ",
    );
  });
});