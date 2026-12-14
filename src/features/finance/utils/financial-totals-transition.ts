export type FinancialTransitionTotals = Readonly<{
  cashInflow: number;
  cashOutflow: number;
  netCashOutflow: number;
}>;

export function interpolateFinancialTotals(
  from: FinancialTransitionTotals,
  to: FinancialTransitionTotals,
  progress: number,
): FinancialTransitionTotals {
  "worklet";

  const normalizedProgress = Math.max(0, Math.min(1, progress));

  const cashInflow = Math.round(
    from.cashInflow + (to.cashInflow - from.cashInflow) * normalizedProgress,
  );

  const cashOutflow = Math.round(
    from.cashOutflow + (to.cashOutflow - from.cashOutflow) * normalizedProgress,
  );

  return {
    cashInflow,
    cashOutflow,
    netCashOutflow: cashOutflow - cashInflow,
  };
}
