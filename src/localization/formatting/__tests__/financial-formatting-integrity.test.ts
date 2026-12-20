import { describe, expect, it } from "@jest/globals";

import { fromCents, fromDollars, toCents } from "@/domain/value-objects/money";

import {
    formatCurrencyInputDisplay,
    normalizeCurrencyInput,
} from "../currency-input-format";

import { formatLocalizedMoney } from "../format-money";

import { formatLocalizedDate } from "../format-date";

import { formatLocalizedPercentage } from "../format-number";

describe("Financial formatting integrity", () => {
  it.each([
    ["2467,43", 246743],
    ["850,00", 85000],
    ["340000,00", 34000000],
    ["0,01", 1],
    ["12,50", 1250],
  ] as const)(
    "preserves exact cents for Vietnamese input %s",
    (input, expectedCents) => {
      const normalized = normalizeCurrencyInput(input, "vi-VN");

      const money = fromDollars(normalized);

      expect(toCents(money)).toBe(expectedCents);

      formatLocalizedMoney(money, "en-US");
      formatLocalizedMoney(money, "vi-VN");

      expect(toCents(money)).toBe(expectedCents);
    },
  );

  it("preserves money across repeated locale switches", () => {
    const amount = fromCents(246743);

    for (let i = 0; i < 100; i++) {
      expect(formatLocalizedMoney(amount, "en-US")).toBe("$2,467.43");

      expect(formatLocalizedMoney(amount, "vi-VN")).toBe("2.467,43\u00a0US$");
    }

    expect(toCents(amount)).toBe(246743);
  });

  it("keeps currency independent from language", () => {
    const amount = fromCents(10000);

    expect(formatLocalizedMoney(amount, "en-US", "USD")).toBe("$100.00");

    expect(formatLocalizedMoney(amount, "vi-VN", "USD")).toBe(
      "100,00\u00a0US$",
    );

    expect(formatLocalizedMoney(amount, "en-US", "EUR")).toBe("€100.00");

    expect(formatLocalizedMoney(amount, "en-US", "USD")).toBe("$100.00");
  });

  it("does not change canonical editable values", () => {
    const value = "340000.00";

    expect(formatCurrencyInputDisplay(value, "en-US")).toBe("340,000.00");

    expect(formatCurrencyInputDisplay(value, "vi-VN")).toBe("340.000,00");

    expect(value).toBe("340000.00");

    expect(toCents(fromDollars(value))).toBe(34000000);
  });

  it.each(["1.234,56", "1,234.56", "12,345", "12.345"])(
    "does not silently convert ambiguous input %s",
    (input) => {
      const normalized = normalizeCurrencyInput(input, "vi-VN");

      expect(() => fromDollars(normalized)).toThrow();
    },
  );

  it("preserves cash flow coverage calculations", () => {
    const inflow = fromCents(170000);
    const outflow = fromCents(246743);

    const ratio = toCents(inflow) / toCents(outflow);

    expect(formatLocalizedPercentage(ratio, "en-US")).toBe("68.9%");

    expect(formatLocalizedPercentage(ratio, "vi-VN")).toBe("68,9%");

    expect(toCents(inflow)).toBe(170000);
    expect(toCents(outflow)).toBe(246743);
  });

  it("preserves business dates across locale switches", () => {
    const date = "2026-12-22";

    expect(formatLocalizedDate(date, "en-US")).toBe("December 22, 2026");

    expect(formatLocalizedDate(date, "vi-VN")).toBe("22 tháng 12, 2026");

    expect(formatLocalizedDate(date, "en-US")).toBe("December 22, 2026");

    expect(date).toBe("2026-12-22");
  });
});
