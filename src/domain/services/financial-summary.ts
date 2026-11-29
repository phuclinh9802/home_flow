
import type { Category } from "../models/category";
import type { FinancialSummary } from "../models/financial-summary";
import type { Transaction } from "../models/transaction";

import {
    addMoney,
    subtractMoney,
    toCents,
    ZERO_MONEY,
} from "../value-objects/money";

export function calculateMonthlySummary(
  propertyId: string,
  month: string,
  transactions: readonly Transaction[],
  categories: readonly Category[],
): FinancialSummary {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw new Error("Month must use YYYY-MM format.");
  }

  const categoryMap = new Map(
    categories.map((category) => [
      category.id,
      category,
    ]),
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

    if (transaction.date.slice(0, 7) !== month) {
      continue;
    }

    const category = categoryMap.get(
      transaction.categoryId,
    );

    if (!category) {
      throw new Error(
        `Category not found: ${transaction.categoryId}`,
      );
    }

    if (toCents(transaction.amount) <= 0) {
      throw new Error(
        `Invalid transaction amount: ${transaction.id}`,
      );
    }

    switch (category.kind) {
      case "income":
        totalIncome = addMoney(
          totalIncome,
          transaction.amount,
        );
        break;

      case "reimbursement":
        totalReimbursements = addMoney(
          totalReimbursements,
          transaction.amount,
        );
        break;

      case "expense":
        totalExpenses = addMoney(
          totalExpenses,
          transaction.amount,
        );
        break;

      case "principal":
        totalPrincipal = addMoney(
          totalPrincipal,
          transaction.amount,
        );
        break;

      case "escrow":
        totalEscrow = addMoney(
          totalEscrow,
          transaction.amount,
        );
        break;

      default: {
        const exhaustiveCheck: never = category.kind;

        throw new Error(
          `Unsupported category: ${exhaustiveCheck}`,
        );
      }
    }

    transactionCount++;
  }

  const totalCashInflow = addMoney(
    totalIncome,
    totalReimbursements,
  );

  const totalCashOutflow = addMoney(
    addMoney(totalExpenses, totalPrincipal),
    totalEscrow,
  );

  const netCashOutflow = subtractMoney(
    totalCashOutflow,
    totalCashInflow,
  );

  return {
    propertyId,
    month,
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
