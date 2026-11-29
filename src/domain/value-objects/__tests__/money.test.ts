
import { describe, expect, it } from "@jest/globals";

import {
    addMoney,
    formatMoney,
    fromCents,
    fromDollars,
    subtractMoney,
    toCents,
    ZERO_MONEY,
} from "../money";

describe("Money", () => {
  it.each([
    ["0", 0],
    ["0.01", 1],
    ["0.10", 10],
    ["12.5", 1250],
    ["850.00", 85000],
    ["2467.43", 246743],
    ["340000", 34000000],
    ["-25.50", -2550],
  ])("converts %s dollars to %i cents", (input, expected) => {
    expect(toCents(fromDollars(input))).toBe(expected);
  });

  it.each([
    "",
    "abc",
    "12.345",
    "$100",
    "1,000",
    "NaN",
    "Infinity",
  ])("rejects invalid dollar input: %s", (input) => {
    expect(() => fromDollars(input)).toThrow();
  });

  it("accepts integer cents", () => {
    expect(toCents(fromCents(100))).toBe(100);
  });

  it.each([
    1.5,
    NaN,
    Infinity,
    Number.MAX_SAFE_INTEGER + 1,
  ])("rejects invalid cents: %s", (input) => {
    expect(() => fromCents(input)).toThrow();
  });

  it("adds money without floating-point errors", () => {
    expect(
      addMoney(fromDollars("0.10"), fromDollars("0.20")),
    ).toBe(30);
  });

  it("subtracts monetary amounts", () => {
    expect(
      subtractMoney(fromDollars("2467.43"), fromDollars("1700")),
    ).toBe(76743);
  });

  it("supports negative results", () => {
    expect(
      subtractMoney(fromDollars("100"), fromDollars("200")),
    ).toBe(-10000);
  });

  it("rejects arithmetic overflow", () => {
    expect(() =>
      addMoney(
        fromCents(Number.MAX_SAFE_INTEGER),
        fromCents(1),
      ),
    ).toThrow();
  });

  it("provides a zero monetary value", () => {
    expect(ZERO_MONEY).toBe(0);
  });

  it("formats USD currency", () => {
    expect(formatMoney(fromDollars("2467.43")))
      .toBe("$2,467.43");
  });

  it("formats negative currency", () => {
    expect(formatMoney(fromDollars("-25.50")))
      .toBe("-$25.50");
  });
});
