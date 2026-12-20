import { describe, expect, it } from "@jest/globals";

import {
    formatLocalizedNumber,
    formatLocalizedPercentage,
} from "../format-number";

describe("formatLocalizedNumber", () => {
  it("formats English integers", () => {
    expect(formatLocalizedNumber(10000, "en-US")).toBe("10,000");
  });

  it("formats Vietnamese integers", () => {
    expect(formatLocalizedNumber(10000, "vi-VN")).toBe("10.000");
  });

  it("formats English decimal numbers", () => {
    expect(formatLocalizedNumber(1234.56, "en-US")).toBe("1,234.56");
  });

  it("formats Vietnamese decimal numbers", () => {
    expect(formatLocalizedNumber(1234.56, "vi-VN")).toBe("1.234,56");
  });

  it("formats zero", () => {
    expect(formatLocalizedNumber(0, "vi-VN")).toBe("0");
  });

  it("supports custom precision", () => {
    expect(
      formatLocalizedNumber(12.5, "vi-VN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    ).toBe("12,50");
  });
});

describe("formatLocalizedPercentage", () => {
  it("formats English percentages", () => {
    expect(formatLocalizedPercentage(0.689, "en-US")).toBe("68.9%");
  });

  it("formats Vietnamese percentages", () => {
    expect(formatLocalizedPercentage(0.689, "vi-VN")).toBe("68,9%");
  });

  it("formats zero coverage", () => {
    expect(formatLocalizedPercentage(0, "en-US")).toBe("0.0%");
  });

  it("formats complete coverage", () => {
    expect(formatLocalizedPercentage(1, "vi-VN")).toBe("100,0%");
  });

  it("does not clamp ratios above one", () => {
    expect(formatLocalizedPercentage(1.25, "en-US")).toBe("125.0%");
  });

  it("supports negative ratios", () => {
    expect(formatLocalizedPercentage(-0.25, "vi-VN")).toBe("-25,0%");
  });

  it("supports configurable precision", () => {
    expect(formatLocalizedPercentage(0.689, "en-US", 0)).toBe("69%");
  });

  it("rounds to the requested precision", () => {
    expect(formatLocalizedPercentage(0.68876, "vi-VN", 2)).toBe("68,88%");
  });
});

describe("financial record count formatting", () => {
  it("formats large English record counts", () => {
    expect(formatLocalizedNumber(1250, "en-US")).toBe("1,250");
  });

  it("formats large Vietnamese record counts", () => {
    expect(formatLocalizedNumber(1250, "vi-VN")).toBe("1.250");
  });

  it("preserves singular record counts", () => {
    expect(formatLocalizedNumber(1, "en-US")).toBe("1");

    expect(formatLocalizedNumber(1, "vi-VN")).toBe("1");
  });

  it("preserves zero record counts", () => {
    expect(formatLocalizedNumber(0, "en-US")).toBe("0");

    expect(formatLocalizedNumber(0, "vi-VN")).toBe("0");
  });

  it("formats English coverage accessibility values", () => {
    expect(
      formatLocalizedNumber(68.9, "en-US", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }),
    ).toBe("68.9");
  });

  it("formats Vietnamese coverage accessibility values", () => {
    expect(
      formatLocalizedNumber(68.9, "vi-VN", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }),
    ).toBe("68,9");
  });
});
