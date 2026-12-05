
export type MonthRange = {
  readonly startDate: string;
  readonly endDateExclusive: string;
};

export function getMonthRange(month: string): MonthRange {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw new Error("Month must use YYYY-MM format.");
  }

  const year = Number(month.slice(0, 4));
  const monthNumber = Number(month.slice(5, 7));

  if (year === 0 || (year === 9999 && monthNumber === 12)) {
    throw new Error("Month is outside the supported date range.");
  }

  const nextYear =
    monthNumber === 12 ? year + 1 : year;

  const nextMonth =
    monthNumber === 12 ? 1 : monthNumber + 1;

  const formattedYear =
    String(nextYear).padStart(4, "0");

  const formattedMonth =
    String(nextMonth).padStart(2, "0");

  return {
    startDate: `${month}-01`,
    endDateExclusive:
      `${formattedYear}-${formattedMonth}-01`,
  };
}
