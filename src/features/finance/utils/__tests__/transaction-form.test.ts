
import { describe, expect, it } from "@jest/globals";

import {
    createInitialTransactionForm,
    hasTransactionFormChanges,
    toCreateTransactionInput,
    validateTransactionForm,
    type TransactionFormValues,
} from "../transaction-form";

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
