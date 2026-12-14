import type { FinancialDateRange } from "@/domain/models/financial-period";
import type { Transaction } from "@/domain/models/transaction";

export interface TransactionRepositoryPort {
  findById(id: string): Promise<Transaction | null>;

  findByPropertyId(propertyId: string): Promise<Transaction[]>;

  findByMonth(propertyId: string, month: string): Promise<Transaction[]>;

  findByDateRange(
    propertyId: string,
    range: FinancialDateRange,
  ): Promise<Transaction[]>;

  create(transaction: Transaction): Promise<void>;

  update(transaction: Transaction): Promise<void>;

  delete(id: string): Promise<void>;
}
