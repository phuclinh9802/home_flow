import { describe, expect, it, jest } from "@jest/globals";

import type { Category, CategoryKind } from "@/domain/models/category";

import type { Transaction } from "@/domain/models/transaction";

import type { FinancialDateRange } from "@/domain/models/financial-period";
import { fromDollars, ZERO_MONEY } from "@/domain/value-objects/money";
import { FinancialDashboardService } from "../financial-dashboard.service";

const PROPERTY_ID = "property-1";
const MONTH = "2026-12";
const NOW = "2026-12-09T12:00:00Z";

function makeCategory(id: string, kind: CategoryKind): Category {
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
  makeTransaction("6", "electricity", "123.86", "2026-12-09"),
];

function setup(
  records: Transaction[] = transactions,
  availableCategories: Category[] = categories,
) {
  const reader = {
    getTransactionsByMonth: jest.fn(
      async (_propertyId: string, _month: string): Promise<Transaction[]> =>
        records,
    ),

    getTransactionsByDateRange: jest.fn(
      async (
        _propertyId: string,
        _range: FinancialDateRange,
      ): Promise<Transaction[]> => records,
    ),

    getCategories: jest.fn(
      async (): Promise<Category[]> => availableCategories,
    ),
  };

  return {
    reader,
    service: new FinancialDashboardService(reader),
  };
}

describe("FinancialDashboardService", () => {
  it("queries the requested property and month", async () => {
    const { service, reader } = setup();

    await service.getDashboard(PROPERTY_ID, MONTH);

    expect(reader.getTransactionsByMonth).toHaveBeenCalledWith(
      PROPERTY_ID,
      MONTH,
    );

    expect(reader.getCategories).toHaveBeenCalledTimes(1);
  });

  it("calculates all financial classifications", async () => {
    const { service } = setup();

    const { summary } = await service.getDashboard(PROPERTY_ID, MONTH);

    expect(summary.totalIncome).toBe(fromDollars("1700"));

    expect(summary.totalReimbursements).toBe(fromDollars("100"));

    expect(summary.totalExpenses).toBe(fromDollars("1323.86"));

    expect(summary.totalPrincipal).toBe(fromDollars("500"));

    expect(summary.totalEscrow).toBe(fromDollars("767.43"));

    expect(summary.totalCashInflow).toBe(fromDollars("1800"));

    expect(summary.totalCashOutflow).toBe(fromDollars("2591.29"));

    expect(summary.netCashOutflow).toBe(fromDollars("791.29"));

    expect(summary.transactionCount).toBe(6);
  });

  it("returns zero totals for an empty month", async () => {
    const { service } = setup([]);

    const dashboard = await service.getDashboard(PROPERTY_ID, MONTH);

    expect(dashboard.summary.netCashOutflow).toBe(ZERO_MONEY);

    expect(dashboard.summary.totalCashInflow).toBe(ZERO_MONEY);

    expect(dashboard.summary.totalCashOutflow).toBe(ZERO_MONEY);

    expect(dashboard.summary.transactionCount).toBe(0);

    expect(dashboard.transactions).toEqual([]);
    expect(dashboard.recentTransactions).toEqual([]);
  });

  it("attaches category information", async () => {
    const { service } = setup();

    const dashboard = await service.getDashboard(PROPERTY_ID, MONTH);

    const electricity = dashboard.transactions.find(
      (entry) => entry.transaction.id === "6",
    );

    expect(electricity?.category.kind).toBe("expense");

    expect(electricity?.category.id).toBe("electricity");
  });

  it("limits recent activity without changing totals", async () => {
    const { service } = setup();

    const dashboard = await service.getDashboard(PROPERTY_ID, MONTH);

    expect(dashboard.transactions).toHaveLength(6);

    expect(dashboard.recentTransactions).toHaveLength(5);

    expect(dashboard.summary.transactionCount).toBe(6);
  });

  it("sorts transactions newest first", async () => {
    const { service } = setup();

    const dashboard = await service.getDashboard(PROPERTY_ID, MONTH);

    expect(dashboard.transactions.map((entry) => entry.transaction.id)).toEqual(
      ["6", "5", "4", "3", "2", "1"],
    );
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
      makeTransaction("previous-month", "rent", "999", "2026-11-30"),
    ]);

    const dashboard = await service.getDashboard(PROPERTY_ID, MONTH);

    expect(dashboard.transactions).toHaveLength(6);

    expect(dashboard.summary.netCashOutflow).toBe(fromDollars("791.29"));
  });

  it("supports negative net cash outflow", async () => {
    const { service } = setup([makeTransaction("1", "rent", "1700")]);

    const { summary } = await service.getDashboard(PROPERTY_ID, MONTH);

    expect(summary.netCashOutflow).toBe(fromDollars("-1700"));
  });

  it("rejects missing category information", async () => {
    const { service } = setup([makeTransaction("1", "unknown", "100")]);

    await expect(service.getDashboard(PROPERTY_ID, MONTH)).rejects.toThrow(
      "Category not found: unknown",
    );
  });

  it("rejects an invalid month before querying", async () => {
    const { service, reader } = setup();

    await expect(
      service.getDashboard(PROPERTY_ID, "2026-13"),
    ).rejects.toThrow();

    expect(reader.getTransactionsByMonth).not.toHaveBeenCalled();

    expect(reader.getCategories).not.toHaveBeenCalled();
  });

  it("propagates transaction retrieval failures", async () => {
    const { service, reader } = setup();

    reader.getTransactionsByMonth.mockRejectedValueOnce(
      new Error("Database unavailable"),
    );

    await expect(service.getDashboard(PROPERTY_ID, MONTH)).rejects.toThrow(
      "Database unavailable",
    );
  });

  it("propagates category retrieval failures", async () => {
    const { service, reader } = setup();

    reader.getCategories.mockRejectedValueOnce(
      new Error("Category retrieval failed"),
    );

    await expect(service.getDashboard(PROPERTY_ID, MONTH)).rejects.toThrow(
      "Category retrieval failed",
    );
  });
});

