import { describe, expect, it } from "@jest/globals";

import type {
    FinancialDateRange,
    FinancialPeriodSelection,
} from "../../models/financial-period";

import {
    isDateInFinancialRange,
    resolveFinancialPeriod,
    validateFinancialDateRange,
} from "../financial-period";

describe("resolveFinancialPeriod", () => {
  const cases: {
    name: string;
    selection: FinancialPeriodSelection;
    expected: FinancialDateRange;
  }[] = [
    {
      name: "selected calendar month",
      selection: {
        kind: "month",
        month: "2026-12",
      },
      expected: {
        startDate: "2026-12-01",
        endDateExclusive: "2027-01-01",
      },
    },
    {
      name: "historical calendar month",
      selection: {
        kind: "month",
        month: "2026-10",
      },
      expected: {
        startDate: "2026-10-01",
        endDateExclusive: "2026-11-01",
      },
    },
    {
      name: "three calendar months",
      selection: {
        kind: "three-months",
        month: "2026-12",
      },
      expected: {
        startDate: "2026-10-01",
        endDateExclusive: "2027-01-01",
      },
    },
    {
      name: "three months crossing a year boundary",
      selection: {
        kind: "three-months",
        month: "2026-01",
      },
      expected: {
        startDate: "2025-11-01",
        endDateExclusive: "2026-02-01",
      },
    },
    {
      name: "six calendar months",
      selection: {
        kind: "six-months",
        month: "2026-12",
      },
      expected: {
        startDate: "2026-07-01",
        endDateExclusive: "2027-01-01",
      },
    },
    {
      name: "six months crossing a year boundary",
      selection: {
        kind: "six-months",
        month: "2026-03",
      },
      expected: {
        startDate: "2025-10-01",
        endDateExclusive: "2026-04-01",
      },
    },
    {
      name: "year to date",
      selection: {
        kind: "year-to-date",
        referenceDate: "2026-12-13",
      },
      expected: {
        startDate: "2026-01-01",
        endDateExclusive: "2026-12-14",
      },
    },
    {
      name: "year to date on January 1",
      selection: {
        kind: "year-to-date",
        referenceDate: "2026-01-01",
      },
      expected: {
        startDate: "2026-01-01",
        endDateExclusive: "2026-01-02",
      },
    },
    {
      name: "year to date on December 31",
      selection: {
        kind: "year-to-date",
        referenceDate: "2026-12-31",
      },
      expected: {
        startDate: "2026-01-01",
        endDateExclusive: "2027-01-01",
      },
    },
    {
      name: "year to date on leap day",
      selection: {
        kind: "year-to-date",
        referenceDate: "2028-02-29",
      },
      expected: {
        startDate: "2028-01-01",
        endDateExclusive: "2028-03-01",
      },
    },
    {
      name: "all-time financial history",
      selection: {
        kind: "all-time",
      },
      expected: {
        startDate: null,
        endDateExclusive: null,
      },
    },
  ];

  it.each(cases)("resolves $name", ({ selection, expected }) => {
    expect(resolveFinancialPeriod(selection)).toEqual({
      selection,
      range: expected,
    });
  });

  it.each([
    "",
    "2026-00",
    "2026-13",
    "2026-1",
    "December 2026",
    "0000-01",
    "9999-12",
  ])("rejects invalid month: %s", (month) => {
    expect(() =>
      resolveFinancialPeriod({
        kind: "month",
        month,
      }),
    ).toThrow();
  });

  it.each(["", "2026-02-29", "2026-13-01", "2026-12-32", "2026-1-01"])(
    "rejects invalid reference date: %s",
    (referenceDate) => {
      expect(() =>
        resolveFinancialPeriod({
          kind: "year-to-date",
          referenceDate,
        }),
      ).toThrow("Invalid financial period reference date.");
    },
  );

  it("rejects a range before the supported calendar", () => {
    expect(() =>
      resolveFinancialPeriod({
        kind: "three-months",
        month: "0001-01",
      }),
    ).toThrow();
  });

  it("rejects an unsupported exclusive end date", () => {
    expect(() =>
      resolveFinancialPeriod({
        kind: "year-to-date",
        referenceDate: "9999-12-31",
      }),
    ).toThrow();
  });
});

