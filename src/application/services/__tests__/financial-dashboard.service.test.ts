
import {
    describe,
    expect,
    it,
    jest,
} from "@jest/globals";

import type {
    Category,
    CategoryKind,
} from "@/domain/models/category";

import type { Transaction } from "@/domain/models/transaction";

import {
    fromDollars,
    ZERO_MONEY,
} from "@/domain/value-objects/money";

import { FinancialDashboardService } from "../financial-dashboard.service";

const PROPERTY_ID = "property-1";
const MONTH = "2026-12";
const NOW = "2026-12-09T12:00:00Z";

function makeCategory(
  id: string,
  kind: CategoryKind,
): Category {
  return {
    id,
    name: id,
    kind,
    isSystem: true,
    createdAt: NOW,
    updatedAt: NOW,
  };
}

const categories: Category[] = [
  makeCategory("rent", "income"),
  makeCategory("utilities", "reimbursement"),
  makeCategory("interest", "expense"),
  makeCategory("principal", "principal"),
  makeCategory("escrow", "escrow"),
  makeCategory("electricity", "expense"),
];

function makeTransaction(
  id: string,
  categoryId: string,
  amount: string,
  date = "2026-12-01",
  propertyId = PROPERTY_ID,
): Transaction {
  return {
    id,
    propertyId,
    categoryId,
    amount: fromDollars(amount),
    date,
    description: id,
    notes: null,
    createdAt: NOW,
    updatedAt: NOW,
  };
}

const transactions = [
  makeTransaction("1", "rent", "1700"),
  makeTransaction("2", "utilities", "100"),
  makeTransaction("3", "interest", "1200"),
  makeTransaction("4", "principal", "500"),
  makeTransaction("5", "escrow", "767.43"),
  makeTransaction(
    "6",
    "electricity",
    "123.86",
    "2026-12-09",
  ),
];

function setup(
  records: Transaction[] = transactions,
  availableCategories: Category[] = categories,
) {
  const reader = {
    getTransactionsByMonth: jest.fn(
      async (
        _propertyId: string,
        _month: string,
      ): Promise<Transaction[]> => records,
    ),
    getCategories: jest.fn(
      async (): Promise<Category[]> =>
        availableCategories,
    ),
  };

  return {
    reader,
    service: new FinancialDashboardService(
      reader,
    ),
  };
}

