import { describe, expect, it } from "@jest/globals";

import {
    formatCurrencyInputDisplay,
    getCurrencyInputPrefix,
    normalizeCurrencyInput,
} from "../currency-input-format";

import { fromDollars, toCents } from "@/domain/value-objects/money";

describe("normalizeCurrencyInput", () => {
  it.each([
    ["1234,56", "1234.56"],
    ["0,50", "0.50"],
    ["12,5", "12.5"],
    ["1234,", "1234."],
    ["1234.56", "1234.56"],
    ["1234", "1234"],
    ["", ""],
    ["-12,50", "-12.50"],
  ])("normalizes Vietnamese input %s", (input, expected) => {
    expect(normalizeCurrencyInput(input, "vi-VN")).toBe(expected);
  });

  it.each(["1.234,56", "1,234.56", "12,345", "12.345", "12,,50", "abc"])(
    "preserves invalid or ambiguous input %s",
    (input) => {
      const normalized = normalizeCurrencyInput(input, "vi-VN");

      expect(normalized).toBe(input);

      expect(() => fromDollars(normalized)).toThrow();
    },
  );

  it("preserves English decimal input", () => {
    expect(normalizeCurrencyInput("1234.56", "en-US")).toBe("1234.56");
  });

  it("does not reinterpret English commas", () => {
    expect(normalizeCurrencyInput("1234,56", "en-US")).toBe("1234,56");
  });

  it("preserves the exact monetary value", () => {
    const normalized = normalizeCurrencyInput("2467,43", "vi-VN");

    expect(toCents(fromDollars(normalized))).toBe(246743);
  });
});

describe("formatCurrencyInputDisplay", () => {
  it.each([
    ["2467.43", "en-US", "2,467.43"],
    ["2467.43", "vi-VN", "2.467,43"],
    ["340000", "en-US", "340,000.00"],
    ["340000", "vi-VN", "340.000,00"],
    ["0", "en-US", "0.00"],
    ["0", "vi-VN", "0,00"],
    ["0.01", "vi-VN", "0,01"],
    ["12.5", "vi-VN", "12,50"],
    ["-12.50", "vi-VN", "-12,50"],
    ["", "vi-VN", ""],
    ["   ", "vi-VN", ""],
    ["12.", "vi-VN", "12."],
    ["abc", "en-US", "abc"],
    ["1.234,56", "vi-VN", "1.234,56"],
  ])("formats %s for %s", (input, locale, expected) => {
    expect(formatCurrencyInputDisplay(input, locale)).toBe(expected);
  });

  it("changes presentation without changing the amount", () => {
    const value = "2467.43";

    expect(formatCurrencyInputDisplay(value, "en-US")).toBe("2,467.43");

    expect(formatCurrencyInputDisplay(value, "vi-VN")).toBe("2.467,43");

    expect(formatCurrencyInputDisplay(value, "en-US")).toBe("2,467.43");

    expect(toCents(fromDollars(value))).toBe(246743);
  });
});

describe("getCurrencyInputPrefix", () => {
  it("uses the English USD prefix", () => {
    expect(getCurrencyInputPrefix("en-US")).toBe("$");
  });

  it("identifies USD explicitly in Vietnamese", () => {
    expect(getCurrencyInputPrefix("vi-VN")).toBe("US$");
  });
});
