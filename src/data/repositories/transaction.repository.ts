import type { SQLiteDatabase } from "expo-sqlite";

import type { TransactionRepositoryPort } from "@/application/ports/transaction-repository";
import type { FinancialDateRange } from "@/domain/models/financial-period";
import type { Transaction } from "@/domain/models/transaction";

import { validateFinancialDateRange } from "@/domain/utils/financial-period";
import { getMonthRange } from "@/domain/utils/month-range";
import { toCents } from "@/domain/value-objects/money";

import {
  mapTransactionRow,
  type TransactionRow,
} from "../mappers/transaction.mapper";

export class TransactionRepository implements TransactionRepositoryPort {
  constructor(private readonly db: SQLiteDatabase) {}

  async findById(id: string): Promise<Transaction | null> {
    const row = await this.db.getFirstAsync<TransactionRow>(
      `SELECT *
         FROM transactions
         WHERE id = ?;`,
      [id],
    );

    return row ? mapTransactionRow(row) : null;
  }

  async findByPropertyId(propertyId: string): Promise<Transaction[]> {
    return this.findByDateRange(propertyId, {
      startDate: null,
      endDateExclusive: null,
    });
  }

  async findByMonth(propertyId: string, month: string): Promise<Transaction[]> {
    return this.findByDateRange(propertyId, getMonthRange(month));
  }

  async findByDateRange(
    propertyId: string,
    range: FinancialDateRange,
  ): Promise<Transaction[]> {
    validateFinancialDateRange(range);

    const conditions: string[] = ["property_id = ?"];

    const parameters: string[] = [propertyId];

    if (range.startDate !== null) {
      conditions.push("date >= ?");
      parameters.push(range.startDate);
    }

    if (range.endDateExclusive !== null) {
      conditions.push("date < ?");
      parameters.push(range.endDateExclusive);
    }

    const rows = await this.db.getAllAsync<TransactionRow>(
      `SELECT *
         FROM transactions
         WHERE ${conditions.join(" AND ")}
         ORDER BY
           date DESC,
           created_at DESC,
           id DESC;`,
      parameters,
    );

    return rows.map(mapTransactionRow);
  }

  async create(transaction: Transaction): Promise<void> {
    await this.db.runAsync(
      `INSERT INTO transactions (
        id,
        property_id,
        category_id,
        amount_cents,
        date,
        description,
        notes,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        transaction.id,
        transaction.propertyId,
        transaction.categoryId,
        toCents(transaction.amount),
        transaction.date,
        transaction.description,
        transaction.notes,
        transaction.createdAt,
        transaction.updatedAt,
      ],
    );
  }

  async update(transaction: Transaction): Promise<void> {
    const result = await this.db.runAsync(
      `UPDATE transactions
       SET property_id = ?,
           category_id = ?,
           amount_cents = ?,
           date = ?,
           description = ?,
           notes = ?,
           updated_at = ?
       WHERE id = ?;`,
      [
        transaction.propertyId,
        transaction.categoryId,
        toCents(transaction.amount),
        transaction.date,
        transaction.description,
        transaction.notes,
        transaction.updatedAt,
        transaction.id,
      ],
    );

    if (result.changes !== 1) {
      throw new Error(`Transaction not found: ${transaction.id}`);
    }
  }

  async delete(id: string): Promise<void> {
    const result = await this.db.runAsync(
      `DELETE FROM transactions
       WHERE id = ?;`,
      [id],
    );

    if (result.changes !== 1) {
      throw new Error(`Transaction not found: ${id}`);
    }
  }
}
