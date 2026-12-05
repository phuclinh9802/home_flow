
import { describe, expect, it } from "@jest/globals";

import { fromCents, toCents } from "@/domain/value-objects/money";

import {
    mapTransactionRow,
    type TransactionRow,
} from "../transaction.mapper";

const row: TransactionRow = {
  id: "transaction-1",
  property_id: "property-1",
  category_id: "electricity",
  amount_cents: 12386,
  date: "2026-12-05",
  description: "December electricity bill",
  notes: "Bluebonnet Electric",
  created_at: "2026-12-05T15:00:00.000Z",
  updated_at: "2026-12-05T15:00:00.000Z",
};

describe("mapTransactionRow", () => {
  it("maps database columns to domain properties", () => {
    expect(mapTransactionRow(row)).toEqual({
      id: "transaction-1",
      propertyId: "property-1",
      categoryId: "electricity",
      amount: fromCents(12386),
      date: "2026-12-05",
      description: "December electricity bill",
      notes: "Bluebonnet Electric",
      createdAt: "2026-12-05T15:00:00.000Z",
      updatedAt: "2026-12-05T15:00:00.000Z",
    });
  });

  it("preserves exact integer cents", () => {
    const transaction = mapTransactionRow(row);

    expect(toCents(transaction.amount)).toBe(12386);
  });

  it("preserves nullable notes", () => {
    const transaction = mapTransactionRow({
      ...row,
      notes: null,
    });

    expect(transaction.notes).toBeNull();
  });

  it("preserves empty notes", () => {
    const transaction = mapTransactionRow({
      ...row,
      notes: "",
    });

    expect(transaction.notes).toBe("");
  });

  it("preserves different audit timestamps", () => {
    const transaction = mapTransactionRow({
      ...row,
      updated_at: "2026-12-06T15:00:00.000Z",
    });

    expect(transaction.createdAt).toBe(row.created_at);

    expect(transaction.updatedAt).toBe(
      "2026-12-06T15:00:00.000Z",
    );
  });

  it.each([
    12.5,
    NaN,
    Infinity,
    Number.MAX_SAFE_INTEGER + 1,
  ])("rejects invalid monetary value: %s", (amount) => {
    expect(() =>
      mapTransactionRow({
        ...row,
        amount_cents: amount,
      }),
    ).toThrow();
  });

  it("preserves the maximum safe integer amount", () => {
    const transaction = mapTransactionRow({
      ...row,
      amount_cents: Number.MAX_SAFE_INTEGER,
    });

    expect(toCents(transaction.amount)).toBe(
      Number.MAX_SAFE_INTEGER,
    );
  });
});
