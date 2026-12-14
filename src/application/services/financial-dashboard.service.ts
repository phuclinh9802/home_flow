import type { Category } from "@/domain/models/category";

import type {
  FinancialDateRange,
  FinancialPeriod,
  FinancialPeriodSelection,
} from "@/domain/models/financial-period";

import type {
  FinancialRangeSummary,
  FinancialSummary,
  FinancialTotals,
} from "@/domain/models/financial-summary";

import type { Transaction } from "@/domain/models/transaction";

import {
  calculateFinancialRangeSummary,
  calculateMonthlySummary,
} from "@/domain/services/financial-summary";

import {
  isDateInFinancialRange,
  resolveFinancialPeriod,
} from "@/domain/utils/financial-period";

import { getMonthRange } from "@/domain/utils/month-range";

import type { TransactionService } from "./transaction.service";

export type DashboardTransaction = {
  readonly transaction: Transaction;
  readonly category: Category;
};

type DashboardData<TSummary extends FinancialTotals> = {
  readonly summary: TSummary;
  readonly transactions: readonly DashboardTransaction[];
  readonly recentTransactions: readonly DashboardTransaction[];
};

export type FinancialDashboard = DashboardData<FinancialSummary>;

export type FinancialPeriodDashboard = DashboardData<FinancialRangeSummary> & {
  readonly period: FinancialPeriod;
};

type FinancialDashboardReader = Pick<
  TransactionService,
  "getTransactionsByMonth" | "getTransactionsByDateRange" | "getCategories"
>;

const RECENT_TRANSACTION_LIMIT = 5;

export class FinancialDashboardService {
  constructor(private readonly transactionService: FinancialDashboardReader) {}

  async getDashboard(
    propertyId: string,
    month: string,
  ): Promise<FinancialDashboard> {
    const range = getMonthRange(month);

    const [transactions, categories] = await Promise.all([
      this.transactionService.getTransactionsByMonth(propertyId, month),
      this.transactionService.getCategories(),
    ]);

    const summary = calculateMonthlySummary(
      propertyId,
      month,
      transactions,
      categories,
    );

    return this.buildDashboard(
      propertyId,
      range,
      summary,
      transactions,
      categories,
    );
  }

  async getDashboardByPeriod(
    propertyId: string,
    selection: FinancialPeriodSelection,
  ): Promise<FinancialPeriodDashboard> {
    const period = resolveFinancialPeriod(selection);

    const [transactions, categories] = await Promise.all([
      this.transactionService.getTransactionsByDateRange(
        propertyId,
        period.range,
      ),
      this.transactionService.getCategories(),
    ]);

    const summary = calculateFinancialRangeSummary(
      propertyId,
      period.range,
      transactions,
      categories,
    );

    return {
      ...this.buildDashboard(
        propertyId,
        period.range,
        summary,
        transactions,
        categories,
      ),
      period,
    };
  }

  private buildDashboard<TSummary extends FinancialTotals>(
    propertyId: string,
    range: FinancialDateRange,
    summary: TSummary,
    transactions: readonly Transaction[],
    categories: readonly Category[],
  ): DashboardData<TSummary> {
    const categoryMap = new Map(
      categories.map((category) => [category.id, category]),
    );

    const dashboardTransactions = transactions
      .filter(
        (transaction) =>
          transaction.propertyId === propertyId &&
          isDateInFinancialRange(transaction.date, range),
      )
      .map((transaction): DashboardTransaction => {
        const category = categoryMap.get(transaction.categoryId);

        if (!category) {
          throw new Error(`Category not found: ${transaction.categoryId}`);
        }

        return {
          transaction,
          category,
        };
      })
      .sort(
        (a, b) =>
          b.transaction.date.localeCompare(a.transaction.date) ||
          b.transaction.createdAt.localeCompare(a.transaction.createdAt) ||
          b.transaction.id.localeCompare(a.transaction.id),
      );

    return {
      summary,
      transactions: dashboardTransactions,
      recentTransactions: dashboardTransactions.slice(
        0,
        RECENT_TRANSACTION_LIMIT,
      ),
    };
  }
}
