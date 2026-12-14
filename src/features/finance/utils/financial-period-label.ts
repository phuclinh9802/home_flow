import type { FinancialPeriodSelection } from "@/domain/models/financial-period";

import { parseLocalCalendarDate } from "@/domain/utils/date-conversion";

import { resolveFinancialPeriod } from "@/domain/utils/financial-period";

function formatMonth(date: string, includeYear: boolean): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    ...(includeYear ? { year: "numeric" } : {}),
  }).format(parseLocalCalendarDate(date));
}

export function formatFinancialPeriodLabel(
  selection: FinancialPeriodSelection,
): string {
  switch (selection.kind) {
    case "month":
      return new Intl.DateTimeFormat("en-US", {
        month: "long",
        year: "numeric",
      }).format(parseLocalCalendarDate(`${selection.month}-01`));

    case "three-months":
    case "six-months": {
      const { range } = resolveFinancialPeriod(selection);

      const startDate = range.startDate;

      if (startDate === null) {
        throw new Error("Expected a bounded financial period.");
      }

      const endMonthDate = `${selection.month}-01`;

      const sameYear = startDate.slice(0, 4) === endMonthDate.slice(0, 4);

      return (
        `${formatMonth(startDate, !sameYear)}` +
        ` – ${formatMonth(endMonthDate, true)}`
      );
    }

    case "year-to-date": {
      const referenceDate = parseLocalCalendarDate(selection.referenceDate);

      const endLabel = new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(referenceDate);

      return `Jan 1 – ${endLabel}`;
    }

    case "all-time":
      return "All recorded history";
  }
}
