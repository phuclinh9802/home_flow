import { describe, expect, it } from "@jest/globals";

import {
    PropertyError,
    type PropertyErrorCode,
} from "@/application/errors/property-error";

import {
    getPropertyErrorTranslationKey,
    type PropertyErrorTranslationKey,
} from "../property-error-message";

const cases = [
  ["NAME_REQUIRED", "property.errors.nameRequired"],
  ["NAME_TOO_LONG", "property.errors.nameTooLong"],
  ["ADDRESS_REQUIRED", "property.errors.addressRequired"],
  ["ADDRESS_TOO_LONG", "property.errors.addressTooLong"],
  ["INVALID_PURCHASE_PRICE", "property.errors.invalidPurchasePrice"],
  ["NEGATIVE_PURCHASE_PRICE", "property.errors.negativePurchasePrice"],
  ["INVALID_PURCHASE_DATE", "property.errors.invalidPurchaseDate"],
  ["PROPERTY_NOT_FOUND", "property.errors.propertyNotFound"],
] as const satisfies readonly (readonly [
  PropertyErrorCode,
  PropertyErrorTranslationKey,
])[];

describe("getPropertyErrorTranslationKey", () => {
  it.each(cases)("maps %s to %s", (code, expected) => {
    const error = new PropertyError(code, "Diagnostic message");

    expect(getPropertyErrorTranslationKey(error, "create")).toBe(expected);

    expect(getPropertyErrorTranslationKey(error, "update")).toBe(expected);
  });

  it("uses the create fallback for unknown errors", () => {
    expect(
      getPropertyErrorTranslationKey(new Error("Database failure"), "create"),
    ).toBe("property.errors.saveFailed");
  });

  it("uses the update fallback for unknown errors", () => {
    expect(
      getPropertyErrorTranslationKey(new Error("Database failure"), "update"),
    ).toBe("property.errors.updateFailed");
  });

  it.each([null, undefined, "Unexpected error", 123])(
    "handles non-Error values: %s",
    (error) => {
      expect(getPropertyErrorTranslationKey(error, "create")).toBe(
        "property.errors.saveFailed",
      );

      expect(getPropertyErrorTranslationKey(error, "update")).toBe(
        "property.errors.updateFailed",
      );
    },
  );

  it("does not depend on English diagnostic messages", () => {
    const error = new PropertyError("NAME_REQUIRED", "Any diagnostic message");

    expect(getPropertyErrorTranslationKey(error, "create")).toBe(
      "property.errors.nameRequired",
    );
  });
});
