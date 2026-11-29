
import { describe, expect, it } from "@jest/globals";

import type {
    Category,
    CategoryKind,
} from "../../models/category";

import type { Transaction } from "../../models/transaction";
import { fromDollars } from "../../value-objects/money";
import { calculateMonthlySummary } from "../financial-summary";

const PROPERTY_ID = "property-1";
const MONTH = "2026-12";
const TIMESTAMP = "2026-12-01T00:00:00.000Z";

function createCategory(
  id: string,
  kind: CategoryKind,
): Category {
  return {
    id,
    name: id,
    kind,
    isSystem: true,
    createdAt: TIMESTAMP,
    updatedAt: TIMESTAMP,
  };
}

const categories: Category[] = [
  createCategory("utilities", "expense"),
  createCategory("interest", "expense"),
  createCategory("maintenance", "expense"),
  createCategory("rent", "income"),
  createCategory("reimbursement", "reimbursement"),
  createCategory("principal", "principal"),
  createCategory("escrow", "escrow"),
];

function createTransaction(
  categoryId: string,
  amount: string,
  overrides: Partial<Transaction> = {},
): Transaction {
  return {
    id: `transaction-${categoryId}`,
    propertyId: PROPERTY_ID,
    categoryId,
    amount: fromDollars(amount),
    date: "2026-12-10",
    description: categoryId,
    notes: null,
    createdAt: TIMESTAMP,
    updatedAt: TIMESTAMP,
    ...overrides,
  };
}

function summarize(transactions: Transaction[]) {
  return calculateMonthlySummary(
    PROPERTY_ID,
    MONTH,
    transactions,
    categories,
  );
}

describe("calculateMonthlySummary", () => {
  it("returns zero totals for an empty month", () => {
    expect(summarize([])).toMatchObject({
      totalIncome: 0,
      totalReimbursements: 0,
      totalExpenses: 0,
      totalPrincipal: 0,
      totalEscrow: 0,
      totalCashInflow: 0,
      totalCashOutflow: 0,
      netCashOutflow: 0,
      transactionCount: 0,
    });
  });

  it("calculates expenses and rental income", () => {
    const result = summarize([
      createTransaction("utilities", "300"),
      createTransaction("rent", "1700"),
    ]);

    expect(result.totalExpenses).toBe(30000);
    expect(result.totalIncome).toBe(170000);
    expect(result.netCashOutflow).toBe(-140000);
  });

  it("separates principal from expenses", () => {
    const result = summarize([
      createTransaction("principal", "300"),
      createTransaction("interest", "1250"),
    ]);

    expect(result.totalPrincipal).toBe(30000);
    expect(result.totalExpenses).toBe(125000);
    expect(result.totalCashOutflow).toBe(155000);
  });

  it("separates escrow from expenses", () => {
    const result = summarize([
      createTransaction("escrow", "917.43"),
    ]);

    expect(result.totalEscrow).toBe(91743);
    expect(result.totalExpenses).toBe(0);
    expect(result.totalCashOutflow).toBe(91743);
  });

  it("includes reimbursements in cash inflow", () => {
    const result = summarize([
      createTransaction("rent", "1700"),
      createTransaction("reimbursement", "100"),
    ]);

    expect(result.totalIncome).toBe(170000);
    expect(result.totalReimbursements).toBe(10000);
    expect(result.totalCashInflow).toBe(180000);
  });

  it("excludes transactions from other months", () => {
    const result = summarize([
      createTransaction("utilities", "300"),
      createTransaction("rent", "1700", {
        date: "2026-11-30",
      }),
    ]);

    expect(result.transactionCount).toBe(1);
    expect(result.totalIncome).toBe(0);
    expect(result.totalExpenses).toBe(30000);
  });

  it("excludes transactions from other properties", () => {
    const result = summarize([
      createTransaction("utilities", "300"),
      createTransaction("rent", "1700", {
        propertyId: "property-2",
      }),
    ]);

    expect(result.transactionCount).toBe(1);
    expect(result.totalIncome).toBe(0);
  });

  it("rejects unknown categories", () => {
    expect(() =>
      summarize([createTransaction("unknown", "100")]),
    ).toThrow("Category not found");
  });

  it.each(["0", "-100"])(
    "rejects non-positive amount: %s",
    (amount) => {
      expect(() =>
        summarize([createTransaction("utilities", amount)]),
      ).toThrow("Invalid transaction amount");
    },
  );

  it.each(["2026-13", "2026-00", "December", "2026-1"])(
    "rejects invalid month: %s",
    (month) => {
      expect(() =>
        calculateMonthlySummary(
          PROPERTY_ID,
          month,
          [],
          categories,
        ),
      ).toThrow("Month must use YYYY-MM format");
    },
  );

  it("calculates a complete homeownership month", () => {
    const result = summarize([
      createTransaction("principal", "300"),
      createTransaction("interest", "1250"),
      createTransaction("escrow", "917.43"),
      createTransaction("utilities", "300"),
      createTransaction("maintenance", "100"),
      createTransaction("rent", "1700"),
      createTransaction("reimbursement", "100"),
    ]);

    expect(result).toEqual({
      propertyId: PROPERTY_ID,
      month: MONTH,
      totalIncome: 170000,
      totalReimbursements: 10000,
      totalExpenses: 165000,
      totalPrincipal: 30000,
      totalEscrow: 91743,
      totalCashInflow: 180000,
      totalCashOutflow: 286743,
      netCashOutflow: 106743,
      transactionCount: 7,
    });
  });
});
