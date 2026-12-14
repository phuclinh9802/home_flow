import type { Category } from "../../models/category";
import type { FinancialDateRange } from "../../models/financial-period";
import type { Transaction } from "../../models/transaction";

import { describe, expect, it } from "@jest/globals";

import {
    calculateFinancialRangeSummary,
    calculateMonthlySummary,
} from "../financial-summary";

import { resolveFinancialPeriod } from "../../utils/financial-period";

import { fromCents, toCents, ZERO_MONEY } from "../../value-objects/money";

const PROPERTY_ID = "property-1";
const NOW = "2026-12-13T12:00:00.000Z";

function makeCategory(id: string, kind: Category["kind"]): Category {
  return {
    id,
    name: id,
    kind,
    isSystem: true,
    createdAt: NOW,
    updatedAt: NOW,
  };
}

function makeTransaction(
  id: string,
  categoryId: string,
  cents: number,
  date: string,
  propertyId = PROPERTY_ID,
): Transaction {
  return {
    id,
    propertyId,
    categoryId,
    amount: fromCents(cents),
    date,
    description: id,
    notes: null,
    createdAt: NOW,
    updatedAt: NOW,
  };
}

const categories: Category[] = [
  makeCategory("rent", "income"),
  makeCategory("utilities", "reimbursement"),
  makeCategory("interest", "expense"),
  makeCategory("electricity", "expense"),
  makeCategory("principal", "principal"),
  makeCategory("escrow", "escrow"),
];

const decemberTransactions: Transaction[] = [
  makeTransaction("dec-rent", "rent", 170000, "2026-12-01"),
  makeTransaction("dec-reimbursement", "utilities", 10000, "2026-12-02"),
  makeTransaction("dec-interest", "interest", 120000, "2026-12-05"),
  makeTransaction("dec-electricity", "electricity", 12386, "2026-12-09"),
  makeTransaction("dec-principal", "principal", 50000, "2026-12-05"),
  makeTransaction("dec-escrow", "escrow", 76743, "2026-12-05"),
];

const transactions: Transaction[] = [
  makeTransaction("prior-year", "rent", 100000, "2025-12-31"),
  makeTransaction("jan-rent", "rent", 100000, "2026-01-01"),
  makeTransaction("jun-expense", "electricity", 10000, "2026-06-30"),
  makeTransaction("jul-rent", "rent", 150000, "2026-07-01"),
  makeTransaction("sep-expense", "electricity", 20000, "2026-09-30"),
  makeTransaction("oct-rent", "rent", 170000, "2026-10-01"),
  makeTransaction("nov-expense", "interest", 120000, "2026-11-30"),
  ...decemberTransactions,
  makeTransaction("dec-future", "electricity", 5000, "2026-12-31"),
  makeTransaction("next-year", "rent", 170000, "2027-01-01"),
  makeTransaction("other-property", "rent", 999999, "2026-12-01", "property-2"),
];

const decemberRange: FinancialDateRange = {
  startDate: "2026-12-01",
  endDateExclusive: "2027-01-01",
};

const allTimeRange: FinancialDateRange = {
  startDate: null,
  endDateExclusive: null,
};

