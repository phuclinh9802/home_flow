
import { openDatabaseAsync } from "expo-sqlite";

import type { CategoryKind } from "@/domain/models/category";

import { CategoryRepository } from "../../repositories/category.repository";
import { migrateDatabase } from "../migrate";

function assert(
  condition: boolean,
  message: string,
): void {
  if (!condition) {
    throw new Error(`[FAIL] ${message}`);
  }

  console.log(`[PASS] ${message}`);
}

export async function runCategoryRepositoryTest(): Promise<void> {
  const db = await openDatabaseAsync(":memory:", {
    useNewConnection: true,
  });

  try {
    await migrateDatabase(db);

    const repository = new CategoryRepository(db);

    // CR-001: Seeded categories
    const categories = await repository.findAll();

    assert(
      categories.length === 18,
      "CR-001 Retrieve all 18 categories",
    );

    // CR-002: System categories
    assert(
      categories.every((category) => category.isSystem),
      "CR-002 All seeded categories are system categories",
    );

    // CR-003: Alphabetical ordering
    assert(
      categories.every(
        (category, index) =>
          index === 0 ||
          categories[index - 1].name <= category.name,
      ),
      "CR-003 Categories sorted alphabetically",
    );

    // CR-004: Find existing category
    const electricity =
      await repository.findById("electricity");

    assert(
      electricity?.name === "Electricity" &&
        electricity.kind === "expense" &&
        electricity.isSystem,
      "CR-004 Find existing category",
    );

    // CR-005: Find missing category
    const missing =
      await repository.findById("missing-category");

    assert(
      missing === null,
      "CR-005 Missing category returns null",
    );

    // CR-006 through CR-010: Filter by kind
    const expectedCounts: Record<CategoryKind, number> = {
      expense: 14,
      income: 1,
      reimbursement: 1,
      principal: 1,
      escrow: 1,
    };

    let testNumber = 6;

    for (const kind of Object.keys(
      expectedCounts,
    ) as CategoryKind[]) {
      const results =
        await repository.findByKind(kind);

      assert(
        results.length === expectedCounts[kind] &&
          results.every(
            (category) => category.kind === kind,
          ),
        `CR-${String(testNumber).padStart(3, "0")} ` +
          `Filter ${kind}: ${expectedCounts[kind]} categories`,
      );

      testNumber++;
    }

    console.log(
      "[HomeFlow] Category repository tests: 10/10 passed",
    );
  } finally {
    await db.closeAsync();
  }
}
