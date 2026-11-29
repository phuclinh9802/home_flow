
import type { Money } from "../value-objects/money";

export type FinancialSummary = {
  propertyId: string;
  month: string;

  totalIncome: Money;
  totalReimbursements: Money;
  totalExpenses: Money;
  totalPrincipal: Money;
  totalEscrow: Money;

  totalCashInflow: Money;
  totalCashOutflow: Money;
  netCashOutflow: Money;

  transactionCount: number;
};
