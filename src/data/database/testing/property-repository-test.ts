
import { openDatabaseAsync } from "expo-sqlite";

import type { Property } from "@/domain/models/property";
import { fromDollars } from "@/domain/value-objects/money";

import { PropertyRepository } from "../../repositories/property.repository";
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

export async function runPropertyRepositoryTest(): Promise<void> {
  const db = await openDatabaseAsync(":memory:", {
    useNewConnection: true,
  });

  try {
    await migrateDatabase(db);

    const repository = new PropertyRepository(db);

    const timestamp = new Date().toISOString();

    const property: Property = {
      id: "test-property-1",
      name: "Test Home",
      address: "Test Address",
      purchasePrice: fromDollars("340000"),
      purchaseDate: "2025-12-22",
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    // PR-001: Empty database
    const initialProperties = await repository.findAll();

    assert(
      initialProperties.length === 0,
      "PR-001 Initially empty repository",
    );

    // PR-002: Create property
    await repository.create(property);

    const properties = await repository.findAll();

    assert(
      properties.length === 1,
      "PR-002 Create property",
    );

    // PR-003: Find by ID
    const found = await repository.findById(property.id);

    assert(
      found?.id === property.id &&
        found.name === property.name &&
        found.address === property.address &&
        found.purchaseDate === property.purchaseDate,
      "PR-003 Find existing property",
    );

    // PR-004: Exact monetary value
    assert(
      found?.purchasePrice === fromDollars("340000"),
      "PR-004 Exact purchase price",
    );

    // PR-005: Missing property
    const missing = await repository.findById("missing");

    assert(
      missing === null,
      "PR-005 Missing property returns null",
    );

    // PR-006: Update property
    const updatedProperty: Property = {
      ...property,
      name: "Updated Test Home",
      purchasePrice: fromDollars("350000"),
      updatedAt: "2026-12-05T00:00:00.000Z",
    };

    await repository.update(updatedProperty);

    const updated = await repository.findById(property.id);

    assert(
      updated?.name === updatedProperty.name &&
        updated.purchasePrice === updatedProperty.purchasePrice &&
        updated.createdAt === property.createdAt &&
        updated.updatedAt === updatedProperty.updatedAt,
      "PR-006 Update property and preserve audit history",
    );

    // PR-007: Update missing property
    let missingUpdateRejected = false;

    try {
      await repository.update({
        ...property,
        id: "missing-property",
      });
    } catch (error) {
      if (!/Property not found/i.test(String(error))) {
        throw error;
      }

      missingUpdateRejected = true;
    }

    assert(
      missingUpdateRejected,
      "PR-007 Reject update of missing property",
    );

    // PR-008: Duplicate property ID
    let duplicateRejected = false;

    try {
      await repository.create(property);
    } catch (error) {
      if (!/UNIQUE constraint failed/i.test(String(error))) {
        throw error;
      }

      duplicateRejected = true;
    }

    assert(
      duplicateRejected,
      "PR-008 Reject duplicate property ID",
    );

    console.log(
      "[HomeFlow] Property repository tests: 8/8 passed",
    );
  } finally {
    await db.closeAsync();
  }
}
