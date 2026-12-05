
import { openDatabaseAsync } from "expo-sqlite";

import { migrateDatabase } from "../migrate";

async function expectRejected(
  name: string,
  operation: () => Promise<unknown>,
  expectedError: RegExp,
): Promise<void> {
  try {
    await operation();
  } catch (error) {
    if (!expectedError.test(String(error))) {
      throw error;
    }

    console.log(`[PASS] ${name}`);
    return;
  }

  throw new Error(`[FAIL] ${name}: operation was accepted`);
}

export async function runDatabaseSmokeTest(): Promise<void> {
  const db = await openDatabaseAsync(":memory:", {
    useNewConnection: true,
  });

  const timestamp = new Date().toISOString();

  try {
    await migrateDatabase(db);

    await db.execAsync("BEGIN IMMEDIATE;");

    try {
      await db.runAsync(
        `INSERT INTO properties (
          id, name, address, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?);`,
        [
          "test-property",
          "Test Property",
          "Test Address",
          timestamp,
          timestamp,
        ],
      );

      console.log("[PASS] DB-001 Valid property");

      async function insertTransaction(
        id: string,
        propertyId: string,
        categoryId: string,
        amount: number,
      ) {
        return db.runAsync(
          `INSERT INTO transactions (
            id,
            property_id,
            category_id,
            amount_cents,
            date,
            description,
            created_at,
            updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
          [
            id,
            propertyId,
            categoryId,
            amount,
            "2026-12-04",
            "Database smoke test",
            timestamp,
            timestamp,
          ],
        );
      }

      await insertTransaction(
        "test-expense",
        "test-property",
        "electricity",
        12386,
      );

      console.log("[PASS] DB-002 Valid expense");

      const expense = await db.getFirstAsync<{
        amount_cents: number;
      }>(
        "SELECT amount_cents FROM transactions WHERE id = ?;",
        ["test-expense"],
      );

      if (expense?.amount_cents !== 12386) {
        throw new Error("[FAIL] DB-003 Incorrect amount");
      }

      console.log("[PASS] DB-003 Exact integer cents");

      await expectRejected(
        "DB-004 Invalid property reference",
        () =>
          insertTransaction(
            "invalid-property",
            "missing-property",
            "electricity",
            100,
          ),
        /FOREIGN KEY constraint failed/i,
      );

      await expectRejected(
        "DB-005 Invalid category reference",
        () =>
          insertTransaction(
            "invalid-category",
            "test-property",
            "missing-category",
            100,
          ),
        /FOREIGN KEY constraint failed/i,
      );

      for (const [name, amount] of [
        ["DB-006 Negative amount", -100],
        ["DB-007 Zero amount", 0],
        ["DB-008 Fractional cents", 12.5],
      ] as const) {
        await expectRejected(
          name,
          () =>
            insertTransaction(
              name,
              "test-property",
              "electricity",
              amount,
            ),
          /CHECK constraint failed/i,
        );
      }

      await expectRejected(
        "DB-009 Duplicate category",
        () =>
          db.runAsync(
            `INSERT INTO categories (
              id, name, kind, is_system,
              created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?);`,
            [
              "duplicate-electricity",
              "Electricity",
              "expense",
              0,
              timestamp,
              timestamp,
            ],
          ),
        /UNIQUE constraint failed/i,
      );

      await expectRejected(
        "DB-010 Delete referenced property",
        () =>
          db.runAsync(
            "DELETE FROM properties WHERE id = ?;",
            ["test-property"],
          ),
        /FOREIGN KEY constraint failed/i,
      );
    } finally {
      await db.execAsync("ROLLBACK;");
    }

    const remaining = await db.getFirstAsync<{
      count: number;
    }>(
      `SELECT
        (SELECT COUNT(*) FROM properties) +
        (SELECT COUNT(*) FROM transactions)
        AS count;`,
    );

    if (remaining?.count !== 0) {
      throw new Error("[FAIL] DB-011 Rollback failed");
    }

    console.log("[PASS] DB-011 Rollback successful");
    console.log("[HomeFlow] Database smoke tests: 11/11 passed");
  } finally {
    await db.closeAsync();
  }
}
