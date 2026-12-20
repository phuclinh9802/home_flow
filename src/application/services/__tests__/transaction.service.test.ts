import { beforeEach, describe, expect, it } from "@jest/globals";

import type { Category, CategoryKind } from "@/domain/models/category";

import type { Property } from "@/domain/models/property";
import type { Transaction } from "@/domain/models/transaction";

import type { FinancialDateRange } from "@/domain/models/financial-period";

import {
  isDateInFinancialRange,
  validateFinancialDateRange,
} from "@/domain/utils/financial-period";

import {
  TransactionError,
  type TransactionErrorCode,
} from "@/application/errors/transaction-error";
import { getMonthRange } from "@/domain/utils/month-range";
import { fromCents, toCents } from "@/domain/value-objects/money";

import type { CategoryRepositoryPort } from "../../ports/category-repository";
import type { PropertyRepositoryPort } from "../../ports/property-repository";
import type { Clock, IdGenerator } from "../../ports/runtime";
import type { TransactionRepositoryPort } from "../../ports/transaction-repository";

import {
  TransactionService,
  type CreateTransactionInput,
} from "../transaction.service";

const INITIAL_TIME = "2026-12-07T12:00:00.000Z";
const UPDATED_TIME = "2026-12-07T15:00:00.000Z";

class InMemoryPropertyRepository implements PropertyRepositoryPort {
  private readonly records = new Map<string, Property>();

  async findAll(): Promise<Property[]> {
    return [...this.records.values()].map((property) => ({ ...property }));
  }

  async findById(id: string): Promise<Property | null> {
    const property = this.records.get(id);

    return property ? { ...property } : null;
  }

  async create(property: Property): Promise<void> {
    this.records.set(property.id, { ...property });
  }

  async update(property: Property): Promise<void> {
    if (!this.records.has(property.id)) {
      throw new Error("Property not found.");
    }

    this.records.set(property.id, { ...property });
  }
}

class InMemoryCategoryRepository implements CategoryRepositoryPort {
  constructor(private readonly categories: Category[]) {}

  async findAll(): Promise<Category[]> {
    return this.categories.map((category) => ({ ...category }));
  }

  async findById(id: string): Promise<Category | null> {
    const category = this.categories.find((item) => item.id === id);

    return category ? { ...category } : null;
  }

  async findByKind(kind: CategoryKind): Promise<Category[]> {
    return this.categories
      .filter((category) => category.kind === kind)
      .map((category) => ({ ...category }));
  }
}

class InMemoryTransactionRepository implements TransactionRepositoryPort {
  private readonly records = new Map<string, Transaction>();

  async findById(id: string): Promise<Transaction | null> {
    const transaction = this.records.get(id);

    return transaction ? { ...transaction } : null;
  }

  async findByPropertyId(propertyId: string): Promise<Transaction[]> {
    return [...this.records.values()]
      .filter((transaction) => transaction.propertyId === propertyId)
      .sort(
        (a, b) =>
          b.date.localeCompare(a.date) ||
          b.createdAt.localeCompare(a.createdAt) ||
          b.id.localeCompare(a.id),
      )
      .map((transaction) => ({ ...transaction }));
  }

  async findByMonth(propertyId: string, month: string): Promise<Transaction[]> {
    return this.findByDateRange(propertyId, getMonthRange(month));
  }

  async findByDateRange(
    propertyId: string,
    range: FinancialDateRange,
  ): Promise<Transaction[]> {
    validateFinancialDateRange(range);

    const transactions = await this.findByPropertyId(propertyId);

    return transactions.filter((transaction) =>
      isDateInFinancialRange(transaction.date, range),
    );
  }

  async create(transaction: Transaction): Promise<void> {
    if (this.records.has(transaction.id)) {
      throw new Error("Transaction already exists.");
    }

    this.records.set(transaction.id, { ...transaction });
  }

