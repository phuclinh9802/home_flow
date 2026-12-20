import { describe, expect, test } from "@jest/globals";

import { createLocalizationInstance } from "../config";
import type { TranslationKey } from "../translation-keys";

describe("Translation key type safety", () => {
  test("accepts valid translation keys", () => {
    const key: TranslationKey = "finance.cashInflow";

    expect(key).toBe("finance.cashInflow");
  });

  test("enforces valid dictionary leaf keys", () => {
    const verifyKeys = () => {
      // @ts-expect-error Unknown translation key
      const invalid: TranslationKey = "finance.cashInflwo";

      // @ts-expect-error Parent object is not a leaf key
      const parent: TranslationKey = "finance";

      return [invalid, parent];
    };

    expect(typeof verifyKeys).toBe("function");
  });

  test("enforces i18next translation key types", async () => {
    const instance = await createLocalizationInstance();

    const verifyKeys = () => {
      instance.t("common.save");

      // @ts-expect-error Unknown translation key
      instance.t("common.invalidKey");
    };

    expect(typeof verifyKeys).toBe("function");
  });
});