
import { describe, expect, it } from "@jest/globals";

import {
  createEditTransactionForm,
  createInitialTransactionForm,
  hasTransactionFormChanges,
  toCreateTransactionInput,
  validateTransactionForm,
  type TransactionFormValues,
} from "../transaction-form";

import type {
  Category,
  CategoryKind,
} from "@/domain/models/category";

import type {
  Transaction,
} from "@/domain/models/transaction";

import {
  fromCents,
} from "@/domain/value-objects/money";

const initial =
  createInitialTransactionForm("2026-12-10");

const valid: TransactionFormValues = {
  ...initial,
  categoryId: "electricity",
  amount: "123.86",
  description: "Electricity bill",
};

describe("transaction form", () => {
  it("initializes an empty expense form", () => {
    expect(initial).toEqual({
      kind: "expense",
      categoryId: "",
      amount: "",
      description: "",
      date: "2026-12-10",
      notes: "",
    });
  });

  it("accepts a valid transaction", () => {
    expect(validateTransactionForm(valid))
      .toEqual({});
  });

  it("requires a category", () => {
    expect(
      validateTransactionForm({
        ...valid,
        categoryId: "",
      }).categoryId,
    ).toBeDefined();
  });

  it.each([
    "",
    "0",
    "-10",
    "abc",
    "12.345",
    "1,000",
    "1e3",
  ])("rejects invalid amount %s", (amount) => {
    expect(
      validateTransactionForm({
        ...valid,
        amount,
      }).amount,
    ).toBeDefined();
  });

  it("accepts one cent", () => {
    expect(
      validateTransactionForm({
        ...valid,
        amount: "0.01",
      }),
    ).toEqual({});
  });

  it("requires a description", () => {
    expect(
      validateTransactionForm({
        ...valid,
        description: " ",
      }).description,
    ).toBeDefined();
  });

  it("rejects an excessive description", () => {
    expect(
      validateTransactionForm({
        ...valid,
        description: "a".repeat(201),
      }).description,
    ).toBeDefined();
  });

  it("rejects invalid calendar dates", () => {
    expect(
      validateTransactionForm({
        ...valid,
        date: "2026-02-30",
      }).date,
    ).toBeDefined();
  });

  it("rejects excessive notes", () => {
    expect(
      validateTransactionForm({
        ...valid,
        notes: "a".repeat(1001),
      }).notes,
    ).toBeDefined();
  });

  it("normalizes input for the application service", () => {
    expect(
      toCreateTransactionInput({
        ...valid,
        categoryId: " electricity ",
        amount: " 123.86 ",
        description: " Electricity bill ",
        notes: " ",
      }),
    ).toEqual({
      categoryId: "electricity",
      amount: "123.86",
      description: "Electricity bill",
      date: "2026-12-10",
      notes: null,
    });
  });

  it("preserves nonempty notes", () => {
    expect(
      toCreateTransactionInput({
        ...valid,
        notes: " Paid online ",
      }).notes,
    ).toBe("Paid online");
  });

  it("detects an unchanged form", () => {
    expect(
      hasTransactionFormChanges(
        { ...initial },
        initial,
      ),
    ).toBe(false);
  });

  it("detects changed transaction values", () => {
    expect(
      hasTransactionFormChanges(valid, initial),
    ).toBe(true);
  });

  it("detects a changed transaction kind", () => {
    expect(
      hasTransactionFormChanges(
        { ...initial, kind: "income" },
        initial,
      ),
    ).toBe(true);
  });
});