describe("validateFinancialDateRange", () => {
  it("accepts a bounded date range", () => {
    expect(() =>
      validateFinancialDateRange({
        startDate: "2026-10-01",
        endDateExclusive: "2027-01-01",
      }),
    ).not.toThrow();
  });

  it("accepts an unbounded date range", () => {
    expect(() =>
      validateFinancialDateRange({
        startDate: null,
        endDateExclusive: null,
      }),
    ).not.toThrow();
  });

  it("accepts a lower-bound-only range", () => {
    expect(() =>
      validateFinancialDateRange({
        startDate: "2026-01-01",
        endDateExclusive: null,
      }),
    ).not.toThrow();
  });

  it("accepts an upper-bound-only range", () => {
    expect(() =>
      validateFinancialDateRange({
        startDate: null,
        endDateExclusive: "2027-01-01",
      }),
    ).not.toThrow();
  });

  it("rejects an invalid start date", () => {
    expect(() =>
      validateFinancialDateRange({
        startDate: "2026-02-30",
        endDateExclusive: null,
      }),
    ).toThrow("Invalid financial range start date.");
  });

  it("rejects an invalid end date", () => {
    expect(() =>
      validateFinancialDateRange({
        startDate: null,
        endDateExclusive: "2026-13-01",
      }),
    ).toThrow("Invalid financial range end date.");
  });

  it("rejects equal boundaries", () => {
    expect(() =>
      validateFinancialDateRange({
        startDate: "2026-12-01",
        endDateExclusive: "2026-12-01",
      }),
    ).toThrow("Financial range start must precede its end.");
  });

  it("rejects reversed boundaries", () => {
    expect(() =>
      validateFinancialDateRange({
        startDate: "2027-01-01",
        endDateExclusive: "2026-12-01",
      }),
    ).toThrow("Financial range start must precede its end.");
  });
});

describe("isDateInFinancialRange", () => {
  const range: FinancialDateRange = {
    startDate: "2026-10-01",
    endDateExclusive: "2027-01-01",
  };

  it.each([
    ["2026-09-30", false],
    ["2026-10-01", true],
    ["2026-11-15", true],
    ["2026-12-31", true],
    ["2027-01-01", false],
    ["2027-01-02", false],
  ])("evaluates %s as %s", (date, expected) => {
    expect(isDateInFinancialRange(date, range)).toBe(expected);
  });

  it.each(["2026-02-30", "2026-13-01", "invalid", ""])(
    "excludes invalid date: %s",
    (date) => {
      expect(isDateInFinancialRange(date, range)).toBe(false);
    },
  );

  it.each(["2020-01-01", "2026-12-13", "2030-01-01"])(
    "includes valid date %s in all-time history",
    (date) => {
      expect(
        isDateInFinancialRange(date, {
          startDate: null,
          endDateExclusive: null,
        }),
      ).toBe(true);
    },
  );

  it("respects a lower-bound-only range", () => {
    const lowerBound: FinancialDateRange = {
      startDate: "2026-01-01",
      endDateExclusive: null,
    };

    expect(isDateInFinancialRange("2025-12-31", lowerBound)).toBe(false);

    expect(isDateInFinancialRange("2026-01-01", lowerBound)).toBe(true);
  });

  it("respects an upper-bound-only range", () => {
    const upperBound: FinancialDateRange = {
      startDate: null,
      endDateExclusive: "2027-01-01",
    };

    expect(isDateInFinancialRange("2026-12-31", upperBound)).toBe(true);

    expect(isDateInFinancialRange("2027-01-01", upperBound)).toBe(false);
  });

  it("excludes tomorrow from year-to-date reporting", () => {
    const period = resolveFinancialPeriod({
      kind: "year-to-date",
      referenceDate: "2026-12-13",
    });

    expect(isDateInFinancialRange("2026-12-13", period.range)).toBe(true);

    expect(isDateInFinancialRange("2026-12-14", period.range)).toBe(false);
  });

  it("rejects an invalid range", () => {
    expect(() =>
      isDateInFinancialRange("2026-12-13", {
        startDate: "2027-01-01",
        endDateExclusive: "2026-01-01",
      }),
    ).toThrow();
  });
});