  async update(transaction: Transaction): Promise<void> {
    if (!this.records.has(transaction.id)) {
      throw new Error("Transaction not found.");
    }

    this.records.set(transaction.id, { ...transaction });
  }

  async delete(id: string): Promise<void> {
    if (!this.records.delete(id)) {
      throw new Error("Transaction not found.");
    }
  }
}

class SequentialIdGenerator implements IdGenerator {
  private sequence = 0;

  generate(): string {
    this.sequence += 1;

    return `transaction-${this.sequence}`;
  }
}

class MutableClock implements Clock {
  constructor(private currentTime: string) {}

  now(): string {
    return this.currentTime;
  }

  setTime(value: string): void {
    this.currentTime = value;
  }
}

function createProperty(id: string): Property {
  return {
    id,
    name: `Property ${id}`,
    address: "Test property address",
    purchasePrice: fromCents(34_000_000),
    purchaseDate: "2025-12-22",
    createdAt: INITIAL_TIME,
    updatedAt: INITIAL_TIME,
  };
}

function createCategory(
  id: string,
  name: string,
  kind: CategoryKind,
): Category {
  return {
    id,
    name,
    kind,
    isSystem: true,
    createdAt: INITIAL_TIME,
    updatedAt: INITIAL_TIME,
  };
}

function validInput(
  overrides: Partial<CreateTransactionInput> = {},
): CreateTransactionInput {
  return {
    categoryId: "electricity",
    amount: "123.86",
    date: "2026-12-07",
    description: "December electricity bill",
    notes: "Monthly utility payment",
    ...overrides,
  };
}