describe("FinancialDashboardService deletion regression", () => {
  it.each([
    {
      name: "rental income",
      transactionId: "1",
      income: "0",
      reimbursements: "100",
      expenses: "1323.86",
      principal: "500",
      escrow: "767.43",
      cashInflow: "100",
      cashOutflow: "2591.29",
      netCashOutflow: "2491.29",
    },
    {
      name: "utility reimbursement",
      transactionId: "2",
      income: "1700",
      reimbursements: "0",
      expenses: "1323.86",
      principal: "500",
      escrow: "767.43",
      cashInflow: "1700",
      cashOutflow: "2591.29",
      netCashOutflow: "891.29",
    },
    {
      name: "mortgage interest",
      transactionId: "3",
      income: "1700",
      reimbursements: "100",
      expenses: "123.86",
      principal: "500",
      escrow: "767.43",
      cashInflow: "1800",
      cashOutflow: "1391.29",
      netCashOutflow: "-408.71",
    },
    {
      name: "mortgage principal",
      transactionId: "4",
      income: "1700",
      reimbursements: "100",
      expenses: "1323.86",
      principal: "0",
      escrow: "767.43",
      cashInflow: "1800",
      cashOutflow: "2091.29",
      netCashOutflow: "291.29",
    },
    {
      name: "mortgage escrow",
      transactionId: "5",
      income: "1700",
      reimbursements: "100",
      expenses: "1323.86",
      principal: "500",
      escrow: "0",
      cashInflow: "1800",
      cashOutflow: "1823.86",
      netCashOutflow: "23.86",
    },
    {
      name: "electricity expense",
      transactionId: "6",
      income: "1700",
      reimbursements: "100",
      expenses: "1200",
      principal: "500",
      escrow: "767.43",
      cashInflow: "1800",
      cashOutflow: "2467.43",
      netCashOutflow: "667.43",
    },
  ])(
    "recalculates all financial metrics after removing $name",
    async (scenario) => {
      const { service, reader } = setup();

      const before = await service.getDashboard(PROPERTY_ID, MONTH);

      expect(before.summary.transactionCount).toBe(6);

      expect(before.summary.netCashOutflow).toBe(fromDollars("791.29"));

      const remainingTransactions = transactions.filter(
        (transaction) => transaction.id !== scenario.transactionId,
      );

      reader.getTransactionsByMonth.mockResolvedValueOnce(
        remainingTransactions,
      );

      const after = await service.getDashboard(PROPERTY_ID, MONTH);

      const { summary } = after;

      expect(summary.totalIncome).toBe(fromDollars(scenario.income));

      expect(summary.totalReimbursements).toBe(
        fromDollars(scenario.reimbursements),
      );

      expect(summary.totalExpenses).toBe(fromDollars(scenario.expenses));

      expect(summary.totalPrincipal).toBe(fromDollars(scenario.principal));

      expect(summary.totalEscrow).toBe(fromDollars(scenario.escrow));

      expect(summary.totalCashInflow).toBe(fromDollars(scenario.cashInflow));

      expect(summary.totalCashOutflow).toBe(fromDollars(scenario.cashOutflow));

      expect(summary.netCashOutflow).toBe(fromDollars(scenario.netCashOutflow));

      expect(summary.transactionCount).toBe(5);

      expect(after.transactions).toHaveLength(5);

      expect(after.recentTransactions).toHaveLength(5);

      expect(
        after.transactions.some(
          (entry) => entry.transaction.id === scenario.transactionId,
        ),
      ).toBe(false);

      expect(
        after.recentTransactions.some(
          (entry) => entry.transaction.id === scenario.transactionId,
        ),
      ).toBe(false);

      expect(
        after.transactions.map((entry) => entry.transaction.id).sort(),
      ).toEqual(
        remainingTransactions.map((transaction) => transaction.id).sort(),
      );

      expect(before.summary.transactionCount).toBe(6);

      expect(reader.getTransactionsByMonth).toHaveBeenCalledTimes(2);
    },
  );

  it("recalculates zero balances after removing the final transaction", async () => {
    const { service, reader } = setup([
      makeTransaction("last", "electricity", "123.86"),
    ]);

    const before = await service.getDashboard(PROPERTY_ID, MONTH);

    expect(before.summary.transactionCount).toBe(1);

    expect(before.summary.totalExpenses).toBe(fromDollars("123.86"));

    reader.getTransactionsByMonth.mockResolvedValueOnce([]);

    const after = await service.getDashboard(PROPERTY_ID, MONTH);

    expect(after.summary).toMatchObject({
      totalIncome: ZERO_MONEY,
      totalReimbursements: ZERO_MONEY,
      totalExpenses: ZERO_MONEY,
      totalPrincipal: ZERO_MONEY,
      totalEscrow: ZERO_MONEY,
      totalCashInflow: ZERO_MONEY,
      totalCashOutflow: ZERO_MONEY,
      netCashOutflow: ZERO_MONEY,
      transactionCount: 0,
    });

    expect(after.transactions).toEqual([]);

    expect(after.recentTransactions).toEqual([]);
  });

  it("backfills recent activity after removing the newest transaction", async () => {
    const { service, reader } = setup();

    const before = await service.getDashboard(PROPERTY_ID, MONTH);

    expect(
      before.recentTransactions.map((entry) => entry.transaction.id),
    ).toEqual(["6", "5", "4", "3", "2"]);

    reader.getTransactionsByMonth.mockResolvedValueOnce(
      transactions.filter((transaction) => transaction.id !== "6"),
    );

    const after = await service.getDashboard(PROPERTY_ID, MONTH);

    expect(
      after.recentTransactions.map((entry) => entry.transaction.id),
    ).toEqual(["5", "4", "3", "2", "1"]);

    expect(after.summary.transactionCount).toBe(5);
  });
});

