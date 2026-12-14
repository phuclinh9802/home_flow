import type { Money } from "../value-objects/money";
import type { FinancialDateRange } from "./financial-period";

export interface FinancialTotals {
  readonly totalIncome: Money;
  readonly totalReimbursements: Money;
  readonly totalExpenses: Money;
  readonly totalPrincipal: Money;
  readonly totalEscrow: Money;
  readonly totalCashInflow: Money;
  readonly totalCashOutflow: Money;
  readonly netCashOutflow: Money;
  readonly transactionCount: number;
}

export interface FinancialSummary extends FinancialTotals {
  readonly propertyId: string;
  readonly month: string;
}

export interface FinancialRangeSummary extends FinancialTotals {
  readonly propertyId: string;
  readonly range: FinancialDateRange;
}
