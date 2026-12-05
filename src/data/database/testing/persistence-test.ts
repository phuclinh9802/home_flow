
import {
    deleteDatabaseAsync,
    openDatabaseAsync,
} from "expo-sqlite";

import type { Property } from "@/domain/models/property";
import type { Transaction } from "@/domain/models/transaction";
import { calculateMonthlySummary } from "@/domain/services/financial-summary";
import { fromCents, toCents } from "@/domain/value-objects/money";

import { CategoryRepository } from "../../repositories/category.repository";
import { PropertyRepository } from "../../repositories/property.repository";
import { TransactionRepository } from "../../repositories/transaction.repository";
import { migrateDatabase } from "../migrate";

const TEST_DATABASE_NAME = "homeflow-persistence-test.db";

const PROPERTY_ID = "persistence-test-property";
const TRANSACTION_ID = "persistence-test-transaction";

const TIMESTAMP = "2026-12-05T15:00:00.000Z";

export async function runPersistenceTest(): Promise<void> {
  const db = await openDatabaseAsync(
    TEST_DATABASE_NAME,
    { useNewConnection: true },
  );

  try {
    await migrateDatabase(db);

    const properties = new PropertyRepository(db);
    const transactions = new TransactionRepository(db);

    const existing = await properties.findById(PROPERTY_ID);

    if (existing === null) {
      const property: Property = {
        id: PROPERTY_ID,
        name: "Persistence Test Home",
        address: "Test Address",
        purchasePrice: fromCents(34000000),
        purchaseDate: "2025-12-22",
        createdAt: TIMESTAMP,
        updatedAt: TIMESTAMP,
      };

      const transaction: Transaction = {
        id: TRANSACTION_ID,
        propertyId: PROPERTY_ID,
        categoryId: "electricity",
        amount: fromCents(12386),
        date: "2026-12-05",
        description: "Persistence test electricity bill",
        notes: "Must survive application restart",
        createdAt: TIMESTAMP,
        updatedAt: TIMESTAMP,
      };

      await db.execAsync("BEGIN IMMEDIATE;");

      try {
        await properties.create(property);
        await transactions.create(transaction);

        await db.execAsync("COMMIT;");
      } catch (error) {
        await db.execAsync("ROLLBACK;");
        throw error;
      }

      console.log(
        "[HomeFlow] Persistence phase: WRITE",
      );
    } else {
      console.log(
        "[HomeFlow] Persistence phase: READ EXISTING",
      );
    }
  } finally {
    await db.closeAsync();
  }

  console.log("[PASS] PT-001 File-backed database closed");

  const reopened = await openDatabaseAsync(
    TEST_DATABASE_NAME,
    { useNewConnection: true },
  );

  let passed = 1;

  function assert(
    condition: boolean,
    message: string,
  ): void {
    if (!condition) {
      throw new Error(`[FAIL] ${message}`);
    }

    passed++;
    console.log(`[PASS] ${message}`);
  }

  try {
    await migrateDatabase(reopened);

    const properties = new PropertyRepository(reopened);
    const categories = new CategoryRepository(reopened);
    const transactions = new TransactionRepository(reopened);

    const property = await properties.findById(PROPERTY_ID);

    assert(
      property !== null,
      "PT-002 Property survives database reopening",
    );

    assert(
      property?.purchasePrice !== null &&
        property?.purchasePrice !== undefined &&
        toCents(property.purchasePrice) === 34000000,
      "PT-003 Property purchase price remains exact",
    );

    const transaction = await transactions.findById(
      TRANSACTION_ID,
    );

    assert(
      transaction !== null,
      "PT-004 Transaction survives database reopening",
    );

    assert(
      transaction !== null &&
        toCents(transaction.amount) === 12386,
      "PT-005 Transaction amount remains exact",
    );

    assert(
      transaction?.notes ===
        "Must survive application restart",
      "PT-006 Transaction metadata preserved",
    );

    const allCategories = await categories.findAll();

    assert(
      allCategories.length === 18,
      "PT-007 Categories remain seeded without duplication",
    );

    const monthlyTransactions =
      await transactions.findByMonth(
        PROPERTY_ID,
        "2026-12",
      );

    assert(
      monthlyTransactions.length === 1,
      "PT-008 Monthly records remain intact",
    );

    const summary = calculateMonthlySummary(
      PROPERTY_ID,
      "2026-12",
      monthlyTransactions,
      allCategories,
    );

    assert(
      toCents(summary.totalExpenses) === 12386,
      "PT-009 Financial summary remains accurate",
    );

    const version = await reopened.getFirstAsync<{
      user_version: number;
    }>("PRAGMA user_version;");

    assert(
      version?.user_version === 2,
      "PT-010 Database schema version preserved",
    );

    const integrity = await reopened.getFirstAsync<{
      integrity_check: string;
    }>("PRAGMA integrity_check;");

    assert(
      integrity?.integrity_check === "ok",
      "PT-011 SQLite integrity check passed",
    );

    const violations = await reopened.getAllAsync(
      "PRAGMA foreign_key_check;",
    );

    assert(
      violations.length === 0,
      "PT-012 No foreign key violations",
    );

    console.log(
      `[HomeFlow] Persistence tests: ${passed}/12 passed`,
    );
  } finally {
    await reopened.closeAsync();
  }
}

export async function cleanupPersistenceTest(): Promise<void> {
  await deleteDatabaseAsync(TEST_DATABASE_NAME);

  console.log(
    "[HomeFlow] Persistence test database removed",
  );
}
