import type { Category, CategoryKind } from "@/domain/models/category";

import type { FinancialDateRange } from "@/domain/models/financial-period";
import type { Transaction } from "@/domain/models/transaction";

import { isValidCalendarDate } from "@/domain/utils/calendar-date";
import { validateFinancialDateRange } from "@/domain/utils/financial-period";
import { getMonthRange } from "@/domain/utils/month-range";

import { fromDollars, toCents, type Money } from "@/domain/value-objects/money";

import { TransactionError } from "../errors/transaction-error";
import type { CategoryRepositoryPort } from "../ports/category-repository";
import type { PropertyRepositoryPort } from "../ports/property-repository";
import type { Clock, IdGenerator } from "../ports/runtime";
import type { TransactionRepositoryPort } from "../ports/transaction-repository";

export type CreateTransactionInput = {
  categoryId: string;
  amount: string;
  date: string;
  description: string;
  notes?: string | null;
};

export type UpdateTransactionInput = CreateTransactionInput;

type ValidatedTransactionInput = {
  categoryId: string;
  amount: Money;
  date: string;
  description: string;
  notes: string | null;
};

export class TransactionService {
  constructor(
    private readonly transactionRepository: TransactionRepositoryPort,
    private readonly propertyRepository: PropertyRepositoryPort,
    private readonly categoryRepository: CategoryRepositoryPort,
    private readonly idGenerator: IdGenerator,
    private readonly clock: Clock,
  ) {}

  async createTransaction(
    propertyId: string,
    input: CreateTransactionInput,
  ): Promise<Transaction> {
    await this.requireProperty(propertyId);

    const validated = this.validateInput(input);

    await this.requireCategory(validated.categoryId);

    const now = this.clock.now();

    const transaction: Transaction = {
      id: this.idGenerator.generate(),
      propertyId,
      ...validated,
      createdAt: now,
      updatedAt: now,
    };

    await this.transactionRepository.create(transaction);

    return transaction;
  }

  async getTransaction(
    propertyId: string,
    transactionId: string,
  ): Promise<Transaction | null> {
    await this.requireProperty(propertyId);

    const transaction =
      await this.transactionRepository.findById(transactionId);

    if (!transaction || transaction.propertyId !== propertyId) {
      return null;
    }

    return transaction;
  }

  async getTransactions(propertyId: string): Promise<Transaction[]> {
    await this.requireProperty(propertyId);

    return this.transactionRepository.findByPropertyId(propertyId);
  }

  async getTransactionsByMonth(
    propertyId: string,
    month: string,
  ): Promise<Transaction[]> {
    await this.requireProperty(propertyId);

    getMonthRange(month);

    return this.transactionRepository.findByMonth(propertyId, month);
  }

  async getTransactionsByDateRange(
    propertyId: string,
    range: FinancialDateRange,
  ): Promise<Transaction[]> {
    await this.requireProperty(propertyId);

    validateFinancialDateRange(range);

    return this.transactionRepository.findByDateRange(propertyId, range);
  }

  async updateTransaction(
    propertyId: string,
    transactionId: string,
    input: UpdateTransactionInput,
  ): Promise<Transaction> {
    const existing = await this.requireTransaction(propertyId, transactionId);

    const validated = this.validateInput(input);

    await this.requireCategory(validated.categoryId);

    const updated: Transaction = {
      ...existing,
      ...validated,
      updatedAt: this.clock.now(),
    };

    await this.transactionRepository.update(updated);

    return updated;
  }

  async deleteTransaction(
    propertyId: string,
    transactionId: string,
  ): Promise<void> {
    const transaction = await this.requireTransaction(
      propertyId,
      transactionId,
    );

    await this.transactionRepository.delete(transaction.id);
  }

  async getCategories(kind?: CategoryKind): Promise<Category[]> {
    if (kind !== undefined) {
      return this.categoryRepository.findByKind(kind);
    }

    return this.categoryRepository.findAll();
  }

  private async requireProperty(propertyId: string): Promise<void> {
    const property = await this.propertyRepository.findById(propertyId);

    if (!property) {
      throw new TransactionError(
        "PROPERTY_NOT_FOUND",
        `Property not found: ${propertyId}`,
      );
    }
  }

  private async requireCategory(categoryId: string): Promise<void> {
    const category = await this.categoryRepository.findById(categoryId);

    if (!category) {
      throw new TransactionError(
        "CATEGORY_NOT_FOUND",
        `Category not found: ${categoryId}`,
      );
    }
  }

  private async requireTransaction(
    propertyId: string,
    transactionId: string,
  ): Promise<Transaction> {
    const transaction = await this.getTransaction(propertyId, transactionId);

    if (!transaction) {
      throw new TransactionError(
        "TRANSACTION_NOT_FOUND",
        `Transaction not found: ${transactionId}`,
      );
    }

    return transaction;
  }

  private validateInput(
    input: CreateTransactionInput,
  ): ValidatedTransactionInput {
    const categoryId = input.categoryId.trim();
    const amountInput = input.amount.trim();
    const date = input.date.trim();
    const description = input.description.trim();
    const notes = input.notes?.trim() || null;

    if (!categoryId) {
      throw new TransactionError("CATEGORY_REQUIRED", "Category is required.");
    }

    if (!amountInput) {
      throw new TransactionError("AMOUNT_REQUIRED", "Amount is required.");
    }

    let amount: Money;

    try {
      amount = fromDollars(amountInput);
    } catch (error) {
      throw new TransactionError(
        "INVALID_AMOUNT",
        error instanceof Error ? error.message : "Invalid monetary amount.",
      );
    }

    if (toCents(amount) <= 0) {
      throw new TransactionError(
        "NON_POSITIVE_AMOUNT",
        "Transaction amount must be greater than zero.",
      );
    }

    if (!isValidCalendarDate(date)) {
      throw new TransactionError(
        "INVALID_DATE",
        "Transaction date must be a valid YYYY-MM-DD date.",
      );
    }

    if (!description) {
      throw new TransactionError(
        "DESCRIPTION_REQUIRED",
        "Description is required.",
      );
    }

    if (description.length > 200) {
      throw new TransactionError(
        "DESCRIPTION_TOO_LONG",
        "Description must not exceed 200 characters.",
      );
    }

    if (notes !== null && notes.length > 1000) {
      throw new TransactionError(
        "NOTES_TOO_LONG",
        "Notes must not exceed 1000 characters.",
      );
    }

    return {
      categoryId,
      amount,
      date,
      description,
      notes,
    };
  }
}
