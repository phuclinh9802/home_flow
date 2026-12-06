
import { openDatabaseAsync } from "expo-sqlite";

import { fromCents } from "@/domain/value-objects/money";
import { createServices } from "@/infrastructure/composition/create-services";

import { migrateDatabase } from "../migrate";

export async function runPropertyServiceTest(): Promise<void> {
  const db = await openDatabaseAsync(":memory:", {
    useNewConnection: true,
  });

  let passed = 0;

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
    await migrateDatabase(db);

    const { propertyService } = createServices(db);

    const initialProperties =
      await propertyService.getProperties();

    assert(
      initialProperties.length === 0,
      "PS-001 Initially empty property list",
    );

    const property = await propertyService.createProperty({
      name: "  Test Home  ",
      address: "  Test Address  ",
      purchasePrice: "340000.99",
      purchaseDate: "2025-12-22",
    });

    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    assert(
      uuidPattern.test(property.id),
      "PS-002 Valid UUID v4 generated",
    );

    assert(
      property.name === "Test Home" &&
        property.address === "Test Address",
      "PS-003 Input normalized correctly",
    );

    assert(
      property.purchasePrice === fromCents(34000099),
      "PS-004 Exact monetary precision preserved",
    );

    assert(
      property.purchaseDate === "2025-12-22",
      "PS-005 Business date preserved",
    );

    assert(
      Number.isFinite(Date.parse(property.createdAt)) &&
        new Date(property.createdAt).toISOString() ===
          property.createdAt,
      "PS-006 Valid UTC ISO timestamp generated",
    );

    assert(
      property.createdAt === property.updatedAt,
      "PS-007 Initial audit timestamps match",
    );

    const stored = await propertyService.getProperty(
      property.id,
    );

    assert(
      stored !== null &&
        stored.id === property.id &&
        stored.name === property.name &&
        stored.address === property.address &&
        stored.purchasePrice === property.purchasePrice &&
        stored.purchaseDate === property.purchaseDate &&
        stored.createdAt === property.createdAt &&
        stored.updatedAt === property.updatedAt,
      "PS-008 Property persisted and retrieved from SQLite",
    );

    const updated = await propertyService.updateProperty(
      property.id,
      {
        name: "Updated Home",
        address: "Test Address",
        purchasePrice: "350000",
        purchaseDate: "2025-12-22",
      },
    );

    assert(
      updated.name === "Updated Home" &&
        updated.purchasePrice === fromCents(35000000),
      "PS-009 Property updated successfully",
    );

    assert(
      updated.id === property.id &&
        updated.createdAt === property.createdAt,
      "PS-010 Identity and creation timestamp preserved",
    );

    const updatedStored =
      await propertyService.getProperty(property.id);

    assert(
      updatedStored?.name === updated.name &&
        updatedStored?.purchasePrice === updated.purchasePrice &&
        updatedStored?.updatedAt === updated.updatedAt,
      "PS-011 Updated values persisted in SQLite",
    );

    let invalidInputRejected = false;

    try {
      await propertyService.createProperty({
        name: "",
        address: "Test Address",
      });
    } catch (error) {
      invalidInputRejected =
        error instanceof Error &&
        error.message === "Property name is required.";
    }

    assert(
      invalidInputRejected,
      "PS-012 Invalid property rejected",
    );

    const finalProperties =
      await propertyService.getProperties();

    assert(
      finalProperties.length === 1,
      "PS-013 Invalid input did not create database record",
    );

    const secondProperty =
      await propertyService.createProperty({
        name: "Second Test Home",
        address: "Second Test Address",
      });

    assert(
      uuidPattern.test(secondProperty.id) &&
        secondProperty.id !== property.id,
      "PS-014 Distinct valid UUID generated",
    );

    assert(
      secondProperty.purchasePrice === null &&
        secondProperty.purchaseDate === null,
      "PS-015 Optional fields supported",
    );

    console.log(
      `[HomeFlow] Property service tests: ${passed}/15 passed`,
    );
  } finally {
    await db.closeAsync();
  }
}
