import type { FinancialPeriodSelection } from "@/domain/models/financial-period";

import { resolveFinancialPeriod } from "@/domain/utils/financial-period";

import {
    formatLocalizedDate,
    formatLocalizedMonth,
} from "@/localization/formatting/format-date";

function formatMonth(
  date: string,
  includeYear: boolean,
  locale: string,
): string {
  return formatLocalizedDate(date, locale, {
    month: "short",
    ...(includeYear ? { year: "numeric" } : {}),
  });
}

function isVietnameseLocale(locale: string): boolean {
  return /^vi(?:-|$)/i.test(locale);
}

function formatNumericMonth(date: string): string {
  return `${date.slice(5, 7)}/${date.slice(0, 4)}`;
}

export function formatFinancialPeriodLabel(
  selection: FinancialPeriodSelection,
  locale: string = "en-US",
  allTimeLabel: string = "All recorded history",
): string {
  const isVietnamese = isVietnameseLocale(locale);
  switch (selection.kind) {
    case "month": {
      const label = formatLocalizedMonth(selection.month, locale);

      return isVietnamese
        ? label.charAt(0).toLocaleUpperCase(locale) + label.slice(1)
        : label;
    }

    case "three-months":
    case "six-months": {
      const { range } = resolveFinancialPeriod(selection);

      const startDate = range.startDate;

      if (startDate === null) {
        throw new Error("Expected a bounded financial period.");
      }

      const endMonthDate = `${selection.month}-01`;

      const sameYear = startDate.slice(0, 4) === endMonthDate.slice(0, 4);

      if (isVietnamese) {
        if (sameYear) {
          const startMonth = Number(startDate.slice(5, 7));
          const endMonth = Number(endMonthDate.slice(5, 7));
          const year = endMonthDate.slice(0, 4);

          return `Tháng ${startMonth} – ${endMonth}/${year}`;
        }

        return (
          `${formatNumericMonth(startDate)}` +
          ` – ${formatNumericMonth(endMonthDate)}`
        );
      }

      return (
        `${formatMonth(startDate, !sameYear, locale)}` +
        ` – ${formatMonth(endMonthDate, true, locale)}`
      );
    }

    case "year-to-date": {
      const startDate = `${selection.referenceDate.slice(0, 4)}-01-01`;

      const startLabel = formatLocalizedDate(startDate, locale, {
        month: "short",
        day: "numeric",
      });

      const endLabel = formatLocalizedDate(selection.referenceDate, locale, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      if (isVietnamese) {
        const year = selection.referenceDate.slice(0, 4);
        const month = selection.referenceDate.slice(5, 7);
        const day = selection.referenceDate.slice(8, 10);

        return `01/01 – ${day}/${month}/${year}`;
      }

      return `${startLabel} – ${endLabel}`;
    }

    case "all-time":
      return allTimeLabel;
  }
}
