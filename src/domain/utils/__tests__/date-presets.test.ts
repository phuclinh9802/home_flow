import { describe, expect, it } from "@jest/globals";

import {
    addCalendarMonths,
    addCalendarYears,
} from "../date-conversion";

import { getDatePresets } from "../date-presets";

describe("addCalendarMonths", () => {
  it.each([
    ["2026-12-10", -1, "2026-11-10"],
    ["2026-12-10", -3, "2026-09-10"],
    ["2026-03-31", -1, "2026-02-28"],
    ["2028-03-31", -1, "2028-02-29"],
    ["2027-01-10", -3, "2026-10-10"],
    ["2026-01-31", 1, "2026-02-28"],
    ["2026-12-10", 0, "2026-12-10"],
  ])(
    "converts %s with offset %i to %s",
    (date, offset, expected) => {
      expect(
        addCalendarMonths(date, offset),
      ).toBe(expected);
    },
  );

  it.each([0.5, NaN, Infinity])(
    "rejects invalid offset %s",
    (offset) => {
      expect(() =>
        addCalendarMonths("2026-12-10", offset),
      ).toThrow();
    },
  );

  it("rejects unsupported lower years", () => {
    expect(() =>
      addCalendarMonths("0001-01-01", -1),
    ).toThrow();
  });

  it("rejects unsupported upper years", () => {
    expect(() =>
      addCalendarMonths("9999-12-31", 1),
    ).toThrow();
  });
});

describe("addCalendarYears", () => {
  it("subtracts a calendar year", () => {
    expect(
      addCalendarYears("2026-12-10", -1),
    ).toBe("2025-12-10");
  });

  it("clamps leap days", () => {
    expect(
      addCalendarYears("2028-02-29", -1),
    ).toBe("2027-02-28");
  });

  it("rejects fractional years", () => {
    expect(() =>
      addCalendarYears("2026-12-10", 0.5),
    ).toThrow();
  });
});

describe("getDatePresets", () => {
  it("generates all six relative dates", () => {
    const presets = getDatePresets("2026-12-10");

    expect(presets.map((preset) => preset.date))
      .toEqual([
        "2026-12-10",
        "2026-12-09",
        "2026-12-03",
        "2026-11-10",
        "2026-09-10",
        "2025-12-10",
      ]);
  });

  it("handles year boundaries", () => {
    const presets = getDatePresets("2027-01-01");

    expect(presets.map((preset) => preset.date))
      .toEqual([
        "2027-01-01",
        "2026-12-31",
        "2026-12-25",
        "2026-12-01",
        "2026-10-01",
        "2026-01-01",
      ]);
  });

  it("generates unique preset identifiers", () => {
    const presets = getDatePresets("2026-12-10");

    expect(
      new Set(presets.map((preset) => preset.id)).size,
    ).toBe(6);
  });
});