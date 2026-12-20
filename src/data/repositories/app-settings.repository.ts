import type { SQLiteDatabase } from "expo-sqlite";

import type { AppSettingsRepositoryPort } from "@/application/ports/app-settings-repository";

export class AppSettingsRepository
  implements AppSettingsRepositoryPort
{
  constructor(
    private readonly db: SQLiteDatabase,
  ) {}

  async get(key: string): Promise<string | null> {
    const row = await this.db.getFirstAsync<{
      value: string;
    }>(
      `SELECT value
       FROM app_settings
       WHERE key = ?;`,
      [key],
    );

    return row?.value ?? null;
  }

  async set(
    key: string,
    value: string,
    updatedAt: string,
  ): Promise<void> {
    const result = await this.db.runAsync(
      `INSERT INTO app_settings (
         key,
         value,
         updated_at
       ) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET
         value = excluded.value,
         updated_at = excluded.updated_at;`,
      [key, value, updatedAt],
    );

    if (result.changes !== 1) {
      throw new Error(
        `Unable to save application setting: ${key}`,
      );
    }
  }
}