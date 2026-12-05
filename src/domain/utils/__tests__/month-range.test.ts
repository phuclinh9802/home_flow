
import { describe, expect, it } from "@jest/globals";

import { getMonthRange } from "../month-range";

describe("getMonthRange", () => {
  it.each([
    ["2026-01", "2026-01-01", "2026-02-01"],
    ["2026-02", "2026-02-01", "2026-03-01"],
    ["2028-02", "2028-02-01", "2028-03-01"],
    ["2026-04", "2026-04-01", "2026-05-01"],
    ["2026-11", "2026-11-01", "2026-12-01"],
    ["2026-12", "2026-12-01", "2027-01-01"],
    ["0099-12", "0099-12-01", "0100-01-01"],
    ["9999-11", "9999-11-01", "9999-12-01"],
  ])(
    "returns correct boundaries for %s",
    (month, startDate, endDateExclusive) => {
      expect(getMonthRange(month)).toEqual({
        startDate,
        endDateExclusive,
      });
    },
  );

  it.each([
    "",
    "2026",
    "2026-2",
    "2026-00",
    "2026-13",
    "2026-12-01",
    "December 2026",
    " 2026-12",
    "2026-12 ",
  ])("rejects invalid month: %s", (month) => {
    expect(() => getMonthRange(month)).toThrow(
      "Month must use YYYY-MM format.",
    );
  });

  it.each([
    "0000-01",
    "9999-12",
  ])("rejects unsupported month: %s", (month) => {
    expect(() => getMonthRange(month)).toThrow(
      "Month is outside the supported date range.",
    );
  });
});
