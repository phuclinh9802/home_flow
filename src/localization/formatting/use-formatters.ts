import { useContext, useMemo } from "react";

import type { Money } from "@/domain/value-objects/money";

import { LocalizationContext } from "@/providers/localization-context";

import {
    formatLocalizedDate,
    formatLocalizedMonth,
    formatLocalizedTimestamp,
} from "./format-date";

import { formatLocalizedMoney } from "./format-money";

import {
    formatLocalizedNumber,
    formatLocalizedPercentage,
} from "./format-number";

export function useFormatters() {
  const context = useContext(LocalizationContext);

  if (context === null) {
    throw new Error("useFormatters must be used within LocalizationProvider.");
  }

  const { locale } = context;

  return useMemo(
    () => ({
      locale,

      formatMoney(amount: Money, currency: string = "USD"): string {
        return formatLocalizedMoney(amount, locale, currency);
      },

      formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
        return formatLocalizedNumber(value, locale, options);
      },

      formatPercentage(ratio: number, fractionDigits?: number): string {
        return formatLocalizedPercentage(ratio, locale, fractionDigits);
      },

      formatDate(value: string, options?: Intl.DateTimeFormatOptions): string {
        return formatLocalizedDate(value, locale, options);
      },

      formatMonth(value: string, options?: Intl.DateTimeFormatOptions): string {
        return formatLocalizedMonth(value, locale, options);
      },

      formatTimestamp(
        value: string,
        unavailable: string,
        options?: Intl.DateTimeFormatOptions,
      ): string {
        return formatLocalizedTimestamp(value, locale, unavailable, options);
      },
    }),
    [locale],
  );
}
