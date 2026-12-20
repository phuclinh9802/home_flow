export type TransactionErrorCode =
  | "PROPERTY_NOT_FOUND"
  | "CATEGORY_NOT_FOUND"
  | "TRANSACTION_NOT_FOUND"
  | "CATEGORY_REQUIRED"
  | "AMOUNT_REQUIRED"
  | "INVALID_AMOUNT"
  | "NON_POSITIVE_AMOUNT"
  | "INVALID_DATE"
  | "DESCRIPTION_REQUIRED"
  | "DESCRIPTION_TOO_LONG"
  | "NOTES_TOO_LONG";

export class TransactionError extends Error {
  constructor(
    public readonly code: TransactionErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "TransactionError";
  }
}
