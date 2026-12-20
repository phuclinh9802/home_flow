import {
    describe,
    expect,
    jest,
    test,
} from "@jest/globals";

import type { LanguagePreferenceService } from "@/application/services/language-preference.service";

import { changeLanguagePreference } from "../change-language-preference";

import {
    initializeLocalization,
    prepareLocalizationSession,
} from "../initialize-localization";

import type { LanguagePreference } from "../types";

function createService(
  initialPreference: LanguagePreference = "system",
) {
  let preference = initialPreference;

  return {
    getPreference: jest.fn<
      LanguagePreferenceService["getPreference"]
    >(async () => preference),

    setPreference: jest.fn<
      LanguagePreferenceService["setPreference"]
    >(async (next) => {
      preference = next;
    }),
  };
}

describe("Localization initialization", () => {
  test("follows Vietnamese device language", async () => {
    const service = createService();

    const session = await initializeLocalization(
      service,
      ["vi-VN"],
    );

    expect(session.preference).toBe("system");
    expect(session.language).toBe("vi");
    expect(session.instance.t("common.save")).toBe("Lưu");
  });

  test("follows English device language", async () => {
    const service = createService();

    const session = await initializeLocalization(
      service,
      ["en-US"],
    );

    expect(session.language).toBe("en");
  });

  test("falls back for unsupported device language", async () => {
    const session = await initializeLocalization(
      createService(),
      ["ja-JP"],
    );

    expect(session.language).toBe("en");
  });

  test("restores explicit Vietnamese preference", async () => {
    const session = await initializeLocalization(
      createService("vi"),
      ["en-US"],
    );

    expect(session.preference).toBe("vi");
    expect(session.language).toBe("vi");
  });

  test("restores explicit English preference", async () => {
    const session = await initializeLocalization(
      createService("en"),
      ["vi-VN"],
    );

    expect(session.language).toBe("en");
  });

  test("does not write preferences during initialization", async () => {
    const service = createService();

    await initializeLocalization(service, ["vi-VN"]);

    expect(service.setPreference).not.toHaveBeenCalled();
  });

  test("propagates initialization read failures", async () => {
    const service = createService();

    service.getPreference.mockRejectedValueOnce(
      new Error("Read failed"),
    );

    await expect(
      initializeLocalization(service, ["en-US"]),
    ).rejects.toThrow("Read failed");
  });
});

describe("Language preference changes", () => {
  test("prepares and persists Vietnamese", async () => {
    const service = createService("en");

    const current = await initializeLocalization(
      service,
      ["en-US"],
    );

    const next = await changeLanguagePreference(
      service,
      current,
      "vi",
      ["en-US"],
    );

    expect(next.preference).toBe("vi");
    expect(next.language).toBe("vi");
    expect(next.instance.t("common.save")).toBe("Lưu");

    expect(service.setPreference)
      .toHaveBeenCalledWith("vi");
  });

  test("preserves the previous translation instance", async () => {
    const current = await prepareLocalizationSession(
      "en",
      ["en-US"],
    );

    const next = await changeLanguagePreference(
      createService("en"),
      current,
      "vi",
      ["en-US"],
    );

    expect(current.instance).not.toBe(next.instance);

    expect(current.instance.t("common.save"))
      .toBe("Save");

    expect(next.instance.t("common.save"))
      .toBe("Lưu");
  });

  test("does not write an unchanged preference", async () => {
    const service = createService("en");

    const current = await initializeLocalization(
      service,
      ["en-US"],
    );

    const next = await changeLanguagePreference(
      service,
      current,
      "en",
      ["en-US"],
    );

    expect(next).toBe(current);
    expect(service.setPreference).not.toHaveBeenCalled();
  });

  test("restores device language when selecting system", async () => {
    const service = createService("en");

    const current = await initializeLocalization(
      service,
      ["vi-VN"],
    );

    const next = await changeLanguagePreference(
      service,
      current,
      "system",
      ["vi-VN"],
    );

    expect(next.preference).toBe("system");
    expect(next.language).toBe("vi");
  });

  test("preserves current language after a failed save", async () => {
    const service = createService("en");

    const current = await initializeLocalization(
      service,
      ["en-US"],
    );

    service.setPreference.mockRejectedValueOnce(
      new Error("Write failed"),
    );

    await expect(
      changeLanguagePreference(
        service,
        current,
        "vi",
        ["en-US"],
      ),
    ).rejects.toThrow("Write failed");

    expect(current.preference).toBe("en");
    expect(current.language).toBe("en");

    expect(current.instance.t("common.save"))
      .toBe("Save");
  });

  test("restores a changed preference on initialization", async () => {
    const service = createService("en");

    const current = await initializeLocalization(
      service,
      ["en-US"],
    );

    await changeLanguagePreference(
      service,
      current,
      "vi",
      ["en-US"],
    );

    const restored = await initializeLocalization(
      service,
      ["en-US"],
    );

    expect(restored.preference).toBe("vi");
    expect(restored.language).toBe("vi");
  });

  test("rejects invalid preferences before saving", async () => {
    const service = createService("en");

    const current = await initializeLocalization(
      service,
      ["en-US"],
    );

    await expect(
      changeLanguagePreference(
        service,
        current,
        "fr" as LanguagePreference,
        ["en-US"],
      ),
    ).rejects.toThrow("Invalid language preference.");

    expect(service.setPreference).not.toHaveBeenCalled();
  });
});