describe("FinancialDashboardService", () => {
  it("queries the requested property and month", async () => {
    const { service, reader } = setup();

    await service.getDashboard(
      PROPERTY_ID,
      MONTH,
    );

    expect(
      reader.getTransactionsByMonth,
    ).toHaveBeenCalledWith(
      PROPERTY_ID,
      MONTH,
    );

    expect(
      reader.getCategories,
    ).toHaveBeenCalledTimes(1);
  });

  it("calculates all financial classifications", async () => {
    const { service } = setup();

    const { summary } =
      await service.getDashboard(
        PROPERTY_ID,
        MONTH,
      );

    expect(summary.totalIncome).toBe(
      fromDollars("1700"),
    );

    expect(summary.totalReimbursements).toBe(
      fromDollars("100"),
    );

    expect(summary.totalExpenses).toBe(
      fromDollars("1323.86"),
    );

    expect(summary.totalPrincipal).toBe(
      fromDollars("500"),
    );

    expect(summary.totalEscrow).toBe(
      fromDollars("767.43"),
    );

    expect(summary.totalCashInflow).toBe(
      fromDollars("1800"),
    );

    expect(summary.totalCashOutflow).toBe(
      fromDollars("2591.29"),
    );

    expect(summary.netCashOutflow).toBe(
      fromDollars("791.29"),
    );

    expect(summary.transactionCount).toBe(6);
  });

  it("returns zero totals for an empty month", async () => {
    const { service } = setup([]);

    const dashboard =
      await service.getDashboard(
        PROPERTY_ID,
        MONTH,
      );

    expect(
      dashboard.summary.netCashOutflow,
    ).toBe(ZERO_MONEY);

    expect(
      dashboard.summary.totalCashInflow,
    ).toBe(ZERO_MONEY);

    expect(
      dashboard.summary.totalCashOutflow,
    ).toBe(ZERO_MONEY);

    expect(
      dashboard.summary.transactionCount,
    ).toBe(0);

    expect(dashboard.transactions).toEqual([]);
    expect(
      dashboard.recentTransactions,
    ).toEqual([]);
  });

  it("attaches category information", async () => {
    const { service } = setup();

    const dashboard =
      await service.getDashboard(
        PROPERTY_ID,
        MONTH,
      );

    const electricity =
      dashboard.transactions.find(
        (entry) =>
          entry.transaction.id === "6",
      );

    expect(electricity?.category.kind).toBe(
      "expense",
    );

    expect(electricity?.category.id).toBe(
      "electricity",
    );
  });

  it("limits recent activity without changing totals", async () => {
    const { service } = setup();

    const dashboard =
      await service.getDashboard(
        PROPERTY_ID,
        MONTH,
      );

    expect(dashboard.transactions).toHaveLength(6);

    expect(
      dashboard.recentTransactions,
    ).toHaveLength(5);

    expect(
      dashboard.summary.transactionCount,
    ).toBe(6);
  });

  it("sorts transactions newest first", async () => {
    const { service } = setup();

    const dashboard =
      await service.getDashboard(
        PROPERTY_ID,
        MONTH,
      );

    expect(
      dashboard.transactions.map(
        (entry) => entry.transaction.id,
      ),
    ).toEqual([
      "6",
      "5",
      "4",
      "3",
      "2",
      "1",
    ]);
  });

  it("excludes transactions outside the requested property and month", async () => {
    const { service } = setup([
      ...transactions,
      makeTransaction(
        "other-property",
        "rent",
        "999",
        "2026-12-01",
        "property-2",
      ),
      makeTransaction(
        "previous-month",
        "rent",
        "999",
        "2026-11-30",
      ),
    ]);

    const dashboard =
      await service.getDashboard(
        PROPERTY_ID,
        MONTH,
      );

    expect(dashboard.transactions).toHaveLength(6);

    expect(
      dashboard.summary.netCashOutflow,
    ).toBe(fromDollars("791.29"));
  });

  it("supports negative net cash outflow", async () => {
    const { service } = setup([
      makeTransaction("1", "rent", "1700"),
    ]);

    const { summary } =
      await service.getDashboard(
        PROPERTY_ID,
        MONTH,
      );

    expect(summary.netCashOutflow).toBe(
      fromDollars("-1700"),
    );
  });

  it("rejects missing category information", async () => {
    const { service } = setup([
      makeTransaction(
        "1",
        "unknown",
        "100",
      ),
    ]);

    await expect(
      service.getDashboard(
        PROPERTY_ID,
        MONTH,
      ),
    ).rejects.toThrow(
      "Category not found: unknown",
    );
  });

  it("rejects an invalid month before querying", async () => {
    const { service, reader } = setup();

    await expect(
      service.getDashboard(
        PROPERTY_ID,
        "2026-13",
      ),
    ).rejects.toThrow();

    expect(
      reader.getTransactionsByMonth,
    ).not.toHaveBeenCalled();

    expect(
      reader.getCategories,
    ).not.toHaveBeenCalled();
  });

  it("propagates transaction retrieval failures", async () => {
    const { service, reader } = setup();

    reader.getTransactionsByMonth
      .mockRejectedValueOnce(
        new Error("Database unavailable"),
      );

    await expect(
      service.getDashboard(
        PROPERTY_ID,
        MONTH,
      ),
    ).rejects.toThrow(
      "Database unavailable",
    );
  });

  it("propagates category retrieval failures", async () => {
    const { service, reader } = setup();

    reader.getCategories.mockRejectedValueOnce(
      new Error("Category retrieval failed"),
    );

    await expect(
      service.getDashboard(
        PROPERTY_ID,
        MONTH,
      ),
    ).rejects.toThrow(
      "Category retrieval failed",
    );
  });
});