describe("edit transaction form initialization", () => {
    const timestamp = "2026-12-10T12:00:00.000Z";

    function createCategory(
        kind: CategoryKind = "expense",
    ): Category {
        return {
            id: "category-1",
            name: "Test category",
            kind,
            isSystem: true,
            createdAt: timestamp,
            updatedAt: timestamp,
        };
    }

    function createTransaction(
        overrides: Partial<Transaction> = {},
    ): Transaction {
        return {
            id: "transaction-1",
            propertyId: "property-1",
            categoryId: "category-1",
            amount: fromCents(12386),
            description: "Electricity bill",
            date: "2026-12-10",
            notes: "Paid online",
            createdAt: timestamp,
            updatedAt: timestamp,
            ...overrides,
        };
    }

    it("initializes an existing expense", () => {
        expect(
            createEditTransactionForm(
                createTransaction(),
                createCategory(),
            ),
        ).toEqual({
            kind: "expense",
            categoryId: "category-1",
            amount: "123.86",
            description: "Electricity bill",
            date: "2026-12-10",
            notes: "Paid online",
        });
    });

    it.each([
        [1, "0.01"],
        [10, "0.10"],
        [99, "0.99"],
        [100, "1.00"],
        [101, "1.01"],
        [12386, "123.86"],
        [170000, "1700.00"],
        [123456789, "1234567.89"],
        [
            Number.MAX_SAFE_INTEGER,
            "90071992547409.91",
        ],
    ])(
        "converts %i cents into %s",
        (cents, expected) => {
            const values = createEditTransactionForm(
                createTransaction({
                    amount: fromCents(cents),
                }),
                createCategory(),
            );

            expect(values.amount).toBe(expected);
        },
    );

    it.each([
        ["expense", "expense"],
        ["income", "income"],
        ["reimbursement", "income"],
        ["principal", "other"],
        ["escrow", "other"],
    ] as const)(
        "maps category kind %s to form kind %s",
        (categoryKind, expectedKind) => {
            const values = createEditTransactionForm(
                createTransaction(),
                createCategory(categoryKind),
            );

            expect(values.kind).toBe(expectedKind);
        },
    );

    it("converts null notes into an empty string", () => {
        const values = createEditTransactionForm(
            createTransaction({ notes: null }),
            createCategory(),
        );

        expect(values.notes).toBe("");
    });

    it("preserves the original transaction date", () => {
        const values = createEditTransactionForm(
            createTransaction({
                date: "2025-01-15",
            }),
            createCategory(),
        );

        expect(values.date).toBe("2025-01-15");
    });

    it("rejects a mismatched category", () => {
        expect(() =>
            createEditTransactionForm(
                createTransaction(),
                {
                    ...createCategory(),
                    id: "different-category",
                },
            ),
        ).toThrow(
            "Transaction category does not match.",
        );
    });

    it("produces valid editable values", () => {
        const values = createEditTransactionForm(
            createTransaction(),
            createCategory(),
        );

        expect(
            validateTransactionForm(values),
        ).toEqual({});
    });

    it("initializes without unsaved changes", () => {
        const initialValues = createEditTransactionForm(
            createTransaction(),
            createCategory(),
        );

        expect(
            hasTransactionFormChanges(
                { ...initialValues },
                initialValues,
            ),
        ).toBe(false);
    });

    it("detects changes to an existing amount", () => {
        const initialValues = createEditTransactionForm(
            createTransaction(),
            createCategory(),
        );

        expect(
            hasTransactionFormChanges(
                {
                    ...initialValues,
                    amount: "150.00",
                },
                initialValues,
            ),
        ).toBe(true);
    });

    it("preserves the original transaction", () => {
        const transaction = Object.freeze(
            createTransaction(),
        );

        const category = Object.freeze(
            createCategory(),
        );

        const values = createEditTransactionForm(
            transaction,
            category,
        );

        values.description = "Updated description";

        expect(transaction.description)
            .toBe("Electricity bill");

        expect(transaction.amount)
            .toBe(12386);
    });

    it("produces the correct service input", () => {
        const values = createEditTransactionForm(
            createTransaction(),
            createCategory(),
        );

        expect(
            toCreateTransactionInput(values),
        ).toEqual({
            categoryId: "category-1",
            amount: "123.86",
            description: "Electricity bill",
            date: "2026-12-10",
            notes: "Paid online",
        });
    });
});