describe("calculateFinancialRangeSummary", () => {
  it("returns zero totals for an empty range", () => {
    const summary = calculateFinancialRangeSummary(
      PROPERTY_ID,
      decemberRange,
      [],
      categories,
    );

    expect(summary).toEqual({
      propertyId: PROPERTY_ID,
      range: decemberRange,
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
  });

  it("aggregates every financial classification", () => {
    const summary = calculateFinancialRangeSummary(
      PROPERTY_ID,
      decemberRange,
      decemberTransactions,
      categories,
    );

    expect(summary.totalIncome).toBe(170000);
    expect(summary.totalReimbursements).toBe(10000);
    expect(summary.totalExpenses).toBe(132386);
    expect(summary.totalPrincipal).toBe(50000);
    expect(summary.totalEscrow).toBe(76743);
    expect(summary.totalCashInflow).toBe(180000);
    expect(summary.totalCashOutflow).toBe(259129);
    expect(summary.netCashOutflow).toBe(79129);
    expect(summary.transactionCount).toBe(6);
  });

  it("aggregates three calendar months", () => {
    const { range } = resolveFinancialPeriod({
      kind: "three-months",
      month: "2026-12",
    });

    const summary = calculateFinancialRangeSummary(
      PROPERTY_ID,
      range,
      transactions,
      categories,
    );

    expect(summary.totalCashInflow).toBe(350000);
    expect(summary.totalCashOutflow).toBe(384129);
    expect(summary.netCashOutflow).toBe(34129);
    expect(summary.transactionCount).toBe(9);
  });

  it("aggregates six calendar months", () => {
    const { range } = resolveFinancialPeriod({
      kind: "six-months",
      month: "2026-12",
    });

    const summary = calculateFinancialRangeSummary(
      PROPERTY_ID,
      range,
      transactions,
      categories,
    );

    expect(summary.totalCashInflow).toBe(500000);
    expect(summary.totalCashOutflow).toBe(404129);
    expect(summary.netCashOutflow).toBe(-95871);
    expect(summary.transactionCount).toBe(11);
  });

  it("aggregates year-to-date through the reference date", () => {
    const { range } = resolveFinancialPeriod({
      kind: "year-to-date",
      referenceDate: "2026-12-13",
    });

    const summary = calculateFinancialRangeSummary(
      PROPERTY_ID,
      range,
      transactions,
      categories,
    );

    expect(summary.totalCashInflow).toBe(600000);
    expect(summary.totalCashOutflow).toBe(409129);
    expect(summary.netCashOutflow).toBe(-190871);
    expect(summary.transactionCount).toBe(12);
  });

  it("aggregates all recorded financial history", () => {
    const { range } = resolveFinancialPeriod({
      kind: "all-time",
    });

    const summary = calculateFinancialRangeSummary(
      PROPERTY_ID,
      range,
      transactions,
      categories,
    );

    expect(summary.totalCashInflow).toBe(870000);
    expect(summary.totalCashOutflow).toBe(414129);
    expect(summary.netCashOutflow).toBe(-455871);
    expect(summary.transactionCount).toBe(15);
  });

  it("includes the start boundary", () => {
    const summary = calculateFinancialRangeSummary(
      PROPERTY_ID,
      {
        startDate: "2026-12-01",
        endDateExclusive: "2026-12-02",
      },
      transactions,
      categories,
    );

    expect(summary.totalIncome).toBe(170000);
    expect(summary.transactionCount).toBe(1);
  });

  it("excludes the end boundary", () => {
    const summary = calculateFinancialRangeSummary(
      PROPERTY_ID,
      decemberRange,
      transactions,
      categories,
    );

    expect(summary.totalIncome).toBe(170000);
    expect(summary.transactionCount).toBe(7);
  });

  it("supports a lower boundary without an upper boundary", () => {
    const summary = calculateFinancialRangeSummary(
      PROPERTY_ID,
      {
        startDate: "2026-12-01",
        endDateExclusive: null,
      },
      transactions,
      categories,
    );

    expect(summary.totalCashInflow).toBe(350000);
    expect(summary.totalCashOutflow).toBe(264129);
    expect(summary.transactionCount).toBe(8);
  });

  it("supports an upper boundary without a lower boundary", () => {
    const summary = calculateFinancialRangeSummary(
      PROPERTY_ID,
      {
        startDate: null,
        endDateExclusive: "2026-01-01",
      },
      transactions,
      categories,
    );

    expect(summary.totalIncome).toBe(100000);
    expect(summary.transactionCount).toBe(1);
  });

  it("isolates financial totals by property", () => {
    const summary = calculateFinancialRangeSummary(
      "property-2",
      allTimeRange,
      transactions,
      categories,
    );

    expect(summary.totalIncome).toBe(999999);
    expect(summary.transactionCount).toBe(1);
  });

  it("rejects an unknown category inside the range", () => {
    const records = [
      makeTransaction("unknown", "missing-category", 10000, "2026-12-01"),
    ];

    expect(() =>
      calculateFinancialRangeSummary(
        PROPERTY_ID,
        decemberRange,
        records,
        categories,
      ),
    ).toThrow("Category not found: missing-category");
  });

  it("ignores unknown categories outside the range", () => {
    const records = [
      makeTransaction("unknown", "missing-category", 10000, "2026-11-30"),
    ];

    const summary = calculateFinancialRangeSummary(
      PROPERTY_ID,
      decemberRange,
      records,
      categories,
    );

    expect(summary.transactionCount).toBe(0);
  });

  it.each([0, -100])("rejects non-positive amounts: %i", (amount) => {
    const records = [
      makeTransaction("invalid-amount", "rent", amount, "2026-12-01"),
    ];

    expect(() =>
      calculateFinancialRangeSummary(
        PROPERTY_ID,
        decemberRange,
        records,
        categories,
      ),
    ).toThrow("Invalid transaction amount: invalid-amount");
  });

  it.each<FinancialDateRange>([
    {
      startDate: "2026-02-30",
      endDateExclusive: null,
    },
    {
      startDate: null,
      endDateExclusive: "2026-13-01",
    },
    {
      startDate: "2027-01-01",
      endDateExclusive: "2026-12-01",
    },
    {
      startDate: "2026-12-01",
      endDateExclusive: "2026-12-01",
    },
  ])("rejects invalid financial ranges: %j", (range) => {
    expect(() =>
      calculateFinancialRangeSummary(PROPERTY_ID, range, [], categories),
    ).toThrow();
  });

  it("excludes malformed transaction dates", () => {
    const records = [
      makeTransaction("invalid-date", "rent", 10000, "2026-12-32"),
    ];

    const summary = calculateFinancialRangeSummary(
      PROPERTY_ID,
      allTimeRange,
      records,
      categories,
    );

    expect(summary.transactionCount).toBe(0);
  });

  it("preserves exact cent-based arithmetic", () => {
    const records = [
      makeTransaction("one", "rent", 10, "2026-12-01"),
      makeTransaction("two", "rent", 20, "2026-12-01"),
      makeTransaction("three", "electricity", 7, "2026-12-01"),
    ];

    const summary = calculateFinancialRangeSummary(
      PROPERTY_ID,
      decemberRange,
      records,
      categories,
    );

    expect(toCents(summary.totalCashInflow)).toBe(30);
    expect(toCents(summary.totalCashOutflow)).toBe(7);
    expect(toCents(summary.netCashOutflow)).toBe(-23);
  });

  it("rejects monetary overflow", () => {
    const records = [
      makeTransaction("maximum", "rent", Number.MAX_SAFE_INTEGER, "2026-12-01"),
      makeTransaction("overflow", "rent", 1, "2026-12-02"),
    ];

    expect(() =>
      calculateFinancialRangeSummary(
        PROPERTY_ID,
        decemberRange,
        records,
        categories,
      ),
    ).toThrow("Money must be a safe integer in cents.");
  });

  it("does not mutate input records or date ranges", () => {
    const records = Object.freeze(
      decemberTransactions.map((transaction) =>
        Object.freeze({ ...transaction }),
      ),
    );

    const range = Object.freeze({
      ...decemberRange,
    });

    const original = JSON.stringify(records);

    const summary = calculateFinancialRangeSummary(
      PROPERTY_ID,
      range,
      records,
      categories,
    );

    expect(JSON.stringify(records)).toBe(original);
    expect(summary.range).toEqual(range);
    expect(summary.range).not.toBe(range);
  });

  it("preserves the monthly financial summary contract", () => {
    const monthly = calculateMonthlySummary(
      PROPERTY_ID,
      "2026-12",
      transactions,
      categories,
    );

    const ranged = calculateFinancialRangeSummary(
      PROPERTY_ID,
      decemberRange,
      transactions,
      categories,
    );

    expect(monthly).toEqual({
      propertyId: ranged.propertyId,
      month: "2026-12",
      totalIncome: ranged.totalIncome,
      totalReimbursements: ranged.totalReimbursements,
      totalExpenses: ranged.totalExpenses,
      totalPrincipal: ranged.totalPrincipal,
      totalEscrow: ranged.totalEscrow,
      totalCashInflow: ranged.totalCashInflow,
      totalCashOutflow: ranged.totalCashOutflow,
      netCashOutflow: ranged.netCashOutflow,
      transactionCount: ranged.transactionCount,
    });

    expect(monthly).not.toHaveProperty("range");
  });
});
