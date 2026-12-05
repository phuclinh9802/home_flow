
import type { Property } from "@/domain/models/property";
import { fromCents } from "@/domain/value-objects/money";

export type PropertyRow = {
  id: string;
  name: string;
  address: string;
  purchase_price_cents: number | null;
  purchase_date: string | null;
  created_at: string;
  updated_at: string;
};

export function mapPropertyRow(
  row: PropertyRow,
): Property {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    purchasePrice:
      row.purchase_price_cents === null
        ? null
        : fromCents(row.purchase_price_cents),
    purchaseDate: row.purchase_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
