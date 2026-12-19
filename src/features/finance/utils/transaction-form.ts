import type { CreateTransactionInput } from "@/application/services/transaction.service";

import { isValidCalendarDate } from "@/domain/utils/calendar-date";

import { getLocalDate } from "@/domain/utils/local-calendar";

import { fromDollars, toCents } from "@/domain/value-objects/money";

import { getTransactionKind, type TransactionKind } from "./transaction-kind";

import type { Category } from "@/domain/models/category";
import type { Transaction } from "@/domain/models/transaction";
import type { TransactionErrorTranslationKey } from "./transaction-error-message";

export type TransactionFormValues = {
  kind: TransactionKind;
  categoryId: string;
  amount: string;
  description: string;
  date: string;
  notes: string;
};

export type TransactionFormErrors = Partial<
  Record<
    Exclude<keyof TransactionFormValues, "kind">,
    TransactionErrorTranslationKey
  >
>;

export function createInitialTransactionForm(
  date: string = getLocalDate(),
): TransactionFormValues {
  return {
    kind: "expense",
    categoryId: "",
    amount: "",
    description: "",
    date,
    notes: "",
  };
}

export function createEditTransactionForm(
  transaction: Transaction,
  category: Category,
): TransactionFormValues {
  if (transaction.categoryId !== category.id) {
    throw new Error("Transaction category does not match.");
  }

  const cents = toCents(transaction.amount);

  const whole = Math.floor(cents / 100);
  const fraction = cents % 100;

  const amount = `${whole}.${String(fraction).padStart(2, "0")}`;

  return {
    kind: getTransactionKind(category.kind),
    categoryId: transaction.categoryId,
    amount,
    description: transaction.description,
    date: transaction.date,
    notes: transaction.notes ?? "",
  };
}

export function validateTransactionForm(
  values: TransactionFormValues,
): TransactionFormErrors {
  const errors: TransactionFormErrors = {};

  if (!values.categoryId.trim()) {
    errors.categoryId = "transactionForm.errors.categoryRequired";
  }

  const amount = values.amount.trim();

  if (!amount) {
    errors.amount = "transactionForm.errors.amountRequired";
  } else {
    try {
      if (toCents(fromDollars(amount)) <= 0) {
        errors.amount = "transactionForm.errors.amountNotPositive";
      }
    } catch {
      errors.amount = "transactionForm.errors.amountInvalid";
    }
  }

  const description = values.description.trim();

  if (!description) {
    errors.description = "transactionForm.errors.descriptionRequired";
  } else if (description.length > 200) {
    errors.description = "transactionForm.errors.descriptionTooLong";
  }

  if (!isValidCalendarDate(values.date.trim())) {
    errors.date = "transactionForm.errors.dateInvalid";
  }

  if (values.notes.trim().length > 1000) {
    errors.notes = "transactionForm.errors.notesTooLong";
  }

  return errors;
}

export function toCreateTransactionInput(
  values: TransactionFormValues,
): CreateTransactionInput {
  return {
    categoryId: values.categoryId.trim(),
    amount: values.amount.trim(),
    description: values.description.trim(),
    date: values.date.trim(),
    notes: values.notes.trim() || null,
  };
}

export function hasTransactionFormChanges(
  values: TransactionFormValues,
  initial: TransactionFormValues,
): boolean {
  return (
    values.kind !== initial.kind ||
    values.categoryId !== initial.categoryId ||
    values.amount !== initial.amount ||
    values.description !== initial.description ||
    values.date !== initial.date ||
    values.notes !== initial.notes
  );
}
