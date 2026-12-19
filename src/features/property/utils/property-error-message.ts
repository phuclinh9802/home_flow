import {
    PropertyError,
    type PropertyErrorCode,
} from "@/application/errors/property-error";

import type { en } from "@/localization/resources/en";

export type PropertyErrorTranslationKey =
  `property.errors.${keyof typeof en.property.errors}`;

const ERROR_TRANSLATION_KEYS = {
  NAME_REQUIRED: "property.errors.nameRequired",
  NAME_TOO_LONG: "property.errors.nameTooLong",
  ADDRESS_REQUIRED: "property.errors.addressRequired",
  ADDRESS_TOO_LONG: "property.errors.addressTooLong",
  INVALID_PURCHASE_PRICE: "property.errors.invalidPurchasePrice",
  NEGATIVE_PURCHASE_PRICE: "property.errors.negativePurchasePrice",
  INVALID_PURCHASE_DATE: "property.errors.invalidPurchaseDate",
  PROPERTY_NOT_FOUND: "property.errors.propertyNotFound",
} as const satisfies Record<PropertyErrorCode, PropertyErrorTranslationKey>;

export function getPropertyErrorTranslationKey(
  error: unknown,
  operation: "create" | "update",
): PropertyErrorTranslationKey {
  if (error instanceof PropertyError) {
    return ERROR_TRANSLATION_KEYS[error.code];
  }

  return operation === "create"
    ? "property.errors.saveFailed"
    : "property.errors.updateFailed";
}
