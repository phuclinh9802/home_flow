
import type { Transaction } from "@/domain/models/transaction";
import { fromCents } from "@/domain/value-objects/money";

export type TransactionRow = {
  id: string;
  property_id: string;
  category_id: string;
  amount_cents: number;
  date: string;
  description: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export function mapTransactionRow(
  row: TransactionRow,
): Transaction {
  return {
    id: row.id,
    propertyId: row.property_id,
    categoryId: row.category_id,
    amount: fromCents(row.amount_cents),
    date: row.date,
    description: row.description,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
