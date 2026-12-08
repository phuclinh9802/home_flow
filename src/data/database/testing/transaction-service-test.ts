
import { openDatabaseAsync } from "expo-sqlite";

import { calculateMonthlySummary } from "@/domain/services/financial-summary";
import { toCents } from "@/domain/value-objects/money";
import { createServices } from "@/infrastructure/composition/create-services";

import { DATABASE_VERSION, migrateDatabase } from "../migrate";

export async function runTransactionServiceTest(): Promise<void> {
  const db = await openDatabaseAsync(":memory:", {
    useNewConnection: true,
  });

  let passed = 0;

  function check(
    condition: boolean,
    description: string,
  ): void {
    if (!condition) {
      throw new Error(
        `[TransactionServiceTest] FAIL: ${description}`,
      );
    }

    passed += 1;

    console.log(
      `[TransactionServiceTest] PASS ${passed}: ${description}`,
    );
  }

  async function rejects(
    operation: () => Promise<unknown>,
    expectedMessage: string,
  ): Promise<boolean> {
    try {
      await operation();
      return false;
    } catch (error) {
      return (
        error instanceof Error &&
        error.message.includes(expectedMessage)
      );
    }
  }

  try {
    console.log(
      "[TransactionServiceTest] Starting native integration",
    );

    await migrateDatabase(db);

    const { propertyService, transactionService } =
      createServices(db);

    // 1. Database migrations and category seeding

    const version = await db.getFirstAsync<{
      user_version: number;
    }>("PRAGMA user_version;");

    const categories =
      await transactionService.getCategories();

    check(
      version?.user_version === DATABASE_VERSION &&
        categories.length === 18,
      "Database migrations and category seeding",
    );

    // 2. Create properties using the real service

    const property = await propertyService.createProperty({
      name: "Integration Test Property",
      address: "Test Address",
      purchasePrice: "340000.00",
      purchaseDate: "2025-12-22",
    });

    const secondProperty =
      await propertyService.createProperty({
        name: "Second Test Property",
        address: "Second Test Address",
      });

    check(
      property.id !== secondProperty.id &&
        (await propertyService.getProperties()).length === 2,
      "Property creation through PropertyService",
    );

    // 3. Create an expense

    const input = {
      categoryId: "electricity",
      amount: "123.86",
      date: "2026-12-07",
      description: "December electricity bill",
      notes: "Native integration test",
    };

    const expense =
      await transactionService.createTransaction(
        property.id,
        input,
      );

    check(
      expense.propertyId === property.id &&
        expense.categoryId === "electricity" &&
        toCents(expense.amount) === 12386,
      "Transaction creation through TransactionService",
    );

    // 4. Verify runtime dependencies

    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    check(
      uuidPattern.test(expense.id) &&
        Number.isFinite(Date.parse(expense.createdAt)) &&
        expense.createdAt === expense.updatedAt,
      "Generated UUID and audit timestamps",
    );

    // 5. Inspect actual SQLite storage

    const stored = await db.getFirstAsync<{
      amount_cents: number;
      storage_type: string;
    }>(
      `SELECT amount_cents,
              typeof(amount_cents) AS storage_type
       FROM transactions
       WHERE id = ?`,
      expense.id,
    );

    check(
      stored?.amount_cents === 12386 &&
        stored.storage_type === "integer",
      "Exact integer-cent storage",
    );

    // 6. Retrieve the persisted transaction

    const retrieved =
      await transactionService.getTransaction(
        property.id,
        expense.id,
      );

    check(
      retrieved?.id === expense.id &&
        retrieved.amount === expense.amount &&
        retrieved.notes === expense.notes &&
        retrieved.createdAt === expense.createdAt,
      "Transaction retrieval from SQLite",
    );

    // 7. Create all remaining financial classifications

    const financialInputs = [
      {
        categoryId: "rental-income",
        amount: "850.00",
        description: "Room rental",
      },
      {
        categoryId: "utility-reimbursement",
        amount: "50.00",
        description: "Utility reimbursement",
      },
      {
        categoryId: "mortgage-principal",
        amount: "400.00",
        description: "Mortgage principal",
      },
      {
        categoryId: "mortgage-escrow",
        amount: "600.00",
        description: "Mortgage escrow",
      },
    ];

    for (const financialInput of financialInputs) {
      await transactionService.createTransaction(
        property.id,
        {
          ...financialInput,
          date: "2026-12-07",
        },
      );
    }

    const decemberTransactions =
      await transactionService.getTransactionsByMonth(
        property.id,
        "2026-12",
      );

    const categoryIds = new Set(
      decemberTransactions.map(
        (transaction) => transaction.categoryId,
      ),
    );

    check(
      decemberTransactions.length === 5 &&
        categoryIds.size === 5 &&
        financialInputs.every((item) =>
          categoryIds.has(item.categoryId),
        ),
      "All five financial classifications",
    );

    // 8. Verify monthly filtering

    await transactionService.createTransaction(
      property.id,
      {
        ...input,
        date: "2026-11-30",
      },
    );

    await transactionService.createTransaction(
      property.id,
      {
        ...input,
        date: "2027-01-01",
      },
    );

    const filtered =
      await transactionService.getTransactionsByMonth(
        property.id,
        "2026-12",
      );

    check(
      filtered.length === 5 &&
        filtered.every((transaction) =>
          transaction.date.startsWith("2026-12"),
        ),
      "Monthly filtering across year boundaries",
    );

    // 9. Verify property isolation

    const foreignTransaction =
      await transactionService.createTransaction(
        secondProperty.id,
        input,
      );

    const foreignRead =
      await transactionService.getTransaction(
        property.id,
        foreignTransaction.id,
      );

    const foreignUpdateRejected = await rejects(
      () =>
        transactionService.updateTransaction(
          property.id,
          foreignTransaction.id,
          input,
        ),
      "Transaction not found",
    );

    const foreignDeleteRejected = await rejects(
      () =>
        transactionService.deleteTransaction(
          property.id,
          foreignTransaction.id,
        ),
      "Transaction not found",
    );

    const foreignAfter =
      await transactionService.getTransaction(
        secondProperty.id,
        foreignTransaction.id,
      );

    check(
      foreignRead === null &&
        foreignUpdateRejected &&
        foreignDeleteRejected &&
        foreignAfter?.id === foreignTransaction.id &&
        foreignAfter.amount === foreignTransaction.amount,
      "Property-scoped read, update and deletion",
    );

    // 10. Reject invalid amounts

    const countBefore =
      (await transactionService.getTransactions(property.id))
        .length;

    const invalidAmountRejected = await rejects(
      () =>
        transactionService.createTransaction(
          property.id,
          {
            ...input,
            amount: "-100.00",
          },
        ),
      "Transaction amount must be greater than zero",
    );

    check(
      invalidAmountRejected &&
        (await transactionService.getTransactions(property.id))
          .length === countBefore,
      "Invalid amount rejection without persistence",
    );

    // 11. Reject invalid categories

    const invalidCategoryRejected = await rejects(
      () =>
        transactionService.createTransaction(
          property.id,
          {
            ...input,
            categoryId: "missing-category",
          },
        ),
      "Category not found",
    );

    check(
      invalidCategoryRejected &&
        (await transactionService.getTransactions(property.id))
          .length === countBefore,
      "Invalid category rejection without persistence",
    );

    // 12. Update an existing expense

    const updated =
      await transactionService.updateTransaction(
        property.id,
        expense.id,
        {
          ...input,
          amount: "150.00",
          description: "Corrected electricity bill",
          notes: null,
        },
      );

    const persistedUpdate =
      await transactionService.getTransaction(
        property.id,
        expense.id,
      );

    check(
      toCents(updated.amount) === 15000 &&
        persistedUpdate?.amount === updated.amount &&
        persistedUpdate.description ===
          "Corrected electricity bill" &&
        persistedUpdate.notes === null &&
        (await transactionService.getTransactions(property.id))
          .length === countBefore,
      "Transaction update and persistence",
    );

    // 13. Preserve transaction identity

    check(
      updated.id === expense.id &&
        updated.propertyId === expense.propertyId &&
        updated.createdAt === expense.createdAt &&
        Date.parse(updated.updatedAt) >=
          Date.parse(expense.updatedAt),
      "Identity and creation timestamp preservation",
    );

    // Calculate financial summary before deletion

    const beforeDeletion = calculateMonthlySummary(
      property.id,
      "2026-12",
      await transactionService.getTransactionsByMonth(
        property.id,
        "2026-12",
      ),
      categories,
    );

    // 14. Delete the expense

    await transactionService.deleteTransaction(
      property.id,
      expense.id,
    );

    check(
      (await transactionService.getTransaction(
        property.id,
        expense.id,
      )) === null &&
        (await transactionService.getTransactions(property.id))
          .length === countBefore - 1,
      "Transaction deletion",
    );

    // 15. Verify financial calculation consistency

    const afterDeletion = calculateMonthlySummary(
      property.id,
      "2026-12",
      await transactionService.getTransactionsByMonth(
        property.id,
        "2026-12",
      ),
      categories,
    );

    check(
      toCents(beforeDeletion.totalExpenses) === 15000 &&
        toCents(beforeDeletion.totalIncome) === 85000 &&
        toCents(beforeDeletion.totalReimbursements) === 5000 &&
        toCents(beforeDeletion.totalPrincipal) === 40000 &&
        toCents(beforeDeletion.totalEscrow) === 60000 &&
        toCents(beforeDeletion.netCashOutflow) === 25000 &&
        toCents(afterDeletion.totalExpenses) === 0 &&
        toCents(afterDeletion.netCashOutflow) === 10000 &&
        afterDeletion.transactionCount === 4,
      "Financial summary after update and deletion",
    );

    // 16. Verify database integrity

    const integrity = await db.getFirstAsync<{
      integrity_check: string;
    }>("PRAGMA integrity_check;");

    const foreignKeys = await db.getFirstAsync<{
      foreign_keys: number;
    }>("PRAGMA foreign_keys;");

    const violations = await db.getAllAsync(
      "PRAGMA foreign_key_check;",
    );

    check(
      integrity?.integrity_check === "ok" &&
        foreignKeys?.foreign_keys === 1 &&
        violations.length === 0,
      "Database integrity and foreign-key checks",
    );

    console.log(
      `[TransactionServiceTest] SUCCESS: ${passed}/16 checks passed`,
    );
  } catch (error) {
    console.error(
      `[TransactionServiceTest] FAILED after ${passed}/16 checks`,
      error,
    );

    throw error;
  } finally {
    await db.closeAsync();
  }
}
