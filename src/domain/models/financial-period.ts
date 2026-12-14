export type FinancialPeriodKind =
  | "month"
  | "three-months"
  | "six-months"
  | "year-to-date"
  | "all-time";

export type FinancialPeriodSelection =
  | {
      readonly kind: "month" | "three-months" | "six-months";

      readonly month: string;
    }
  | {
      readonly kind: "year-to-date";
      readonly referenceDate: string;
    }
  | {
      readonly kind: "all-time";
    };

export type FinancialDateRange = {
  readonly startDate: string | null;
  readonly endDateExclusive: string | null;
};

export type FinancialPeriod = {
  readonly selection: FinancialPeriodSelection;
  readonly range: FinancialDateRange;
};
