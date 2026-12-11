import { describe, expect, it } from "@jest/globals";

import {
    addCalendarDays,
    formatCalendarDate,
    parseLocalCalendarDate,
} from "../date-conversion";

import { getLocalDate } from "../local-calendar";

describe("parseLocalCalendarDate", () => {
  it("preserves the original calendar date", () => {
    const date = parseLocalCalendarDate("2026-12-10");

    expect(getLocalDate(date)).toBe("2026-12-10");
  });

  it("creates a local noon date", () => {
    const date = parseLocalCalendarDate("2026-12-10");

    expect(date.getHours()).toBe(12);
    expect(date.getMinutes()).toBe(0);
  });

  it("supports valid leap days", () => {
    const date = parseLocalCalendarDate("2028-02-29");

    expect(getLocalDate(date)).toBe("2028-02-29");
  });

  it("preserves years below 100", () => {
    const date = parseLocalCalendarDate("0099-01-01");

    expect(date.getFullYear()).toBe(99);
    expect(getLocalDate(date)).toBe("0099-01-01");
  });

  it.each([
    "",
    "2026-02-29",
    "2026-13-01",
    "2026-04-31",
    "2026-12-00",
    "0000-01-01",
    "12/10/2026",
  ])("rejects invalid date %s", (value) => {
    expect(() => parseLocalCalendarDate(value)).toThrow();
  });
});

describe("addCalendarDays", () => {
  it("adds one calendar day", () => {
    expect(
      addCalendarDays("2026-12-10", 1),
    ).toBe("2026-12-11");
  });

  it("subtracts one calendar day", () => {
    expect(
      addCalendarDays("2026-12-10", -1),
    ).toBe("2026-12-09");
  });

  it("crosses month boundaries", () => {
    expect(
      addCalendarDays("2026-12-01", -1),
    ).toBe("2026-11-30");
  });

  it("crosses year boundaries", () => {
    expect(
      addCalendarDays("2026-12-31", 1),
    ).toBe("2027-01-01");
  });

  it("handles leap years", () => {
    expect(
      addCalendarDays("2028-02-28", 1),
    ).toBe("2028-02-29");
  });

  it("handles non-leap years", () => {
    expect(
      addCalendarDays("2027-02-28", 1),
    ).toBe("2027-03-01");
  });

  it("preserves dates when adding zero", () => {
    expect(
      addCalendarDays("2026-12-10", 0),
    ).toBe("2026-12-10");
  });

  it("handles daylight-saving start", () => {
    expect(
      addCalendarDays("2026-03-07", 1),
    ).toBe("2026-03-08");
  });

  it("handles daylight-saving end", () => {
    expect(
      addCalendarDays("2026-10-31", 1),
    ).toBe("2026-11-01");
  });

  it.each([0.5, NaN, Infinity])(
    "rejects invalid day offset %s",
    (days) => {
      expect(() =>
        addCalendarDays("2026-12-10", days),
      ).toThrow();
    },
  );

  it("rejects dates below the supported range", () => {
    expect(() =>
      addCalendarDays("0001-01-01", -1),
    ).toThrow();
  });

  it("rejects dates above the supported range", () => {
    expect(() =>
      addCalendarDays("9999-12-31", 1),
    ).toThrow();
  });
});

describe("formatCalendarDate", () => {
  it("formats an English calendar date", () => {
    expect(
      formatCalendarDate("2026-12-10"),
    ).toBe("December 10, 2026");
  });

  it("supports Vietnamese localization", () => {
    const formatted = formatCalendarDate(
      "2026-12-10",
      "vi-VN",
    );

    expect(formatted).toContain("2026");
    expect(formatted).toContain("12");
    expect(formatted).toContain("10");
  });

  it("rejects invalid dates", () => {
    expect(() =>
      formatCalendarDate("invalid"),
    ).toThrow();
  });
});