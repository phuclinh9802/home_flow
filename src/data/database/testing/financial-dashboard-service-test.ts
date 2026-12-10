
import { openDatabaseAsync } from "expo-sqlite";

import { toCents } from "@/domain/value-objects/money";
import { createServices } from "@/infrastructure/composition/create-services";

import { DATABASE_VERSION, migrateDatabase } from "../migrate";

const TOTAL_CHECKS = 18;

export async function runFinancialDashboardServiceTest(): Promise<void> {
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
        `[FinancialDashboardTest] FAIL: ${description}`,
      );
    }

    passed += 1;

    console.log(
      `[FinancialDashboardTest] PASS ${passed}: ${description}`,
    );
  }

  try {
    console.log(
      "[FinancialDashboardTest] Starting native integration",
    );

    await migrateDatabase(db);

    const {
      propertyService,
      transactionService,
      financialDashboardService,
    } = createServices(db);

    const version = await db.getFirstAsync<{
      user_version: number;
    }>("PRAGMA user_version;");

    const categories =
      await transactionService.getCategories();

    // 1. Database initialization

    check(
      version?.user_version === DATABASE_VERSION &&
        categories.length === 18,
      "Database migrations and seeded categories",
    );

    const property = await propertyService.createProperty({
      name: "Dashboard Test Property",
      address: "Test Address",
    });

    const secondProperty =
      await propertyService.createProperty({
        name: "Second Test Property",
        address: "Second Test Address",
      });

    // 2. Empty dashboard

    const empty =
      await financialDashboardService.getDashboard(
        property.id,
        "2026-12",
      );

    check(
      empty.summary.transactionCount === 0 &&
        toCents(empty.summary.totalCashInflow) === 0 &&
        toCents(empty.summary.totalCashOutflow) === 0 &&
        toCents(empty.summary.netCashOutflow) === 0 &&
        empty.transactions.length === 0 &&
        empty.recentTransactions.length === 0,
      "Empty dashboard returns zero values",
    );

    // Create synthetic financial records

    const inputs = [
      {
        categoryId: "mortgage-interest",
        amount: "1200.00",
        date: "2026-12-01",
        description: "Mortgage interest",
      },
      {
        categoryId: "mortgage-principal",
        amount: "500.00",
        date: "2026-12-02",
        description: "Mortgage principal",
      },
      {
        categoryId: "mortgage-escrow",
        amount: "767.43",
        date: "2026-12-03",
        description: "Mortgage escrow",
      },
      {
        categoryId: "rental-income",
        amount: "1700.00",
        date: "2026-12-06",
        description: "Rental income",
      },
      {
        categoryId: "utility-reimbursement",
        amount: "100.00",
        date: "2026-12-07",
        description: "Utility reimbursement",
      },
    ];

    for (const input of inputs) {
      await transactionService.createTransaction(
        property.id,
        input,
      );
    }

    const electricityInput = {
      categoryId: "electricity",
      amount: "123.86",
      date: "2026-12-09",
      description: "Electricity bill",
    };

    const electricity =
      await transactionService.createTransaction(
        property.id,
        electricityInput,
      );

    // Records that must not affect December totals

    await transactionService.createTransaction(
      secondProperty.id,
      {
        ...electricityInput,
        amount: "999.00",
      },
    );

    await transactionService.createTransaction(
      property.id,
      {
        ...electricityInput,
        date: "2026-11-30",
      },
    );

    await transactionService.createTransaction(
      property.id,
      {
        ...electricityInput,
        date: "2027-01-01",
      },
    );

    const dashboard =
      await financialDashboardService.getDashboard(
        property.id,
        "2026-12",
      );

    const { summary } = dashboard;

    // 3. Dashboard identity

    check(
      summary.propertyId === property.id &&
        summary.month === "2026-12",
      "Dashboard property and reporting month",
    );

    // 4. Transaction count

    check(
      summary.transactionCount === 6 &&
        dashboard.transactions.length === 6,
      "All six monthly transactions retrieved",
    );

    // 5. Rental income

    check(
      toCents(summary.totalIncome) === 170000,
      "Rental income calculated correctly",
    );

    // 6. Reimbursements

    check(
      toCents(summary.totalReimbursements) === 10000,
      "Utility reimbursements calculated separately",
    );

    // 7. Expenses

    check(
      toCents(summary.totalExpenses) === 132386,
      "Expenses exclude principal and escrow",
    );

    // 8. Principal

    check(
      toCents(summary.totalPrincipal) === 50000,
      "Mortgage principal classified correctly",
    );

    // 9. Escrow

    check(
      toCents(summary.totalEscrow) === 76743,
      "Mortgage escrow classified correctly",
    );

    // 10. Cash inflow

    check(
      toCents(summary.totalCashInflow) === 180000,
      "Total cash inflow equals $1,800.00",
    );

    // 11. Cash outflow

    check(
      toCents(summary.totalCashOutflow) === 259129,
      "Total cash outflow equals $2,591.29",
    );

    // 12. Net cash outflow

    check(
      toCents(summary.netCashOutflow) === 79129,
      "Net cash outflow equals $791.29",
    );

    // 13. Category enrichment

    check(
      dashboard.transactions.every(
        ({ transaction, category }) =>
          transaction.categoryId === category.id &&
          category.name.length > 0,
      ) &&
        dashboard.transactions.find(
          ({ transaction }) =>
            transaction.id === electricity.id,
        )?.category.name === "Electricity",
      "Transactions enriched with real categories",
    );

    // 14. Recent activity ordering and limit

    const recentDates = dashboard.recentTransactions.map(
      ({ transaction }) => transaction.date,
    );

    check(
      recentDates.join(",") ===
        [
          "2026-12-09",
          "2026-12-07",
          "2026-12-06",
          "2026-12-03",
          "2026-12-02",
        ].join(",") &&
        dashboard.recentTransactions[0]?.transaction.id ===
          electricity.id,
      "Five most recent transactions in descending order",
    );

    // 15. Property and month isolation

    const otherDashboard =
      await financialDashboardService.getDashboard(
        secondProperty.id,
        "2026-12",
      );

    const november =
      await financialDashboardService.getDashboard(
        property.id,
        "2026-11",
      );

    const january =
      await financialDashboardService.getDashboard(
        property.id,
        "2027-01",
      );

    check(
      dashboard.transactions.every(
        ({ transaction }) =>
          transaction.propertyId === property.id &&
          transaction.date.startsWith("2026-12"),
      ) &&
        otherDashboard.summary.transactionCount === 1 &&
        toCents(otherDashboard.summary.netCashOutflow) ===
          99900 &&
        november.summary.transactionCount === 1 &&
        toCents(november.summary.netCashOutflow) === 12386 &&
        january.summary.transactionCount === 1 &&
        toCents(january.summary.netCashOutflow) === 12386,
      "Property isolation and month boundaries",
    );

    // 16. Dashboard reflects updated records

    await transactionService.updateTransaction(
      property.id,
      electricity.id,
      {
        ...electricityInput,
        amount: "150.00",
      },
    );

    const updated =
      await financialDashboardService.getDashboard(
        property.id,
        "2026-12",
      );

    check(
      updated.summary.transactionCount === 6 &&
        toCents(updated.summary.totalExpenses) === 135000 &&
        toCents(updated.summary.totalCashOutflow) ===
          261743 &&
        toCents(updated.summary.netCashOutflow) === 81743 &&
        toCents(
          updated.recentTransactions[0].transaction.amount,
        ) === 15000,
      "Dashboard recalculates after transaction update",
    );

    // 17. Dashboard reflects deletions and surplus

    await transactionService.deleteTransaction(
      property.id,
      electricity.id,
    );

    const afterDeletion =
      await financialDashboardService.getDashboard(
        property.id,
        "2026-12",
      );

    await transactionService.createTransaction(
      property.id,
      {
        categoryId: "rental-income",
        amount: "1000.00",
        date: "2026-12-10",
        description: "Additional test income",
      },
    );

    const surplus =
      await financialDashboardService.getDashboard(
        property.id,
        "2026-12",
      );

    check(
      afterDeletion.summary.transactionCount === 5 &&
        toCents(
          afterDeletion.summary.netCashOutflow,
        ) === 66743 &&
        afterDeletion.transactions.every(
          ({ transaction }) =>
            transaction.id !== electricity.id,
        ) &&
        toCents(surplus.summary.netCashOutflow) === -33257,
      "Deletion recalculation and negative net outflow",
    );

    // 18. Database integrity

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
      `[FinancialDashboardTest] SUCCESS: ${passed}/${TOTAL_CHECKS} checks passed`,
    );
  } catch (error) {
    console.error(
      `[FinancialDashboardTest] FAILED after ${passed}/${TOTAL_CHECKS} checks`,
      error,
    );

    throw error;
  } finally {
    await db.closeAsync();
  }
}
