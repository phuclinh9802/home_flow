
import type { Category } from "@/domain/models/category";
import type { FinancialSummary } from "@/domain/models/financial-summary";
import type { Transaction } from "@/domain/models/transaction";

import { calculateMonthlySummary } from "@/domain/services/financial-summary";
import { getMonthRange } from "@/domain/utils/month-range";

import type { TransactionService } from "./transaction.service";

export type DashboardTransaction = {
  readonly transaction: Transaction;
  readonly category: Category;
};

export type FinancialDashboard = {
  readonly summary: FinancialSummary;
  readonly transactions: readonly DashboardTransaction[];
  readonly recentTransactions: readonly DashboardTransaction[];
};

type FinancialDashboardReader = Pick<
  TransactionService,
  "getTransactionsByMonth" | "getCategories"
>;

const RECENT_TRANSACTION_LIMIT = 5;

export class FinancialDashboardService {
  constructor(
    private readonly transactionService: FinancialDashboardReader,
  ) {}

  async getDashboard(
    propertyId: string,
    month: string,
  ): Promise<FinancialDashboard> {
    getMonthRange(month);

    const [transactions, categories] =
      await Promise.all([
        this.transactionService.getTransactionsByMonth(
          propertyId,
          month,
        ),
        this.transactionService.getCategories(),
      ]);

    const summary = calculateMonthlySummary(
      propertyId,
      month,
      transactions,
      categories,
    );

    const categoryMap = new Map(
      categories.map((category) => [
        category.id,
        category,
      ]),
    );

    const dashboardTransactions = transactions
      .filter(
        (transaction) =>
          transaction.propertyId === propertyId &&
          transaction.date.slice(0, 7) === month,
      )
      .map((transaction): DashboardTransaction => {
        const category = categoryMap.get(
          transaction.categoryId,
        );

        if (!category) {
          throw new Error(
            `Category not found: ${transaction.categoryId}`,
          );
        }

        return {
          transaction,
          category,
        };
      })
      .sort(
        (a, b) =>
          b.transaction.date.localeCompare(
            a.transaction.date,
          ) ||
          b.transaction.createdAt.localeCompare(
            a.transaction.createdAt,
          ) ||
          b.transaction.id.localeCompare(
            a.transaction.id,
          ),
      );

    return {
      summary,
      transactions: dashboardTransactions,
      recentTransactions:
        dashboardTransactions.slice(
          0,
          RECENT_TRANSACTION_LIMIT,
        ),
    };
  }
}
