import { describe, expect, it } from "@jest/globals";

import {
    formatCompactMonth,
    formatLocalizedDate,
    formatLocalizedMonth,
    formatLocalizedTimestamp,
} from "../format-date";

describe("formatLocalizedDate", () => {
  it("formats English business dates", () => {
    expect(formatLocalizedDate("2026-12-19", "en-US")).toBe(
      "December 19, 2026",
    );
  });

  it("formats Vietnamese business dates", () => {
    expect(formatLocalizedDate("2026-12-19", "vi-VN")).toBe(
      "19 tháng 12, 2026",
    );
  });

  it("supports short date formatting", () => {
    expect(
      formatLocalizedDate("2026-12-19", "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
    ).toBe("Dec 19, 2026");
  });

  it("supports numeric Vietnamese dates", () => {
    expect(
      formatLocalizedDate("2026-12-19", "vi-VN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }),
    ).toBe("19/12/2026");
  });

  it("supports valid leap dates", () => {
    expect(formatLocalizedDate("2028-02-29", "en-US")).toBe(
      "February 29, 2028",
    );
  });

  it.each([
    "2027-02-29",
    "2026-13-01",
    "2026-04-31",
    "2026-00-01",
    "2026-12-00",
    "2026-2-01",
    "",
  ])("rejects invalid business date %s", (value) => {
    expect(() => formatLocalizedDate(value, "en-US")).toThrow(
      "Invalid calendar date",
    );
  });

  it("preserves years below 100", () => {
    expect(formatLocalizedDate("0099-01-01", "en-US")).toBe("January 1, 99");
  });

  it.each([
    "America/Chicago",
    "Asia/Ho_Chi_Minh",
    "Pacific/Kiritimati",
    "Pacific/Pago_Pago",
  ])("preserves the business date with %s", (timeZone) => {
    expect(
      formatLocalizedDate("2026-12-19", "en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone,
      }),
    ).toBe("December 19, 2026");
  });

  it("preserves Gregorian calendar semantics", () => {
    expect(
      formatLocalizedDate("2026-12-19", "en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        calendar: "buddhist",
      }),
    ).toBe("December 19, 2026");
  });
});

describe("formatLocalizedMonth", () => {
  it("formats English reporting months", () => {
    expect(formatLocalizedMonth("2026-12", "en-US")).toBe("December 2026");
  });

  it("formats Vietnamese reporting months", () => {
    expect(formatLocalizedMonth("2026-12", "vi-VN")).toBe("tháng 12 năm 2026");
  });

  it("supports abbreviated month labels", () => {
    expect(
      formatLocalizedMonth("2026-12", "en-US", {
        month: "short",
      }),
    ).toBe("Dec");
  });

  it.each(["2026-13", "2026-00", "2026-1", ""])(
    "rejects invalid reporting month %s",
    (month) => {
      expect(() => formatLocalizedMonth(month, "en-US")).toThrow(
        "Invalid calendar date",
      );
    },
  );
});

describe("formatLocalizedTimestamp", () => {
  const timestamp = "2026-12-19T18:30:00Z";

  it("formats an English timestamp", () => {
    expect(
      formatLocalizedTimestamp(timestamp, "en-US", "Unavailable", {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }),
    ).toBe("Dec 19, 2026");
  });

  it("formats a Vietnamese timestamp", () => {
    expect(
      formatLocalizedTimestamp(timestamp, "vi-VN", "Không khả dụng", {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }),
    ).toBe("19/12/2026");
  });

  it("returns the English fallback for invalid timestamps", () => {
    expect(formatLocalizedTimestamp("invalid", "en-US", "Unavailable")).toBe(
      "Unavailable",
    );
  });

  it("returns the Vietnamese fallback for invalid timestamps", () => {
    expect(formatLocalizedTimestamp("invalid", "vi-VN", "Không khả dụng")).toBe(
      "Không khả dụng",
    );
  });

  it("returns the fallback for empty timestamps", () => {
    expect(formatLocalizedTimestamp("", "en-US", "Unavailable")).toBe(
      "Unavailable",
    );
  });

  it("allows audit dates to change across time zones", () => {
    const options: Intl.DateTimeFormatOptions = {
      year: "numeric",
      month: "long",
      day: "numeric",
    };

    const chicago = formatLocalizedTimestamp(
      timestamp,
      "en-US",
      "Unavailable",
      {
        ...options,
        timeZone: "America/Chicago",
      },
    );

    const hanoi = formatLocalizedTimestamp(timestamp, "en-US", "Unavailable", {
      ...options,
      timeZone: "Asia/Ho_Chi_Minh",
    });

    expect(chicago).toBe("December 19, 2026");
    expect(hanoi).toBe("December 20, 2026");
  });
});

describe("Vietnamese date typography", () => {
  it("uses full month names in transaction rows", () => {
    expect(
      formatLocalizedDate("2026-12-19", "vi-VN", {
        month: "short",
        day: "numeric",
      }),
    ).toBe("19 tháng 12");
  });

  it("uses full month names in property dates", () => {
    expect(
      formatLocalizedDate("2025-12-22", "vi-VN", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    ).toBe("22 tháng 12, 2025");
  });

  it("preserves abbreviated English month names", () => {
    expect(
      formatLocalizedDate("2026-12-19", "en-US", {
        month: "short",
        day: "numeric",
      }),
    ).toBe("Dec 19");
  });

  it("does not mutate supplied formatting options", () => {
    const options = Object.freeze({
      month: "short" as const,
      day: "numeric" as const,
    });

    formatLocalizedDate("2026-12-19", "vi-VN", options);

    expect(options.month).toBe("short");
  });
});

describe("formatCompactMonth", () => {
  it.each([
    ["2026-12", "12/2026"],
    ["2027-01", "01/2027"],
    ["2027-02", "02/2027"],
    ["2027-09", "09/2027"],
    ["2028-02", "02/2028"],
    ["0099-01", "01/0099"],
  ])("formats %s as %s", (month, expected) => {
    expect(formatCompactMonth(month)).toBe(expected);
  });

  it.each(["2026-13", "2026-00", "2026-1", ""])(
    "rejects invalid month %s",
    (month) => {
      expect(() => formatCompactMonth(month)).toThrow();
    },
  );
});