describe("FinancialDashboardService period reporting", () => {
  const periodRecords = [
    makeTransaction("prior-year", "rent", "1000", "2025-12-31"),
    makeTransaction("jan-rent", "rent", "1000", "2026-01-01"),
    makeTransaction("jun-expense", "electricity", "100", "2026-06-30"),
    makeTransaction("jul-rent", "rent", "1500", "2026-07-01"),
    makeTransaction("sep-expense", "electricity", "200", "2026-09-30"),
    makeTransaction("oct-rent", "rent", "1700", "2026-10-01"),
    makeTransaction("nov-expense", "interest", "1200", "2026-11-30"),
    ...transactions,
    makeTransaction("dec-future", "electricity", "50", "2026-12-31"),
    makeTransaction("next-year", "rent", "1700", "2027-01-01"),
    makeTransaction(
      "other-property",
      "rent",
      "9999",
      "2026-12-01",
      "property-2",
    ),
  ];

  it("queries the resolved monthly date range", async () => {
    const { service, reader } = setup(periodRecords);

    const dashboard = await service.getDashboardByPeriod(PROPERTY_ID, {
      kind: "month",
      month: MONTH,
    });

    expect(reader.getTransactionsByDateRange).toHaveBeenCalledWith(
      PROPERTY_ID,
      {
        startDate: "2026-12-01",
        endDateExclusive: "2027-01-01",
      },
    );

    expect(reader.getTransactionsByMonth).not.toHaveBeenCalled();

    expect(reader.getCategories).toHaveBeenCalledTimes(1);

    expect(dashboard.period.selection).toEqual({
      kind: "month",
      month: MONTH,
    });
  });

  it("queries and aggregates three calendar months", async () => {
    const { service, reader } = setup(periodRecords);

    const dashboard = await service.getDashboardByPeriod(PROPERTY_ID, {
      kind: "three-months",
      month: MONTH,
    });

    expect(reader.getTransactionsByDateRange).toHaveBeenCalledWith(
      PROPERTY_ID,
      {
        startDate: "2026-10-01",
        endDateExclusive: "2027-01-01",
      },
    );

    expect(dashboard.summary.totalCashInflow).toBe(fromDollars("3500"));

    expect(dashboard.summary.totalCashOutflow).toBe(fromDollars("3841.29"));

    expect(dashboard.summary.netCashOutflow).toBe(fromDollars("341.29"));

    expect(dashboard.summary.transactionCount).toBe(9);
    expect(dashboard.transactions).toHaveLength(9);
  });

  it("queries and aggregates six calendar months", async () => {
    const { service, reader } = setup(periodRecords);

    const dashboard = await service.getDashboardByPeriod(PROPERTY_ID, {
      kind: "six-months",
      month: MONTH,
    });

    expect(reader.getTransactionsByDateRange).toHaveBeenCalledWith(
      PROPERTY_ID,
      {
        startDate: "2026-07-01",
        endDateExclusive: "2027-01-01",
      },
    );

    expect(dashboard.summary.totalCashInflow).toBe(fromDollars("5000"));

    expect(dashboard.summary.totalCashOutflow).toBe(fromDollars("4041.29"));

    expect(dashboard.summary.netCashOutflow).toBe(fromDollars("-958.71"));

    expect(dashboard.summary.transactionCount).toBe(11);
    expect(dashboard.transactions).toHaveLength(11);
  });

  it("queries year-to-date without future records", async () => {
    const { service, reader } = setup(periodRecords);

    const dashboard = await service.getDashboardByPeriod(PROPERTY_ID, {
      kind: "year-to-date",
      referenceDate: "2026-12-13",
    });

    expect(reader.getTransactionsByDateRange).toHaveBeenCalledWith(
      PROPERTY_ID,
      {
        startDate: "2026-01-01",
        endDateExclusive: "2026-12-14",
      },
    );

    expect(dashboard.summary.totalCashInflow).toBe(fromDollars("6000"));

    expect(dashboard.summary.totalCashOutflow).toBe(fromDollars("4091.29"));

    expect(dashboard.summary.netCashOutflow).toBe(fromDollars("-1908.71"));

    expect(dashboard.summary.transactionCount).toBe(12);

    const ids = dashboard.transactions.map(({ transaction }) => transaction.id);

    expect(ids).not.toContain("prior-year");
    expect(ids).not.toContain("dec-future");
    expect(ids).not.toContain("next-year");
  });

  it("queries all recorded financial history", async () => {
    const { service, reader } = setup(periodRecords);

    const dashboard = await service.getDashboardByPeriod(PROPERTY_ID, {
      kind: "all-time",
    });

    expect(reader.getTransactionsByDateRange).toHaveBeenCalledWith(
      PROPERTY_ID,
      {
        startDate: null,
        endDateExclusive: null,
      },
    );

    expect(dashboard.summary.totalCashInflow).toBe(fromDollars("8700"));

    expect(dashboard.summary.totalCashOutflow).toBe(fromDollars("4141.29"));

    expect(dashboard.summary.netCashOutflow).toBe(fromDollars("-4558.71"));

    expect(dashboard.summary.transactionCount).toBe(15);
    expect(dashboard.transactions).toHaveLength(15);
  });

  it("preserves property isolation across all time", async () => {
    const { service } = setup(periodRecords);

    const dashboard = await service.getDashboardByPeriod("property-2", {
      kind: "all-time",
    });

    expect(dashboard.summary.propertyId).toBe("property-2");

    expect(dashboard.summary.totalIncome).toBe(fromDollars("9999"));

    expect(dashboard.summary.transactionCount).toBe(1);

    expect(
      dashboard.transactions.map(({ transaction }) => transaction.id),
    ).toEqual(["other-property"]);
  });

  it("attaches category information across periods", async () => {
    const { service } = setup(periodRecords);

    const dashboard = await service.getDashboardByPeriod(PROPERTY_ID, {
      kind: "all-time",
    });

    for (const entry of dashboard.transactions) {
      expect(entry.category.id).toBe(entry.transaction.categoryId);

      expect(entry.category).toEqual(
        categories.find(
          (category) => category.id === entry.transaction.categoryId,
        ),
      );
    }
  });

  it("sorts transactions by date, creation time and id", async () => {
    const records = [
      makeTransaction("a", "rent", "10", "2026-12-01"),
      makeTransaction("b", "rent", "10", "2026-12-01"),
      {
        ...makeTransaction("c", "rent", "10", "2026-12-01"),
        createdAt: "2026-12-10T12:00:00Z",
      },
      makeTransaction("newest-date", "rent", "10", "2026-12-02"),
    ];

    const { service } = setup(records);

    const dashboard = await service.getDashboardByPeriod(PROPERTY_ID, {
      kind: "all-time",
    });

    expect(
      dashboard.transactions.map(({ transaction }) => transaction.id),
    ).toEqual(["newest-date", "c", "b", "a"]);
  });

  it("limits recent activity without truncating history", async () => {
    const { service } = setup(periodRecords);

    const dashboard = await service.getDashboardByPeriod(PROPERTY_ID, {
      kind: "all-time",
    });

    expect(dashboard.transactions).toHaveLength(15);

    expect(dashboard.recentTransactions).toHaveLength(5);

    expect(dashboard.recentTransactions).toEqual(
      dashboard.transactions.slice(0, 5),
    );

    expect(dashboard.summary.transactionCount).toBe(15);
  });

  it("returns an empty dashboard for an empty period", async () => {
    const { service } = setup(periodRecords);

    const dashboard = await service.getDashboardByPeriod(PROPERTY_ID, {
      kind: "month",
      month: "2027-02",
    });

    expect(dashboard.summary.totalCashInflow).toBe(ZERO_MONEY);

    expect(dashboard.summary.totalCashOutflow).toBe(ZERO_MONEY);

    expect(dashboard.summary.netCashOutflow).toBe(ZERO_MONEY);

    expect(dashboard.summary.transactionCount).toBe(0);
    expect(dashboard.transactions).toEqual([]);
    expect(dashboard.recentTransactions).toEqual([]);
  });

  it("rejects an invalid month before querying", async () => {
    const { service, reader } = setup();

    await expect(
      service.getDashboardByPeriod(PROPERTY_ID, {
        kind: "three-months",
        month: "2026-13",
      }),
    ).rejects.toThrow("Month must use YYYY-MM format.");

    expect(reader.getTransactionsByDateRange).not.toHaveBeenCalled();

    expect(reader.getCategories).not.toHaveBeenCalled();
  });

  it("rejects an invalid YTD reference date before querying", async () => {
    const { service, reader } = setup();

    await expect(
      service.getDashboardByPeriod(PROPERTY_ID, {
        kind: "year-to-date",
        referenceDate: "2026-02-30",
      }),
    ).rejects.toThrow("Invalid financial period reference date.");

    expect(reader.getTransactionsByDateRange).not.toHaveBeenCalled();

    expect(reader.getCategories).not.toHaveBeenCalled();
  });

  it("propagates date-range retrieval failures", async () => {
    const { service, reader } = setup();

    reader.getTransactionsByDateRange.mockRejectedValueOnce(
      new Error("Database unavailable"),
    );

    await expect(
      service.getDashboardByPeriod(PROPERTY_ID, {
        kind: "all-time",
      }),
    ).rejects.toThrow("Database unavailable");
  });

  it("propagates category retrieval failures", async () => {
    const { service, reader } = setup();

    reader.getCategories.mockRejectedValueOnce(
      new Error("Categories unavailable"),
    );

    await expect(
      service.getDashboardByPeriod(PROPERTY_ID, {
        kind: "all-time",
      }),
    ).rejects.toThrow("Categories unavailable");
  });

  it("rejects missing category information", async () => {
    const records = [makeTransaction("missing", "unknown-category", "100")];

    const { service } = setup(records);

    await expect(
      service.getDashboardByPeriod(PROPERTY_ID, {
        kind: "all-time",
      }),
    ).rejects.toThrow("Category not found: unknown-category");
  });

  it("preserves compatibility with the monthly dashboard", async () => {
    const { service } = setup(periodRecords);

    const monthly = await service.getDashboard(PROPERTY_ID, MONTH);

    const period = await service.getDashboardByPeriod(PROPERTY_ID, {
      kind: "month",
      month: MONTH,
    });

    expect(period.summary).toEqual({
      propertyId: monthly.summary.propertyId,
      range: {
        startDate: "2026-12-01",
        endDateExclusive: "2027-01-01",
      },
      totalIncome: monthly.summary.totalIncome,
      totalReimbursements: monthly.summary.totalReimbursements,
      totalExpenses: monthly.summary.totalExpenses,
      totalPrincipal: monthly.summary.totalPrincipal,
      totalEscrow: monthly.summary.totalEscrow,
      totalCashInflow: monthly.summary.totalCashInflow,
      totalCashOutflow: monthly.summary.totalCashOutflow,
      netCashOutflow: monthly.summary.netCashOutflow,
      transactionCount: monthly.summary.transactionCount,
    });

    expect(period.transactions).toEqual(monthly.transactions);

    expect(period.recentTransactions).toEqual(monthly.recentTransactions);
  });

  it("recalculates period totals after transaction deletion", async () => {
    const { service, reader } = setup(periodRecords);

    const before = await service.getDashboardByPeriod(PROPERTY_ID, {
      kind: "all-time",
    });

    reader.getTransactionsByDateRange.mockResolvedValueOnce(
      periodRecords.filter((transaction) => transaction.id !== "oct-rent"),
    );

    const after = await service.getDashboardByPeriod(PROPERTY_ID, {
      kind: "all-time",
    });

    expect(before.summary.totalCashInflow).toBe(fromDollars("8700"));

    expect(after.summary.totalCashInflow).toBe(fromDollars("7000"));

    expect(after.summary.totalCashOutflow).toBe(fromDollars("4141.29"));

    expect(after.summary.netCashOutflow).toBe(fromDollars("-2858.71"));

    expect(after.summary.transactionCount).toBe(14);
    expect(after.transactions).toHaveLength(14);
  });
});
