import { isValidCalendarDate } from "@/domain/utils/calendar-date";

function parseBusinessDate(value: string): Date {
  if (!isValidCalendarDate(value)) {
    throw new Error(`Invalid calendar date: ${value}`);
  }

  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));

  const date = new Date(Date.UTC(2000, 0, 1, 12));

  date.setUTCFullYear(year, month - 1, day);

  return date;
}

export function formatLocalizedDate(
  value: string,
  locale: string,
  options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "long",
    day: "numeric",
  },
): string {
  const isVietnamese = /^vi(?:-|$)/i.test(locale);

  const localizedOptions = { ...options };

  if (isVietnamese && localizedOptions.month === "short") {
    localizedOptions.month = "long";
  }

  return new Intl.DateTimeFormat(locale, {
    ...localizedOptions,
    calendar: "gregory",
    timeZone: "UTC",
  }).format(parseBusinessDate(value));
}

export function formatCompactMonth(month: string): string {
  parseBusinessDate(`${month}-01`);

  const [year, monthNumber] = month.split("-");

  return `${monthNumber}/${year}`;
}

export function formatLocalizedMonth(
  month: string,
  locale: string,
  options: Intl.DateTimeFormatOptions = {
    month: "long",
    year: "numeric",
  },
): string {
  return formatLocalizedDate(`${month}-01`, locale, options);
}

export function formatLocalizedTimestamp(
  value: string,
  locale: string,
  unavailable: string,
  options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  },
): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return unavailable;
  }

  const isVietnamese = /^vi(?:-|$)/i.test(locale);

  const localizedOptions: Intl.DateTimeFormatOptions = {
    ...options,
  };

  if (isVietnamese) {
    if (localizedOptions.month === "short") {
      localizedOptions.month = "2-digit";
    }

    if (localizedOptions.day === "numeric") {
      localizedOptions.day = "2-digit";
    }

    if (localizedOptions.hour !== undefined) {
      localizedOptions.hourCycle = "h23";
    }
  }

  return new Intl.DateTimeFormat(locale, {
    ...localizedOptions,
    calendar: "gregory",
  }).format(date);
}
