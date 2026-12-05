
import { describe, expect, it } from "@jest/globals";

import { isValidCalendarDate } from "../calendar-date";

describe("isValidCalendarDate", () => {
  it.each([
    "2026-01-01",
    "2026-12-31",
    "2026-02-28",
    "2028-02-29",
    "2000-02-29",
    "2400-02-29",
    "2026-04-30",
    "2026-06-30",
    "0001-01-01",
    "9999-12-31",
  ])("accepts valid date: %s", (date) => {
    expect(isValidCalendarDate(date)).toBe(true);
  });

  it.each([
    "",
    "2026",
    "2026-12",
    "2026-1-01",
    "2026-01-1",
    "12/05/2026",
    "2026-00-01",
    "2026-13-01",
    "2026-01-00",
    "2026-01-32",
    "2026-04-31",
    "2026-06-31",
    "2026-02-29",
    "1900-02-29",
    "2100-02-29",
    "2028-02-30",
    "0000-01-01",
    " 2026-12-05",
    "2026-12-05 ",
    "2026-12-05T15:00:00Z",
  ])("rejects invalid date: %s", (date) => {
    expect(isValidCalendarDate(date)).toBe(false);
  });
});
