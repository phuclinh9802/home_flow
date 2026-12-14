import { describe, expect, it } from "@jest/globals";

import { formatFinancialPeriodLabel } from "../financial-period-label";

describe("formatFinancialPeriodLabel", () => {
  it("formats a single calendar month", () => {
    expect(
      formatFinancialPeriodLabel({
        kind: "month",
        month: "2026-12",
      }),
    ).toBe("December 2026");
  });

  it("formats January correctly", () => {
    expect(
      formatFinancialPeriodLabel({
        kind: "month",
        month: "2027-01",
      }),
    ).toBe("January 2027");
  });

  it("formats three months within the same year", () => {
    expect(
      formatFinancialPeriodLabel({
        kind: "three-months",
        month: "2026-12",
      }),
    ).toBe("Oct – Dec 2026");
  });

  it("formats six months within the same year", () => {
    expect(
      formatFinancialPeriodLabel({
        kind: "six-months",
        month: "2026-12",
      }),
    ).toBe("Jul – Dec 2026");
  });

  it("includes both years for a cross-year three-month period", () => {
    expect(
      formatFinancialPeriodLabel({
        kind: "three-months",
        month: "2027-01",
      }),
    ).toBe("Nov 2026 – Jan 2027");
  });

  it("includes both years for a cross-year six-month period", () => {
    expect(
      formatFinancialPeriodLabel({
        kind: "six-months",
        month: "2027-02",
      }),
    ).toBe("Sep 2026 – Feb 2027");
  });

  it("formats year-to-date through the reference date", () => {
    expect(
      formatFinancialPeriodLabel({
        kind: "year-to-date",
        referenceDate: "2026-12-13",
      }),
    ).toBe("Jan 1 – Dec 13, 2026");
  });

  it("formats year-to-date on January first", () => {
    expect(
      formatFinancialPeriodLabel({
        kind: "year-to-date",
        referenceDate: "2027-01-01",
      }),
    ).toBe("Jan 1 – Jan 1, 2027");
  });

  it("supports a leap-year reference date", () => {
    expect(
      formatFinancialPeriodLabel({
        kind: "year-to-date",
        referenceDate: "2028-02-29",
      }),
    ).toBe("Jan 1 – Feb 29, 2028");
  });

  it("formats all recorded history", () => {
    expect(
      formatFinancialPeriodLabel({
        kind: "all-time",
      }),
    ).toBe("All recorded history");
  });

  it("rejects an invalid calendar month", () => {
    expect(() =>
      formatFinancialPeriodLabel({
        kind: "month",
        month: "2026-13",
      }),
    ).toThrow();
  });

  it("rejects an invalid reference date", () => {
    expect(() =>
      formatFinancialPeriodLabel({
        kind: "year-to-date",
        referenceDate: "2026-02-29",
      }),
    ).toThrow();
  });
});
