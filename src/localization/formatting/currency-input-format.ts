import { fromDollars, toCents } from "@/domain/value-objects/money";

import { formatLocalizedNumber } from "./format-number";

function isVietnamese(locale: string): boolean {
  return /^vi(?:-|$)/i.test(locale);
}

export function normalizeCurrencyInput(value: string, locale: string): string {
  if (isVietnamese(locale) && /^-?\d+,\d{0,2}$/.test(value)) {
    return value.replace(",", ".");
  }

  return value;
}

export function formatCurrencyInputDisplay(
  value: string,
  locale: string,
): string {
  if (value.trim() === "") {
    return "";
  }

  try {
    const amount = fromDollars(value);

    return formatLocalizedNumber(toCents(amount) / 100, locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  } catch {
    return value;
  }
}

export function getCurrencyInputPrefix(locale: string): string {
  return isVietnamese(locale) ? "US$" : "$";
}
