import type { Category } from "../models/category";
import type { FinancialDateRange } from "../models/financial-period";
import type {
  FinancialRangeSummary,
  FinancialSummary,
} from "../models/financial-summary";
import type { Transaction } from "../models/transaction";

import {
  isDateInFinancialRange,
  validateFinancialDateRange,
} from "../utils/financial-period";

import { getMonthRange } from "../utils/month-range";

import {
  addMoney,
  subtractMoney,
  toCents,
  ZERO_MONEY,
} from "../value-objects/money";

export function calculateFinancialRangeSummary(
  propertyId: string,
  range: FinancialDateRange,
  transactions: readonly Transaction[],
  categories: readonly Category[],
): FinancialRangeSummary {
  validateFinancialDateRange(range);

  const categoryMap = new Map(
    categories.map((category) => [category.id, category]),
  );

  let totalIncome = ZERO_MONEY;
  let totalReimbursements = ZERO_MONEY;
  let totalExpenses = ZERO_MONEY;
  let totalPrincipal = ZERO_MONEY;
  let totalEscrow = ZERO_MONEY;
  let transactionCount = 0;

  for (const transaction of transactions) {
    if (transaction.propertyId !== propertyId) {
      continue;
    }

    if (!isDateInFinancialRange(transaction.date, range)) {
      continue;
    }

    const category = categoryMap.get(transaction.categoryId);

    if (!category) {
      throw new Error(`Category not found: ${transaction.categoryId}`);
    }

    if (toCents(transaction.amount) <= 0) {
      throw new Error(`Invalid transaction amount: ${transaction.id}`);
    }

    switch (category.kind) {
      case "income":
        totalIncome = addMoney(totalIncome, transaction.amount);
        break;

      case "reimbursement":
        totalReimbursements = addMoney(totalReimbursements, transaction.amount);
        break;

      case "expense":
        totalExpenses = addMoney(totalExpenses, transaction.amount);
        break;

      case "principal":
        totalPrincipal = addMoney(totalPrincipal, transaction.amount);
        break;

      case "escrow":
        totalEscrow = addMoney(totalEscrow, transaction.amount);
        break;

      default: {
        const exhaustiveCheck: never = category.kind;

        throw new Error(`Unsupported category: ${exhaustiveCheck}`);
      }
    }

    transactionCount++;
  }

  const totalCashInflow = addMoney(totalIncome, totalReimbursements);

  const totalCashOutflow = addMoney(
    addMoney(totalExpenses, totalPrincipal),
    totalEscrow,
  );

  const netCashOutflow = subtractMoney(totalCashOutflow, totalCashInflow);

  return {
    propertyId,
    range: { ...range },
    totalIncome,
    totalReimbursements,
    totalExpenses,
    totalPrincipal,
    totalEscrow,
    totalCashInflow,
    totalCashOutflow,
    netCashOutflow,
    transactionCount,
  };
}

export function calculateMonthlySummary(
  propertyId: string,
  month: string,
  transactions: readonly Transaction[],
  categories: readonly Category[],
): FinancialSummary {
  const summary = calculateFinancialRangeSummary(
    propertyId,
    getMonthRange(month),
    transactions,
    categories,
  );

  return {
    propertyId: summary.propertyId,
    month,
    totalIncome: summary.totalIncome,
    totalReimbursements: summary.totalReimbursements,
    totalExpenses: summary.totalExpenses,
    totalPrincipal: summary.totalPrincipal,
    totalEscrow: summary.totalEscrow,
    totalCashInflow: summary.totalCashInflow,
    totalCashOutflow: summary.totalCashOutflow,
    netCashOutflow: summary.netCashOutflow,
    transactionCount: summary.transactionCount,
  };
}
