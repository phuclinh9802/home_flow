import type {
    FinancialDateRange,
    FinancialPeriod,
    FinancialPeriodSelection,
} from "../models/financial-period";

import { isValidCalendarDate } from "./calendar-date";

import { addCalendarDays, addCalendarMonths } from "./date-conversion";

import { getMonthRange } from "./month-range";

export function validateFinancialDateRange(range: FinancialDateRange): void {
  const { startDate, endDateExclusive } = range;

  if (startDate !== null && !isValidCalendarDate(startDate)) {
    throw new Error("Invalid financial range start date.");
  }

  if (endDateExclusive !== null && !isValidCalendarDate(endDateExclusive)) {
    throw new Error("Invalid financial range end date.");
  }

  if (
    startDate !== null &&
    endDateExclusive !== null &&
    startDate >= endDateExclusive
  ) {
    throw new Error("Financial range start must precede its end.");
  }
}

function getCalendarMonthRange(
  month: string,
  monthCount: number,
): FinancialDateRange {
  const selectedMonth = getMonthRange(month);

  return {
    startDate: addCalendarMonths(selectedMonth.startDate, -(monthCount - 1)),

    endDateExclusive: selectedMonth.endDateExclusive,
  };
}

export function resolveFinancialPeriod(
  selection: FinancialPeriodSelection,
): FinancialPeriod {
  let range: FinancialDateRange;

  switch (selection.kind) {
    case "month":
      range = getMonthRange(selection.month);
      break;

    case "three-months":
      range = getCalendarMonthRange(selection.month, 3);
      break;

    case "six-months":
      range = getCalendarMonthRange(selection.month, 6);
      break;

    case "year-to-date": {
      const { referenceDate } = selection;

      if (!isValidCalendarDate(referenceDate)) {
        throw new Error("Invalid financial period reference date.");
      }

      range = {
        startDate: `${referenceDate.slice(0, 4)}-01-01`,

        endDateExclusive: addCalendarDays(referenceDate, 1),
      };

      break;
    }

    case "all-time":
      range = {
        startDate: null,
        endDateExclusive: null,
      };
      break;

    default: {
      const exhaustiveCheck: never = selection;

      throw new Error(
        `Unsupported financial period: ${JSON.stringify(exhaustiveCheck)}`,
      );
    }
  }

  validateFinancialDateRange(range);

  return {
    selection,
    range,
  };
}

export function isDateInFinancialRange(
  date: string,
  range: FinancialDateRange,
): boolean {
  validateFinancialDateRange(range);

  if (!isValidCalendarDate(date)) {
    return false;
  }

  if (range.startDate !== null && date < range.startDate) {
    return false;
  }

  if (range.endDateExclusive !== null && date >= range.endDateExclusive) {
    return false;
  }

  return true;
}
