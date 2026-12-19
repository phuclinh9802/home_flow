import { describe, expect, it } from "@jest/globals";

import { createInstance } from "i18next";

import { en } from "../resources/en";
import { vi } from "../resources/vi";

async function createTestI18n(language: "en" | "vi") {
  const instance = createInstance();

  await instance.init({
    lng: language,
    fallbackLng: "en",
    supportedLngs: ["en", "vi"],
    resources: {
      en: { translation: en },
      vi: { translation: vi },
    },
    interpolation: {
      escapeValue: false,
    },
    returnNull: false,
    returnEmptyString: false,
  });

  return instance;
}

describe("transaction localization", () => {
  it.each([
    ["en", "Expense", "Income", "Other"],
    ["vi", "Chi phí", "Thu nhập", "Khác"],
  ] as const)(
    "translates transaction kinds in %s",
    async (language, expense, income, other) => {
      const i18n = await createTestI18n(language);

      expect(i18n.t("transactionKinds.expense")).toBe(expense);
      expect(i18n.t("transactionKinds.income")).toBe(income);
      expect(i18n.t("transactionKinds.other")).toBe(other);
    },
  );

  it.each([
    [
      "en",
      "Amount must be greater than zero.",
      "Enter a description.",
      "Select a category.",
    ],
    [
      "vi",
      "Số tiền phải lớn hơn 0.",
      "Vui lòng nhập mô tả.",
      "Vui lòng chọn danh mục.",
    ],
  ] as const)(
    "translates field validation errors in %s",
    async (language, amountError, descriptionError, categoryError) => {
      const i18n = await createTestI18n(language);

      expect(i18n.t("transactionForm.errors.amountNotPositive")).toBe(
        amountError,
      );

      expect(i18n.t("transactionForm.errors.descriptionRequired")).toBe(
        descriptionError,
      );

      expect(i18n.t("transactionForm.errors.categoryRequired")).toBe(
        categoryError,
      );
    },
  );

  it.each(["en", "vi"] as const)(
    "preserves user content in deletion confirmation in %s",
    async (language) => {
      const i18n = await createTestI18n(language);

      const description = "Sửa bếp & kitchen repair";
      const amount = "$123.86";

      const message = i18n.t("transactionDelete.confirmationMessage", {
        description,
        amount,
      });

      expect(message).toContain(description);
      expect(message).toContain(amount);
      expect(message).not.toContain("{{");
      expect(message).not.toContain("&amp;");
    },
  );

  it.each([
    ["en", "Transaction deleted"],
    ["vi", "Đã xóa giao dịch"],
  ] as const)(
    "translates deletion success in %s",
    async (language, expected) => {
      const i18n = await createTestI18n(language);

      expect(i18n.t("transactionDelete.deleted")).toBe(expected);
    },
  );

  it.each([
    ["en", "No notes added"],
    ["vi", "Chưa có ghi chú"],
  ] as const)("translates empty notes in %s", async (language, expected) => {
    const i18n = await createTestI18n(language);

    expect(i18n.t("transactionDetail.noNotes")).toBe(expected);
  });

  it("retranslates the same error key when language changes", async () => {
    const i18n = await createTestI18n("en");

    const key = "transactionForm.errors.amountNotPositive";

    expect(i18n.t(key)).toBe("Amount must be greater than zero.");

    await i18n.changeLanguage("vi");

    expect(i18n.t(key)).toBe("Số tiền phải lớn hơn 0.");

    await i18n.changeLanguage("en");

    expect(i18n.t(key)).toBe("Amount must be greater than zero.");
  });

  it("keeps English and Vietnamese error resources aligned", () => {
    expect(Object.keys(vi.transactionForm.errors).sort()).toEqual(
      Object.keys(en.transactionForm.errors).sort(),
    );

    for (const message of Object.values(vi.transactionForm.errors)) {
      expect(message.trim().length).toBeGreaterThan(0);
    }
  });

  it("keeps deletion resources aligned", () => {
    expect(Object.keys(vi.transactionDelete).sort()).toEqual(
      Object.keys(en.transactionDelete).sort(),
    );
  });

  it("keeps transaction detail resources aligned", () => {
    expect(Object.keys(vi.transactionDetail).sort()).toEqual(
      Object.keys(en.transactionDetail).sort(),
    );
  });
});
