
import type { PropertyRepositoryPort } from "@/application/ports/property-repository";
import type { Property } from "@/domain/models/property";
import { toCents } from "@/domain/value-objects/money";
import type { SQLiteDatabase } from "expo-sqlite";

import {
  mapPropertyRow,
  type PropertyRow,
} from "../mappers/property.mapper";

export class PropertyRepository implements PropertyRepositoryPort
{
  constructor(
    private readonly db: SQLiteDatabase,
  ) {}

  async findAll(): Promise<Property[]> {
    const rows = await this.db.getAllAsync<PropertyRow>(
      `SELECT *
       FROM properties
       ORDER BY created_at ASC, id ASC;`,
    );

    return rows.map(mapPropertyRow);
  }

  async findById(
    id: string,
  ): Promise<Property | null> {
    const row = await this.db.getFirstAsync<PropertyRow>(
      `SELECT *
       FROM properties
       WHERE id = ?;`,
      [id],
    );

    return row ? mapPropertyRow(row) : null;
  }

  async create(property: Property): Promise<void> {
    await this.db.runAsync(
      `INSERT INTO properties (
        id,
        name,
        address,
        purchase_price_cents,
        purchase_date,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?);`,
      [
        property.id,
        property.name,
        property.address,
        property.purchasePrice === null
          ? null
          : toCents(property.purchasePrice),
        property.purchaseDate,
        property.createdAt,
        property.updatedAt,
      ],
    );
  }

  async update(property: Property): Promise<void> {
    const result = await this.db.runAsync(
      `UPDATE properties
       SET name = ?,
           address = ?,
           purchase_price_cents = ?,
           purchase_date = ?,
           updated_at = ?
       WHERE id = ?;`,
      [
        property.name,
        property.address,
        property.purchasePrice === null
          ? null
          : toCents(property.purchasePrice),
        property.purchaseDate,
        property.updatedAt,
        property.id,
      ],
    );

    if (result.changes !== 1) {
      throw new Error(
        `Property not found: ${property.id}`,
      );
    }
  }
}
