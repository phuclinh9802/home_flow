import { openDatabaseAsync } from "expo-sqlite";

import type { Property } from "@/domain/models/property";
import type { Transaction } from "@/domain/models/transaction";
import { calculateMonthlySummary } from "@/domain/services/financial-summary";
import { fromCents, toCents } from "@/domain/value-objects/money";

import { CategoryRepository } from "../../repositories/category.repository";
import { PropertyRepository } from "../../repositories/property.repository";
import { TransactionRepository } from "../../repositories/transaction.repository";
import { migrateDatabase } from "../migrate";

export async function runTransactionRepositoryTest(): Promise<void> {
  const db = await openDatabaseAsync(":memory:", {
    useNewConnection: true,
  });

  let passed = 0;

  function assert(condition: boolean, message: string): void {
    if (!condition) {
      throw new Error(`[FAIL] ${message}`);
    }

    passed++;
    console.log(`[PASS] ${message}`);
  }

  async function expectRejected(
    operation: () => Promise<unknown>,
    pattern: RegExp,
    message: string,
  ): Promise<void> {
    let rejected = false;

    try {
      await operation();
    } catch (error) {
      rejected = pattern.test(String(error));
    }

    assert(rejected, message);
  }

  try {
    await migrateDatabase(db);

    const properties = new PropertyRepository(db);
    const categories = new CategoryRepository(db);
    const transactions = new TransactionRepository(db);

    const now = "2026-12-05T15:00:00.000Z";

    const property: Property = {
      id: "property-a",
      name: "Test Home A",
      address: "Test Address A",
      purchasePrice: null,
      purchaseDate: null,
      createdAt: now,
      updatedAt: now,
    };

    await properties.create(property);

    await properties.create({
      ...property,
      id: "property-b",
      name: "Test Home B",
      address: "Test Address B",
    });

    function makeTransaction(
      overrides: Partial<Transaction> = {},
    ): Transaction {
      return {
        id: "transaction-1",
        propertyId: "property-a",
        categoryId: "electricity",
        amount: fromCents(12386),
        date: "2026-12-05",
        description: "Electricity bill",
        notes: null,
        createdAt: now,
        updatedAt: now,
        ...overrides,
      };
    }

    // CREATE AND READ

    assert(
      (await transactions.findByPropertyId("property-a")).length === 0,
      "TR-001 Initially empty transaction history",
    );

    const original = makeTransaction();

    await transactions.create(original);

    const saved = await transactions.findById(original.id);

    assert(
      saved !== null && saved.id === original.id,
      "TR-002 Create and retrieve transaction",
    );

    assert(
      saved !== null && toCents(saved.amount) === 12386,
      "TR-003 Preserve exact monetary amount",
    );

    assert(
      saved !== null && saved.notes === null,
      "TR-004 Preserve nullable notes",
    );

    assert(
      (await transactions.findById("missing")) === null,
      "TR-005 Missing transaction returns null",
    );

    // UPDATE

    await transactions.update({
      ...original,
      amount: fromCents(15000),
      description: "Updated electricity bill",
      notes: "Corrected amount",
      createdAt: "2026-12-06T15:00:00.000Z",
      updatedAt: "2026-12-06T15:00:00.000Z",
    });

    const updated = await transactions.findById(original.id);

    assert(
      updated !== null &&
        toCents(updated.amount) === 15000 &&
        updated.description === "Updated electricity bill" &&
        updated.notes === "Corrected amount",
      "TR-006 Update financial transaction",
    );

    assert(
      updated !== null && updated.createdAt === now,
      "TR-007 Preserve original creation timestamp",
    );

    assert(
      updated?.updatedAt === "2026-12-06T15:00:00.000Z",
      "TR-008 Update modification timestamp",
    );

    await expectRejected(
      () => transactions.update(makeTransaction({ id: "missing" })),
      /Transaction not found/i,
      "TR-009 Reject update of missing transaction",
    );

    // DATABASE CONSTRAINTS

    await expectRejected(
      () => transactions.create(original),
      /UNIQUE constraint failed/i,
      "TR-010 Reject duplicate transaction ID",
    );

    await expectRejected(
      () =>
        transactions.create(
          makeTransaction({
            id: "invalid-property",
            propertyId: "missing-property",
          }),
        ),
      /FOREIGN KEY constraint failed/i,
      "TR-011 Reject invalid property reference",
    );

    await expectRejected(
      () =>
        transactions.create(
          makeTransaction({
            id: "invalid-category",
            categoryId: "missing-category",
          }),
        ),
      /FOREIGN KEY constraint failed/i,
      "TR-012 Reject invalid category reference",
    );

    await expectRejected(
      () =>
        transactions.create(
          makeTransaction({
            id: "zero-amount",
            amount: fromCents(0),
          }),
        ),
      /CHECK constraint failed/i,
      "TR-013 Reject zero amount",
    );

    await expectRejected(
      () =>
        transactions.create(
          makeTransaction({
            id: "negative-amount",
            amount: fromCents(-100),
          }),
        ),
      /CHECK constraint failed/i,
      "TR-014 Reject negative amount",
    );

    // MONTH AND PROPERTY FILTERING

    await transactions.create(
      makeTransaction({
        id: "november",
        date: "2026-11-30",
        amount: fromCents(10000),
      }),
    );

    await transactions.create(
      makeTransaction({
        id: "december-first",
        date: "2026-12-01",
        amount: fromCents(20000),
      }),
    );

    await transactions.create(
      makeTransaction({
        id: "december-last",
        date: "2026-12-31",
        amount: fromCents(30000),
      }),
    );

    await transactions.create(
      makeTransaction({
        id: "january",
        date: "2027-01-01",
        amount: fromCents(40000),
      }),
    );

    await transactions.create(
      makeTransaction({
        id: "other-property",
        propertyId: "property-b",
        date: "2026-12-15",
        amount: fromCents(50000),
      }),
    );

    const december = await transactions.findByMonth("property-a", "2026-12");

    assert(
      december.length === 3,
      "TR-015 Retrieve correct monthly transaction count",
    );

    assert(
      december.some((t) => t.id === "december-first") &&
        december.some((t) => t.id === "december-last"),
      "TR-016 Include first and last day of month",
    );

    assert(
      december.every((t) => t.date.startsWith("2026-12")),
      "TR-017 Exclude adjacent months",
    );

    assert(
      december.every((t) => t.propertyId === "property-a"),
      "TR-018 Exclude other properties",
    );

    assert(
      december.map((t) => t.id).join(",") ===
        "december-last,transaction-1,december-first",
      "TR-019 Sort transactions newest first",
    );

    assert(
      (await transactions.findByPropertyId("property-a")).length === 5,
      "TR-020 Retrieve full property history",
    );

    assert(
      (await transactions.findByMonth("property-a", "2027-02")).length === 0,
      "TR-021 Empty month returns empty array",
    );

    await expectRejected(
      () => transactions.findByMonth("property-a", "2026-13"),
      /Month must use YYYY-MM format/i,
      "TR-022 Reject invalid month",
    );

    // DETERMINISTIC ORDERING

    await transactions.create(
      makeTransaction({
        id: "same-date-a",
        date: "2026-12-31",
      }),
    );

    await transactions.create(
      makeTransaction({
        id: "same-date-b",
        date: "2026-12-31",
      }),
    );

    const ordered = await transactions.findByMonth("property-a", "2026-12");

    assert(
      ordered[0]?.id === "same-date-b" && ordered[1]?.id === "same-date-a",
      "TR-023 Deterministic ordering for identical dates",
    );

    await transactions.delete("same-date-a");
    await transactions.delete("same-date-b");

    // FINANCIAL DATE-RANGE RETRIEVAL

    const multiMonthRange = {
      startDate: "2026-11-01",
      endDateExclusive: "2027-01-01",
    };

    const multiMonth = await transactions.findByDateRange(
      "property-a",
      multiMonthRange,
    );

    assert(
      multiMonth.length === 4,
      "TR-030 Retrieve transactions across multiple months",
    );

    const boundaryRecords = await transactions.findByDateRange("property-a", {
      startDate: "2026-11-30",
      endDateExclusive: "2027-01-01",
    });

    assert(
      boundaryRecords.some((t) => t.id === "november"),
      "TR-031 Include the start boundary",
    );

    assert(
      !boundaryRecords.some((t) => t.id === "january"),
      "TR-032 Exclude the end boundary",
    );

    const lowerBound = await transactions.findByDateRange("property-a", {
      startDate: "2026-12-01",
      endDateExclusive: null,
    });

    assert(
      lowerBound.map((t) => t.id).join(",") ===
        "january,december-last,transaction-1,december-first",
      "TR-033 Retrieve with only a lower boundary",
    );

    const upperBound = await transactions.findByDateRange("property-a", {
      startDate: null,
      endDateExclusive: "2026-12-01",
    });

    assert(
      upperBound.length === 1 && upperBound[0]?.id === "november",
      "TR-034 Retrieve with only an upper boundary",
    );

    const allTime = await transactions.findByDateRange("property-a", {
      startDate: null,
      endDateExclusive: null,
    });

    assert(allTime.length === 5, "TR-035 Retrieve all-time financial history");

    assert(
      allTime.every((t) => t.propertyId === "property-a") &&
        multiMonth.every((t) => t.propertyId === "property-a"),
      "TR-036 Preserve property isolation",
    );

    await transactions.create(
      makeTransaction({
        id: "range-order-a",
        date: "2026-12-31",
      }),
    );

    await transactions.create(
      makeTransaction({
        id: "range-order-b",
        date: "2026-12-31",
      }),
    );

    await transactions.create(
      makeTransaction({
        id: "range-order-c",
        date: "2026-12-31",
        createdAt: "2026-12-06T15:00:00.000Z",
      }),
    );

    const rangeOrdered = await transactions.findByDateRange(
      "property-a",
      multiMonthRange,
    );

    assert(
      rangeOrdered[0]?.id === "range-order-c" &&
        rangeOrdered[1]?.id === "range-order-b" &&
        rangeOrdered[2]?.id === "range-order-a",
      "TR-037 Preserve deterministic ordering",
    );

    await transactions.delete("range-order-a");
    await transactions.delete("range-order-b");
    await transactions.delete("range-order-c");

    const emptyRange = await transactions.findByDateRange("property-a", {
      startDate: "2027-02-01",
      endDateExclusive: "2027-03-01",
    });

    assert(emptyRange.length === 0, "TR-038 Return empty results correctly");

    await expectRejected(
      () =>
        transactions.findByDateRange("property-a", {
          startDate: "2026-02-30",
          endDateExclusive: null,
        }),
      /Invalid financial range start date/i,
      "TR-039 Reject invalid start dates",
    );

    await expectRejected(
      () =>
        transactions.findByDateRange("property-a", {
          startDate: null,
          endDateExclusive: "2026-13-01",
        }),
      /Invalid financial range end date/i,
      "TR-040 Reject invalid end dates",
    );

    await expectRejected(
      () =>
        transactions.findByDateRange("property-a", {
          startDate: "2027-01-01",
          endDateExclusive: "2026-12-01",
        }),
      /Financial range start must precede its end/i,
      "TR-041 Reject reversed date ranges",
    );

    const decemberByRange = await transactions.findByDateRange("property-a", {
      startDate: "2026-12-01",
      endDateExclusive: "2027-01-01",
    });

    const decemberByMonth = await transactions.findByMonth(
      "property-a",
      "2026-12",
    );

    assert(
      JSON.stringify(decemberByRange) === JSON.stringify(decemberByMonth),
      "TR-042 Preserve monthly query compatibility",
    );

    const fullHistory = await transactions.findByPropertyId("property-a");

    assert(
      JSON.stringify(allTime) === JSON.stringify(fullHistory),
      "TR-043 Preserve full-history query compatibility",
    );

    // FINANCIAL ENGINE INTEGRATION

    await transactions.create(
      makeTransaction({
        id: "rent",
        categoryId: "rental-income",
        amount: fromCents(170000),
        date: "2026-12-01",
        description: "December rental income",
      }),
    );

    const monthlyTransactions = await transactions.findByMonth(
      "property-a",
      "2026-12",
    );

    const allCategories = await categories.findAll();

    const summary = calculateMonthlySummary(
      "property-a",
      "2026-12",
      monthlyTransactions,
      allCategories,
    );

    assert(
      toCents(summary.totalExpenses) === 65000,
      "TR-024 Calculate expenses from persisted records",
    );

    assert(
      toCents(summary.totalIncome) === 170000,
      "TR-025 Calculate rental income from persisted records",
    );

    assert(
      toCents(summary.netCashOutflow) === -105000,
      "TR-026 Calculate correct net cash outflow",
    );

    assert(
      summary.transactionCount === 4,
      "TR-027 Calculate correct summary transaction count",
    );

    // DELETE

    await transactions.delete(original.id);

    assert(
      (await transactions.findById(original.id)) === null,
      "TR-028 Delete existing transaction",
    );

    await expectRejected(
      () => transactions.delete(original.id),
      /Transaction not found/i,
      "TR-029 Reject deletion of missing transaction",
    );

    // QUERY PLAN

    const queryPlan = await db.getAllAsync<{
      detail: string;
    }>(
      `EXPLAIN QUERY PLAN
       SELECT *
       FROM transactions
       WHERE property_id = ?
         AND date >= ?
         AND date < ?;`,
      ["property-a", "2026-12-01", "2027-01-01"],
    );

    console.log("[HomeFlow] Monthly query plan:", queryPlan);

    console.log(`[HomeFlow] Transaction repository tests: ${passed}/43 passed`);
  } finally {
    await db.closeAsync();
  }
}