describe("TransactionService", () => {
  let service: TransactionService;

  let propertyRepository: InMemoryPropertyRepository;
  let categoryRepository: InMemoryCategoryRepository;
  let transactionRepository: InMemoryTransactionRepository;

  let clock: MutableClock;

  beforeEach(async () => {
    propertyRepository = new InMemoryPropertyRepository();

    categoryRepository = new InMemoryCategoryRepository([
      createCategory("electricity", "Electricity", "expense"),
      createCategory("rental-income", "Rental Income", "income"),
      createCategory(
        "utility-reimbursement",
        "Utility Reimbursement",
        "reimbursement",
      ),
      createCategory("mortgage-principal", "Mortgage Principal", "principal"),
      createCategory("mortgage-escrow", "Mortgage Escrow", "escrow"),
    ]);

    transactionRepository = new InMemoryTransactionRepository();

    clock = new MutableClock(INITIAL_TIME);

    service = new TransactionService(
      transactionRepository,
      propertyRepository,
      categoryRepository,
      new SequentialIdGenerator(),
      clock,
    );

    await propertyRepository.create(createProperty("property-1"));

    await propertyRepository.create(createProperty("property-2"));
  });

  describe("createTransaction", () => {
    it("creates and persists a valid transaction", async () => {
      const transaction = await service.createTransaction(
        "property-1",
        validInput(),
      );

      expect(transaction).toEqual({
        id: "transaction-1",
        propertyId: "property-1",
        categoryId: "electricity",
        amount: fromCents(12386),
        date: "2026-12-07",
        description: "December electricity bill",
        notes: "Monthly utility payment",
        createdAt: INITIAL_TIME,
        updatedAt: INITIAL_TIME,
      });

      expect(await transactionRepository.findById(transaction.id)).toEqual(
        transaction,
      );
    });

    it("converts dollars into integer cents", async () => {
      const transaction = await service.createTransaction(
        "property-1",
        validInput({ amount: "0.01" }),
      );

      expect(toCents(transaction.amount)).toBe(1);
    });

    it("generates unique transaction IDs", async () => {
      const first = await service.createTransaction("property-1", validInput());

      const second = await service.createTransaction(
        "property-1",
        validInput(),
      );

      expect(first.id).toBe("transaction-1");
      expect(second.id).toBe("transaction-2");
      expect(first.id).not.toBe(second.id);
    });

    it("assigns creation and modification timestamps", async () => {
      clock.setTime(UPDATED_TIME);

      const transaction = await service.createTransaction(
        "property-1",
        validInput(),
      );

      expect(transaction.createdAt).toBe(UPDATED_TIME);
      expect(transaction.updatedAt).toBe(UPDATED_TIME);
    });

    it("trims whitespace from transaction input", async () => {
      const transaction = await service.createTransaction(
        "property-1",
        validInput({
          categoryId: " electricity ",
          amount: " 123.86 ",
          date: " 2026-12-07 ",
          description: " Electricity bill ",
          notes: " Paid online ",
        }),
      );

      expect(transaction.categoryId).toBe("electricity");
      expect(toCents(transaction.amount)).toBe(12386);
      expect(transaction.date).toBe("2026-12-07");
      expect(transaction.description).toBe("Electricity bill");
      expect(transaction.notes).toBe("Paid online");
    });

    it("supports every financial category kind", async () => {
      const categories = [
        "electricity",
        "rental-income",
        "utility-reimbursement",
        "mortgage-principal",
        "mortgage-escrow",
      ];

      for (const categoryId of categories) {
        const transaction = await service.createTransaction(
          "property-1",
          validInput({ categoryId }),
        );

        expect(transaction.categoryId).toBe(categoryId);
      }

      const transactions = await service.getTransactions("property-1");

      expect(transactions).toHaveLength(5);
    });
  });

  describe("amount validation", () => {
    it.each([
      "",
      "   ",
      "0",
      "-10.50",
      "12.345",
      "abc",
      "1,000.00",
      "90071992547409.92",
    ])("rejects invalid amount %j without persisting", async (amount) => {
      await expect(
        service.createTransaction("property-1", validInput({ amount })),
      ).rejects.toThrow();

      expect(
        await transactionRepository.findByPropertyId("property-1"),
      ).toHaveLength(0);
    });
  });

  describe("date validation", () => {
    it.each(["", "12/07/2026", "2026-13-01", "2026-02-29", "2026-04-31"])(
      "rejects invalid calendar date %j",
      async (date) => {
        await expect(
          service.createTransaction("property-1", validInput({ date })),
        ).rejects.toThrow("Transaction date must be a valid YYYY-MM-DD date.");

        expect(
          await transactionRepository.findByPropertyId("property-1"),
        ).toHaveLength(0);
      },
    );
  });

  describe("description and notes validation", () => {
    it.each(["", "   "])(
      "rejects empty description %j",
      async (description) => {
        await expect(
          service.createTransaction("property-1", validInput({ description })),
        ).rejects.toThrow("Description is required.");

        expect(await service.getTransactions("property-1")).toHaveLength(0);
      },
    );

    it("rejects descriptions exceeding 200 characters", async () => {
      await expect(
        service.createTransaction(
          "property-1",
          validInput({
            description: "a".repeat(201),
          }),
        ),
      ).rejects.toThrow("Description must not exceed 200 characters.");
    });

    it("accepts a 200-character description", async () => {
      const description = "a".repeat(200);

      const transaction = await service.createTransaction(
        "property-1",
        validInput({ description }),
      );

      expect(transaction.description).toBe(description);
    });

    it("normalizes empty or omitted notes to null", async () => {
      for (const notes of [undefined, null, "", "   "]) {
        const transaction = await service.createTransaction(
          "property-1",
          validInput({ notes }),
        );

        expect(transaction.notes).toBeNull();
      }
    });

    it("rejects notes exceeding 1000 characters", async () => {
      await expect(
        service.createTransaction(
          "property-1",
          validInput({
            notes: "a".repeat(1001),
          }),
        ),
      ).rejects.toThrow("Notes must not exceed 1000 characters.");
    });

    it("accepts notes containing exactly 1000 characters", async () => {
      const notes = "a".repeat(1000);

      const transaction = await service.createTransaction(
        "property-1",
        validInput({ notes }),
      );

      expect(transaction.notes).toBe(notes);
    });
  });

  describe("property and category validation", () => {
    it("rejects transactions for nonexistent properties", async () => {
      await expect(
        service.createTransaction("missing-property", validInput()),
      ).rejects.toThrow("Property not found: missing-property");

      expect(
        await transactionRepository.findByPropertyId("missing-property"),
      ).toHaveLength(0);
    });

    it("rejects nonexistent categories", async () => {
      await expect(
        service.createTransaction(
          "property-1",
          validInput({
            categoryId: "missing-category",
          }),
        ),
      ).rejects.toThrow("Category not found: missing-category");

      expect(await service.getTransactions("property-1")).toHaveLength(0);
    });

    it.each(["", "   "])("rejects missing category %j", async (categoryId) => {
      await expect(
        service.createTransaction("property-1", validInput({ categoryId })),
      ).rejects.toThrow("Category is required.");

      expect(await service.getTransactions("property-1")).toHaveLength(0);
    });
  });

  describe("transaction retrieval", () => {
    it("retrieves an existing transaction by ID", async () => {
      const created = await service.createTransaction(
        "property-1",
        validInput(),
      );

      const retrieved = await service.getTransaction("property-1", created.id);

      expect(retrieved).toEqual(created);
    });

    it("returns null for a nonexistent transaction", async () => {
      const transaction = await service.getTransaction(
        "property-1",
        "missing-transaction",
      );

      expect(transaction).toBeNull();
    });

    it("does not expose another property's transaction", async () => {
      const created = await service.createTransaction(
        "property-2",
        validInput(),
      );

      const retrieved = await service.getTransaction("property-1", created.id);

      expect(retrieved).toBeNull();
    });

    it("returns only transactions belonging to the requested property", async () => {
      const first = await service.createTransaction("property-1", validInput());

      const second = await service.createTransaction(
        "property-1",
        validInput(),
      );

      await service.createTransaction("property-2", validInput());

      const transactions = await service.getTransactions("property-1");

      expect(transactions).toHaveLength(2);

      expect(transactions).toEqual(expect.arrayContaining([first, second]));

      expect(
        transactions.every(
          (transaction) => transaction.propertyId === "property-1",
        ),
      ).toBe(true);
    });

    it("rejects retrieval for nonexistent properties", async () => {
      await expect(service.getTransactions("missing-property")).rejects.toThrow(
        "Property not found: missing-property",
      );
    });
  });

  describe("monthly retrieval", () => {
    it("retrieves transactions within the requested month and property", async () => {
      await service.createTransaction(
        "property-1",
        validInput({ date: "2026-11-30" }),
      );

      const first = await service.createTransaction(
        "property-1",
        validInput({ date: "2026-12-01" }),
      );

      const last = await service.createTransaction(
        "property-1",
        validInput({ date: "2026-12-31" }),
      );

      await service.createTransaction(
        "property-1",
        validInput({ date: "2027-01-01" }),
      );

      await service.createTransaction(
        "property-2",
        validInput({ date: "2026-12-15" }),
      );

      const transactions = await service.getTransactionsByMonth(
        "property-1",
        "2026-12",
      );

      expect(transactions).toEqual([last, first]);
    });

    it("returns an empty array for a month without transactions", async () => {
      await service.createTransaction("property-1", validInput());

      const transactions = await service.getTransactionsByMonth(
        "property-1",
        "2026-11",
      );

      expect(transactions).toEqual([]);
    });

    it("rejects invalid month formats", async () => {
      await expect(
        service.getTransactionsByMonth("property-1", "2026-13"),
      ).rejects.toThrow();
    });
  });

  describe("date-range retrieval", () => {
    const cases: {
      name: string;
      range: FinancialDateRange;
      expectedDates: string[];
    }[] = [
      {
        name: "bounded date range",
        range: {
          startDate: "2026-11-01",
          endDateExclusive: "2027-01-01",
        },
        expectedDates: ["2026-12-31", "2026-12-01", "2026-11-01"],
      },
      {
        name: "lower-bound-only range",
        range: {
          startDate: "2026-12-01",
          endDateExclusive: null,
        },
        expectedDates: ["2027-01-01", "2026-12-31", "2026-12-01"],
      },
      {
        name: "upper-bound-only range",
        range: {
          startDate: null,
          endDateExclusive: "2026-12-01",
        },
        expectedDates: ["2026-11-01", "2026-10-31"],
      },
      {
        name: "unbounded range",
        range: {
          startDate: null,
          endDateExclusive: null,
        },
        expectedDates: [
          "2027-01-01",
          "2026-12-31",
          "2026-12-01",
          "2026-11-01",
          "2026-10-31",
        ],
      },
      {
        name: "empty date range",
        range: {
          startDate: "2027-02-01",
          endDateExclusive: "2027-03-01",
        },
        expectedDates: [],
      },
    ];

    it.each(cases)(
      "retrieves transactions for $name",
      async ({ range, expectedDates }) => {
        const dates = [
          "2026-10-31",
          "2026-11-01",
          "2026-12-01",
          "2026-12-31",
          "2027-01-01",
        ];

        for (const date of dates) {
          await service.createTransaction("property-1", validInput({ date }));

          await service.createTransaction("property-2", validInput({ date }));
        }

        const transactions = await service.getTransactionsByDateRange(
          "property-1",
          range,
        );

        expect(transactions.map((transaction) => transaction.date)).toEqual(
          expectedDates,
        );

        expect(
          transactions.every(
            (transaction) => transaction.propertyId === "property-1",
          ),
        ).toBe(true);
      },
    );

    const invalidRanges: FinancialDateRange[] = [
      {
        startDate: "2026-02-30",
        endDateExclusive: null,
      },
      {
        startDate: null,
        endDateExclusive: "2026-13-01",
      },
      {
        startDate: "2027-01-01",
        endDateExclusive: "2026-12-01",
      },
      {
        startDate: "2026-12-01",
        endDateExclusive: "2026-12-01",
      },
    ];

    it.each(invalidRanges)(
      "rejects invalid financial range %j",
      async (range) => {
        await expect(
          service.getTransactionsByDateRange("property-1", range),
        ).rejects.toThrow();
      },
    );

    it("rejects date-range retrieval for nonexistent properties", async () => {
      await expect(
        service.getTransactionsByDateRange("missing-property", {
          startDate: null,
          endDateExclusive: null,
        }),
      ).rejects.toThrow("Property not found: missing-property");
    });

    it("preserves deterministic ordering for identical dates", async () => {
      const first = await service.createTransaction(
        "property-1",
        validInput({
          date: "2026-12-01",
        }),
      );

      const second = await service.createTransaction(
        "property-1",
        validInput({
          date: "2026-12-01",
        }),
      );

      clock.setTime(UPDATED_TIME);

      const third = await service.createTransaction(
        "property-1",
        validInput({
          date: "2026-12-01",
        }),
      );

      const transactions = await service.getTransactionsByDateRange(
        "property-1",
        {
          startDate: "2026-12-01",
          endDateExclusive: "2027-01-01",
        },
      );

      expect(transactions.map((transaction) => transaction.id)).toEqual([
        third.id,
        second.id,
        first.id,
      ]);
    });
  });

  describe("transaction updates", () => {
    it("updates and persists transaction details", async () => {
      const created = await service.createTransaction(
        "property-1",
        validInput(),
      );

      const updated = await service.updateTransaction(
        "property-1",
        created.id,
        validInput({
          categoryId: "rental-income",
          amount: "850.00",
          date: "2026-12-05",
          description: "December room rent",
          notes: "Payment received",
        }),
      );

      expect(updated.categoryId).toBe("rental-income");
      expect(toCents(updated.amount)).toBe(85000);
      expect(updated.date).toBe("2026-12-05");
      expect(updated.description).toBe("December room rent");
      expect(updated.notes).toBe("Payment received");

      expect(await transactionRepository.findById(created.id)).toEqual(updated);

      expect(await service.getTransactions("property-1")).toHaveLength(1);
    });

    it("preserves identity and creation timestamp", async () => {
      const created = await service.createTransaction(
        "property-1",
        validInput(),
      );

      clock.setTime(UPDATED_TIME);

      const updated = await service.updateTransaction(
        "property-1",
        created.id,
        validInput({ amount: "150.00" }),
      );

      expect(updated.id).toBe(created.id);
      expect(updated.propertyId).toBe(created.propertyId);
      expect(updated.createdAt).toBe(INITIAL_TIME);
      expect(updated.updatedAt).toBe(UPDATED_TIME);
    });

    it("allows existing notes to be cleared", async () => {
      const created = await service.createTransaction(
        "property-1",
        validInput(),
      );

      const updated = await service.updateTransaction(
        "property-1",
        created.id,
        validInput({ notes: "" }),
      );

      expect(updated.notes).toBeNull();

      expect(await transactionRepository.findById(created.id)).toEqual(updated);
    });

    it("rejects updates to nonexistent transactions", async () => {
      await expect(
        service.updateTransaction(
          "property-1",
          "missing-transaction",
          validInput(),
        ),
      ).rejects.toThrow("Transaction not found: missing-transaction");
    });

    it("prevents updating another property's transaction", async () => {
      const created = await service.createTransaction(
        "property-2",
        validInput(),
      );

      await expect(
        service.updateTransaction(
          "property-1",
          created.id,
          validInput({ amount: "999.00" }),
        ),
      ).rejects.toThrow(`Transaction not found: ${created.id}`);

      expect(await transactionRepository.findById(created.id)).toEqual(created);
    });

    it("preserves the original record after invalid updates", async () => {
      const created = await service.createTransaction(
        "property-1",
        validInput(),
      );

      for (const overrides of [
        { amount: "-100.00" },
        { categoryId: "missing-category" },
        { date: "2026-02-30" },
        { description: "" },
      ]) {
        await expect(
          service.updateTransaction(
            "property-1",
            created.id,
            validInput(overrides),
          ),
        ).rejects.toThrow();

        expect(await transactionRepository.findById(created.id)).toEqual(
          created,
        );
      }
    });
  });

  describe("transaction deletion", () => {
    it("deletes an existing transaction", async () => {
      const created = await service.createTransaction(
        "property-1",
        validInput(),
      );

      await service.deleteTransaction("property-1", created.id);

      expect(await transactionRepository.findById(created.id)).toBeNull();

      expect(await service.getTransactions("property-1")).toHaveLength(0);
    });

    it("rejects deletion of nonexistent transactions", async () => {
      await expect(
        service.deleteTransaction("property-1", "missing-transaction"),
      ).rejects.toThrow("Transaction not found: missing-transaction");
    });

    it("prevents deleting another property's transaction", async () => {
      const created = await service.createTransaction(
        "property-2",
        validInput(),
      );

      await expect(
        service.deleteTransaction("property-1", created.id),
      ).rejects.toThrow(`Transaction not found: ${created.id}`);

      expect(await transactionRepository.findById(created.id)).toEqual(created);
    });

    it("does not affect unrelated transactions", async () => {
      const first = await service.createTransaction("property-1", validInput());

      const second = await service.createTransaction(
        "property-1",
        validInput({ amount: "91.00" }),
      );

      const third = await service.createTransaction("property-2", validInput());

      await service.deleteTransaction("property-1", first.id);

      expect(await service.getTransactions("property-1")).toEqual([second]);

      expect(await service.getTransactions("property-2")).toEqual([third]);
    });
  });

  describe("category retrieval", () => {
    it("retrieves all available categories", async () => {
      const categories = await service.getCategories();

      expect(categories).toHaveLength(5);

      expect(categories.map((category) => category.kind)).toEqual(
        expect.arrayContaining([
          "expense",
          "income",
          "reimbursement",
          "principal",
          "escrow",
        ]),
      );
    });

    it("filters categories by financial classification", async () => {
      const kinds: CategoryKind[] = [
        "expense",
        "income",
        "reimbursement",
        "principal",
        "escrow",
      ];

      for (const kind of kinds) {
        const categories = await service.getCategories(kind);

        expect(categories).toHaveLength(1);
        expect(categories[0]?.kind).toBe(kind);
      }
    });
  });
  describe("structured transaction errors", () => {
    const cases: {
      overrides: Partial<CreateTransactionInput>;
      code: TransactionErrorCode;
    }[] = [
      {
        overrides: { categoryId: "" },
        code: "CATEGORY_REQUIRED",
      },
      {
        overrides: { categoryId: "missing-category" },
        code: "CATEGORY_NOT_FOUND",
      },
      {
        overrides: { amount: "" },
        code: "AMOUNT_REQUIRED",
      },
      {
        overrides: { amount: "12.345" },
        code: "INVALID_AMOUNT",
      },
      {
        overrides: { amount: "0" },
        code: "NON_POSITIVE_AMOUNT",
      },
      {
        overrides: { amount: "-10.00" },
        code: "NON_POSITIVE_AMOUNT",
      },
      {
        overrides: { date: "2026-02-30" },
        code: "INVALID_DATE",
      },
      {
        overrides: { description: "" },
        code: "DESCRIPTION_REQUIRED",
      },
      {
        overrides: {
          description: "a".repeat(201),
        },
        code: "DESCRIPTION_TOO_LONG",
      },
      {
        overrides: {
          notes: "a".repeat(1001),
        },
        code: "NOTES_TOO_LONG",
      },
    ];

    it.each(cases)(
      "rejects invalid creation with $code",
      async ({ overrides, code }) => {
        const result = service.createTransaction(
          "property-1",
          validInput(overrides),
        );

        await expect(result).rejects.toBeInstanceOf(TransactionError);

        await expect(result).rejects.toMatchObject({
          name: "TransactionError",
          code,
        });

        expect(
          await transactionRepository.findByPropertyId("property-1"),
        ).toHaveLength(0);
      },
    );

    it("provides a structured missing property error", async () => {
      await expect(
        service.createTransaction("missing-property", validInput()),
      ).rejects.toMatchObject({
        name: "TransactionError",
        code: "PROPERTY_NOT_FOUND",
        message: "Property not found: missing-property",
      });
    });

    it("provides a structured missing transaction error", async () => {
      await expect(
        service.updateTransaction(
          "property-1",
          "missing-transaction",
          validInput(),
        ),
      ).rejects.toMatchObject({
        name: "TransactionError",
        code: "TRANSACTION_NOT_FOUND",
      });
    });

    it("preserves the original record after a structured validation error", async () => {
      const created = await service.createTransaction(
        "property-1",
        validInput(),
      );

      await expect(
        service.updateTransaction(
          "property-1",
          created.id,
          validInput({ amount: "0" }),
        ),
      ).rejects.toMatchObject({
        code: "NON_POSITIVE_AMOUNT",
      });

      expect(await transactionRepository.findById(created.id)).toEqual(created);
    });

    it("preserves property isolation during deletion", async () => {
      const created = await service.createTransaction(
        "property-2",
        validInput(),
      );

      await expect(
        service.deleteTransaction("property-1", created.id),
      ).rejects.toMatchObject({
        code: "TRANSACTION_NOT_FOUND",
      });

      expect(await transactionRepository.findById(created.id)).toEqual(created);
    });
  });
});
