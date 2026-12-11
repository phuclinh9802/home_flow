import { isValidCalendarDate } from "./calendar-date";
import { getLocalDate } from "./local-calendar";

/**
 * Converts a calendar date into a local Date object.
 *
 * Local noon avoids most daylight-saving transitions
 * that can occur around midnight.
 */
export function parseLocalCalendarDate(
  value: string,
): Date {
  if (!isValidCalendarDate(value)) {
    throw new Error(`Invalid calendar date: ${value}`);
  }

  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));

  const date = new Date(2000, 0, 1, 12);

  date.setFullYear(year, month - 1, day);

  if (getLocalDate(date) !== value) {
    throw new Error(
      `Calendar date cannot be represented locally: ${value}`,
    );
  }

  return date;
}

/**
 * Adds or subtracts calendar days without assuming
 * that every day contains exactly 24 hours.
 */
export function addCalendarDays(
  value: string,
  days: number,
): string {
  if (!Number.isSafeInteger(days)) {
    throw new Error("Days must be a safe integer.");
  }

  const date = parseLocalCalendarDate(value);

  date.setDate(date.getDate() + days);

  const result = getLocalDate(date);

  if (!isValidCalendarDate(result)) {
    throw new Error("Result is outside the supported date range.");
  }

  return result;
}

/**
 * Formats a stored date for display.
 */
export function formatCalendarDate(
  value: string,
  locale = "en-US",
): string {
  const date = parseLocalCalendarDate(value);

  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
    calendar: "gregory",
  }).format(date);
}

/**
 * Adds calendar months, clamping the day when
 * the destination month is shorter.
 */
export function addCalendarMonths(
  value: string,
  months: number,
): string {
  if (!Number.isSafeInteger(months)) {
    throw new Error("Months must be a safe integer.");
  }

  const date = parseLocalCalendarDate(value);
  const originalDay = date.getDate();

  date.setDate(1);
  date.setMonth(date.getMonth() + months);

  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid resulting date.");
  }

  const lastDay = new Date(date.getTime());

  lastDay.setMonth(lastDay.getMonth() + 1, 0);

  date.setDate(
    Math.min(originalDay, lastDay.getDate()),
  );

  const result = getLocalDate(date);

  if (!isValidCalendarDate(result)) {
    throw new Error(
      "Result is outside the supported date range.",
    );
  }

  return result;
}

export function addCalendarYears(
  value: string,
  years: number,
): string {
  if (!Number.isSafeInteger(years)) {
    throw new Error("Years must be a safe integer.");
  }

  return addCalendarMonths(value, years * 12);
}
