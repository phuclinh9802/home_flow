
import {
    describe,
    expect,
    it,
} from "@jest/globals";

import {
    getLocalDate,
    getLocalMonth,
} from "../local-calendar";

describe("Local calendar utilities", () => {
  it("formats a local calendar date", () => {
    expect(
      getLocalDate(
        new Date(2026, 11, 9, 19, 30),
      ),
    ).toBe("2026-12-09");
  });

  it("pads single-digit months and days", () => {
    expect(
      getLocalDate(
        new Date(2027, 0, 5),
      ),
    ).toBe("2027-01-05");
  });

  it("preserves the local month near midnight", () => {
    expect(
      getLocalMonth(
        new Date(2026, 11, 31, 23, 59),
      ),
    ).toBe("2026-12");
  });

  it("handles the beginning of a new year", () => {
    expect(
      getLocalMonth(
        new Date(2027, 0, 1, 0, 0),
      ),
    ).toBe("2027-01");
  });

  it("supports leap day", () => {
    expect(
      getLocalDate(
        new Date(2028, 1, 29),
      ),
    ).toBe("2028-02-29");
  });

  it("rejects invalid dates", () => {
    expect(() =>
      getLocalDate(new Date(NaN)),
    ).toThrow("Invalid date.");
  });
});
