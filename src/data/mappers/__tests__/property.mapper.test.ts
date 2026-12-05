
import { toCents } from "@/domain/value-objects/money";
import { describe, expect, it } from "@jest/globals";

import {
    mapPropertyRow,
    type PropertyRow,
} from "../property.mapper";

const row: PropertyRow = {
  id: "property-1",
  name: "Test Home",
  address: "Test Address",
  purchase_price_cents: 34000000,
  purchase_date: "2025-12-22",
  created_at: "2026-12-04T00:00:00.000Z",
  updated_at: "2026-12-04T00:00:00.000Z",
};

describe("mapPropertyRow", () => {
  it("maps database columns to domain properties", () => {
    expect(mapPropertyRow(row)).toEqual({
      id: row.id,
      name: row.name,
      address: row.address,
      purchasePrice: 34000000,
      purchaseDate: row.purchase_date,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    });
  });

  it("preserves exact purchase price in cents", () => {
    const property = mapPropertyRow(row);

    expect(property.purchasePrice).not.toBeNull();
    expect(toCents(property.purchasePrice!)).toBe(34000000);
  });

  it("preserves nullable purchase information", () => {
    const property = mapPropertyRow({
      ...row,
      purchase_price_cents: null,
      purchase_date: null,
    });

    expect(property.purchasePrice).toBeNull();
    expect(property.purchaseDate).toBeNull();
  });

  it("rejects invalid fractional cents", () => {
    expect(() =>
      mapPropertyRow({
        ...row,
        purchase_price_cents: 100.5,
      }),
    ).toThrow();
  });
});
