import { describe, expect, it } from "@jest/globals";

import { fromCents, toCents } from "@/domain/value-objects/money";

import { formatLocalizedMoney } from "../format-money";

describe("formatLocalizedMoney", () => {
  it("formats USD using English conventions", () => {
    expect(formatLocalizedMoney(fromCents(246743), "en-US")).toBe("$2,467.43");
  });

  it("formats USD using Vietnamese conventions", () => {
    expect(formatLocalizedMoney(fromCents(246743), "vi-VN")).toBe(
      "2.467,43\u00a0US$",
    );
  });

  it("formats negative English amounts", () => {
    expect(formatLocalizedMoney(fromCents(-246743), "en-US")).toBe(
      "-$2,467.43",
    );
  });

  it("formats negative Vietnamese amounts", () => {
    expect(formatLocalizedMoney(fromCents(-246743), "vi-VN")).toBe(
      "-2.467,43\u00a0US$",
    );
  });

  it("formats zero in English", () => {
    expect(formatLocalizedMoney(fromCents(0), "en-US")).toBe("$0.00");
  });

  it("formats zero in Vietnamese", () => {
    expect(formatLocalizedMoney(fromCents(0), "vi-VN")).toBe("0,00\u00a0US$");
  });

  it("preserves a single cent in English", () => {
    expect(formatLocalizedMoney(fromCents(1), "en-US")).toBe("$0.01");
  });

  it("preserves a single cent in Vietnamese", () => {
    expect(formatLocalizedMoney(fromCents(1), "vi-VN")).toBe("0,01\u00a0US$");
  });

  it("does not modify the underlying monetary value", () => {
    const amount = fromCents(246743);

    formatLocalizedMoney(amount, "en-US");
    formatLocalizedMoney(amount, "vi-VN");

    expect(toCents(amount)).toBe(246743);
  });

  it("produces consistent results when switching locales", () => {
    const amount = fromCents(170000);

    const original = formatLocalizedMoney(amount, "en-US");

    expect(formatLocalizedMoney(amount, "vi-VN")).toBe("1.700,00\u00a0US$");

    expect(formatLocalizedMoney(amount, "en-US")).toBe(original);
  });

  it("keeps currency independent of locale", () => {
    const amount = fromCents(10000);

    expect(formatLocalizedMoney(amount, "vi-VN", "USD")).toBe(
      "100,00\u00a0US$",
    );

    expect(formatLocalizedMoney(amount, "en-US", "EUR")).toBe("€100.00");
  });
});

describe("Money formatter cache compatibility", () => {
  it("preserves formatting after cache eviction", () => {
    const amount = fromCents(123456);

    const expected = formatLocalizedMoney(amount, "en-US", "USD");

    const currencies = [
      "EUR",
      "GBP",
      "JPY",
      "CAD",
      "AUD",
      "CHF",
      "CNY",
      "KRW",
      "VND",
      "SGD",
      "HKD",
      "NZD",
      "INR",
      "MXN",
      "SEK",
      "NOK",
      "DKK",
      "BRL",
      "THB",
      "PLN",
    ];

    for (const currency of currencies) {
      formatLocalizedMoney(amount, "en-US", currency);
    }

    expect(formatLocalizedMoney(amount, "en-US", "USD")).toBe(expected);
  });

  it("keeps cached locales isolated", () => {
    const amount = fromCents(123456);

    for (let i = 0; i < 10; i++) {
      expect(formatLocalizedMoney(amount, "en-US")).toBe("$1,234.56");

      expect(formatLocalizedMoney(amount, "vi-VN")).toBe("1.234,56\u00a0US$");
    }
  });

  it("recovers after an invalid currency request", () => {
    const amount = fromCents(10000);

    expect(() => formatLocalizedMoney(amount, "en-US", "INVALID")).toThrow();

    expect(formatLocalizedMoney(amount, "en-US", "USD")).toBe("$100.00");
  });
});
