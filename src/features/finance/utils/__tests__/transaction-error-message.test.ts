import { describe, expect, it } from "@jest/globals";

import {
    TransactionError,
    type TransactionErrorCode,
} from "@/application/errors/transaction-error";

import {
    getTransactionErrorTranslationKey,
    type TransactionErrorTranslationKey,
} from "../transaction-error-message";

describe("getTransactionErrorTranslationKey", () => {
  const cases: [TransactionErrorCode, TransactionErrorTranslationKey][] = [
    ["PROPERTY_NOT_FOUND", "transactionForm.errors.propertyNotFound"],
    ["CATEGORY_NOT_FOUND", "transactionForm.errors.categoryNotFound"],
    ["TRANSACTION_NOT_FOUND", "transactionForm.errors.transactionNotFound"],
    ["CATEGORY_REQUIRED", "transactionForm.errors.categoryRequired"],
    ["AMOUNT_REQUIRED", "transactionForm.errors.amountRequired"],
    ["INVALID_AMOUNT", "transactionForm.errors.amountInvalid"],
    ["NON_POSITIVE_AMOUNT", "transactionForm.errors.amountNotPositive"],
    ["INVALID_DATE", "transactionForm.errors.dateInvalid"],
    ["DESCRIPTION_REQUIRED", "transactionForm.errors.descriptionRequired"],
    ["DESCRIPTION_TOO_LONG", "transactionForm.errors.descriptionTooLong"],
    ["NOTES_TOO_LONG", "transactionForm.errors.notesTooLong"],
  ];

  it.each(cases)(
    "maps %s consistently across create and edit",
    (code, expectedKey) => {
      const error = new TransactionError(code, "Internal diagnostic message");

      expect(getTransactionErrorTranslationKey(error, "create")).toBe(
        expectedKey,
      );

      expect(getTransactionErrorTranslationKey(error, "edit")).toBe(
        expectedKey,
      );
    },
  );

  it.each([
    new Error("Database failure"),
    null,
    undefined,
    "Unexpected error",
    123,
  ])("uses safe fallback keys for unknown errors: %j", (error) => {
    expect(getTransactionErrorTranslationKey(error, "create")).toBe(
      "transactionForm.errors.saveFailed",
    );

    expect(getTransactionErrorTranslationKey(error, "edit")).toBe(
      "transactionForm.errors.updateFailed",
    );
  });

  it("does not depend on diagnostic message wording", () => {
    const first = new TransactionError("INVALID_AMOUNT", "First diagnostic");

    const second = new TransactionError(
      "INVALID_AMOUNT",
      "Different diagnostic",
    );

    expect(getTransactionErrorTranslationKey(first, "create")).toBe(
      getTransactionErrorTranslationKey(second, "create"),
    );
  });

  it("does not mistake generic English messages for structured errors", () => {
    const error = new Error("Category is required.");

    expect(getTransactionErrorTranslationKey(error, "create")).toBe(
      "transactionForm.errors.saveFailed",
    );
  });
});
