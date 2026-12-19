export type PropertyErrorCode =
  | "NAME_REQUIRED"
  | "NAME_TOO_LONG"
  | "ADDRESS_REQUIRED"
  | "ADDRESS_TOO_LONG"
  | "INVALID_PURCHASE_PRICE"
  | "NEGATIVE_PURCHASE_PRICE"
  | "INVALID_PURCHASE_DATE"
  | "PROPERTY_NOT_FOUND";

export class PropertyError extends Error {
  constructor(
    public readonly code: PropertyErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "PropertyError";
  }
}
