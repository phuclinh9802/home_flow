import {
    describe,
    expect,
    jest,
    test,
} from "@jest/globals";

import type { AppSettingsRepositoryPort } from "@/application/ports/app-settings-repository";

import type { Clock } from "@/application/ports/runtime";

import type { LanguagePreference } from "@/localization/types";

import {
    LANGUAGE_PREFERENCE_KEY,
    LanguagePreferenceService,
} from "../language-preference.service";

const TIMESTAMP = "2026-12-15T12:00:00.000Z";

function createFixture(
  initialValue: string | null = null,
) {
  let storedValue = initialValue;

  const repository = {
    get: jest.fn<AppSettingsRepositoryPort["get"]>(
      async () => storedValue,
    ),

    set: jest.fn<AppSettingsRepositoryPort["set"]>(
      async (_key, value, _updatedAt) => {
        storedValue = value;
      },
    ),
  };

  const clock = {
    now: jest.fn<Clock["now"]>(
      () => TIMESTAMP,
    ),
  };

  const service = new LanguagePreferenceService(
    repository,
    clock,
  );

  return {
    repository,
    clock,
    service,
  };
}

describe("LanguagePreferenceService", () => {
  test("defaults to system when no preference exists", async () => {
    const { service } = createFixture();

    await expect(
      service.getPreference(),
    ).resolves.toBe("system");
  });

  test.each(["system", "en", "vi"] as const)(
    "restores saved preference %s",
    async (preference) => {
      const { service } = createFixture(preference);

      await expect(
        service.getPreference(),
      ).resolves.toBe(preference);
    },
  );

  test.each(["", "fr", "vi-VN", "invalid"])(
    "defaults to system for invalid stored value %s",
    async (value) => {
      const { service } = createFixture(value);

      await expect(
        service.getPreference(),
      ).resolves.toBe("system");
    },
  );

  test("reads the correct settings key", async () => {
    const { service, repository } = createFixture();

    await service.getPreference();

    expect(repository.get).toHaveBeenCalledWith(
      LANGUAGE_PREFERENCE_KEY,
    );
  });

  test("does not write during preference reads", async () => {
    const { service, repository, clock } =
      createFixture("invalid");

    await service.getPreference();

    expect(repository.set).not.toHaveBeenCalled();
    expect(clock.now).not.toHaveBeenCalled();
  });

  test.each(["system", "en", "vi"] as const)(
    "persists preference %s with a timestamp",
    async (preference) => {
      const { service, repository, clock } =
        createFixture();

      await service.setPreference(preference);

      expect(clock.now).toHaveBeenCalledTimes(1);

      expect(repository.set).toHaveBeenCalledWith(
        LANGUAGE_PREFERENCE_KEY,
        preference,
        TIMESTAMP,
      );
    },
  );

  test("returns the newly saved preference", async () => {
    const { service } = createFixture("en");

    await service.setPreference("vi");

    await expect(
      service.getPreference(),
    ).resolves.toBe("vi");
  });

  test("supports repeated preference changes", async () => {
    const { service } = createFixture();

    await service.setPreference("vi");
    await service.setPreference("en");
    await service.setPreference("system");

    await expect(
      service.getPreference(),
    ).resolves.toBe("system");
  });

  test("rejects invalid preferences before writing", async () => {
    const { service, repository, clock } =
      createFixture();

    const invalid =
      "fr" as LanguagePreference;

    await expect(
      service.setPreference(invalid),
    ).rejects.toThrow("Invalid language preference.");

    expect(repository.set).not.toHaveBeenCalled();
    expect(clock.now).not.toHaveBeenCalled();
  });

  test("propagates repository read failures", async () => {
    const { service, repository } = createFixture();

    repository.get.mockRejectedValueOnce(
      new Error("Database read failed"),
    );

    await expect(
      service.getPreference(),
    ).rejects.toThrow("Database read failed");
  });

  test("propagates repository write failures", async () => {
    const { service, repository } = createFixture();

    repository.set.mockRejectedValueOnce(
      new Error("Database write failed"),
    );

    await expect(
      service.setPreference("vi"),
    ).rejects.toThrow("Database write failed");
  });

  test("preserves previous preference after failed write", async () => {
    const { service, repository } =
      createFixture("en");

    repository.set.mockRejectedValueOnce(
      new Error("Database write failed"),
    );

    await expect(
      service.setPreference("vi"),
    ).rejects.toThrow("Database write failed");

    await expect(
      service.getPreference(),
    ).resolves.toBe("en");
  });

  test("restores preference in a new service instance", async () => {
    const { service, repository, clock } =
      createFixture();

    await service.setPreference("vi");

    const recreatedService =
      new LanguagePreferenceService(
        repository,
        clock,
      );

    await expect(
      recreatedService.getPreference(),
    ).resolves.toBe("vi");
  });
});