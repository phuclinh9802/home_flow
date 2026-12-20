import {
    TransactionError,
    type TransactionErrorCode,
} from "@/application/errors/transaction-error";

import type { en } from "@/localization/resources/en";

export type TransactionErrorTranslationKey =
  `transactionForm.errors.${keyof typeof en.transactionForm.errors}`;

const ERROR_KEYS = {
  PROPERTY_NOT_FOUND: "transactionForm.errors.propertyNotFound",

  CATEGORY_NOT_FOUND: "transactionForm.errors.categoryNotFound",

  TRANSACTION_NOT_FOUND: "transactionForm.errors.transactionNotFound",

  CATEGORY_REQUIRED: "transactionForm.errors.categoryRequired",

  AMOUNT_REQUIRED: "transactionForm.errors.amountRequired",

  INVALID_AMOUNT: "transactionForm.errors.amountInvalid",

  NON_POSITIVE_AMOUNT: "transactionForm.errors.amountNotPositive",

  INVALID_DATE: "transactionForm.errors.dateInvalid",

  DESCRIPTION_REQUIRED: "transactionForm.errors.descriptionRequired",

  DESCRIPTION_TOO_LONG: "transactionForm.errors.descriptionTooLong",

  NOTES_TOO_LONG: "transactionForm.errors.notesTooLong",
} as const satisfies Record<
  TransactionErrorCode,
  TransactionErrorTranslationKey
>;

export function getTransactionErrorTranslationKey(
  error: unknown,
  operation: "create" | "edit",
): TransactionErrorTranslationKey {
  if (error instanceof TransactionError) {
    return ERROR_KEYS[error.code];
  }

  return operation === "edit"
    ? "transactionForm.errors.updateFailed"
    : "transactionForm.errors.saveFailed";
}
