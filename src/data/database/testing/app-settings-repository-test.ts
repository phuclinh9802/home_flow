import { openDatabaseAsync } from "expo-sqlite";

import { AppSettingsRepository } from "@/data/repositories/app-settings.repository";

import { DATABASE_VERSION, migrateDatabase } from "../migrate";
import { initialSchema } from "../migrations/001-initial-schema";
import { seedCategories } from "../migrations/002-seed-categories";

import { LANGUAGE_PREFERENCE_KEY } from "@/application/services/language-preference.service";

function assert(
    condition: boolean,
    name: string,
): void {
    if (!condition) {
        throw new Error(`[FAIL] ${name}`);
    }

    console.log(`[PASS] ${name}`);
}

export async function runAppSettingsRepositoryTest():
    Promise<void> {
    const db = await openDatabaseAsync(":memory:", {
        useNewConnection: true,
    });

    const timestamp = "2026-12-15T00:00:00.000Z";
    const updatedAt = "2026-12-16T00:00:00.000Z";
    const key = LANGUAGE_PREFERENCE_KEY;

    try {
        // Simulate an existing version 2 database.
        await db.execAsync("PRAGMA foreign_keys = ON;");
        await db.execAsync(initialSchema);
        await db.execAsync(seedCategories);
        await db.execAsync("PRAGMA user_version = 2;");

        await db.runAsync(
            `INSERT INTO properties (
         id, name, address, created_at, updated_at
       ) VALUES (?, ?, ?, ?, ?);`,
            [
                "migration-property",
                "Migration Test",
                "Test Address",
                timestamp,
                timestamp,
            ],
        );

        await db.runAsync(
            `INSERT INTO transactions (
         id,
         property_id,
         category_id,
         amount_cents,
         date,
         description,
         created_at,
         updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
            [
                "migration-transaction",
                "migration-property",
                "electricity",
                12386,
                "2026-12-15",
                "Migration test expense",
                timestamp,
                timestamp,
            ],
        );

        await migrateDatabase(db);

        const version = await db.getFirstAsync<{
            user_version: number;
        }>("PRAGMA user_version;");

        assert(
            version?.user_version === DATABASE_VERSION &&
            DATABASE_VERSION === 3,
            "AS-001 Upgrade from schema v2 to v3",
        );

        const property = await db.getFirstAsync<{
            name: string;
        }>(
            "SELECT name FROM properties WHERE id = ?;",
            ["migration-property"],
        );

        assert(
            property?.name === "Migration Test",
            "AS-002 Existing property preserved",
        );

        const transaction = await db.getFirstAsync<{
            amount_cents: number;
        }>(
            `SELECT amount_cents
       FROM transactions
       WHERE id = ?;`,
            ["migration-transaction"],
        );

        assert(
            transaction?.amount_cents === 12386,
            "AS-003 Existing transaction preserved",
        );

        const categories = await db.getFirstAsync<{
            count: number;
        }>("SELECT COUNT(*) AS count FROM categories;");

        assert(
            categories?.count === 18,
            "AS-004 Existing categories preserved",
        );

        const repository = new AppSettingsRepository(db);

        assert(
            (await repository.get(key)) === null,
            "AS-005 Missing setting returns null",
        );

        await repository.set(key, "vi", timestamp);

        assert(
            (await repository.get(key)) === "vi",
            "AS-006 Insert Vietnamese preference",
        );

        await repository.set(key, "en", updatedAt);

        assert(
            (await repository.get(key)) === "en",
            "AS-007 Update English preference",
        );

        const setting = await db.getFirstAsync<{
            updated_at: string;
        }>(
            `SELECT updated_at
       FROM app_settings
       WHERE key = ?;`,
            [key],
        );

        assert(
            setting?.updated_at === updatedAt,
            "AS-008 Update timestamp preserved",
        );

        const count = await db.getFirstAsync<{
            count: number;
        }>(
            `SELECT COUNT(*) AS count
       FROM app_settings
       WHERE key = ?;`,
            [key],
        );

        assert(
            count?.count === 1,
            "AS-009 Upsert prevents duplicate records",
        );

        await repository.set(key, "system", updatedAt);

        assert(
            (await repository.get(key)) === "system",
            "AS-010 Restore device preference",
        );

        await migrateDatabase(db);

        assert(
            (await repository.get(key)) === "system",
            "AS-011 Repeated migration preserves settings",
        );

        const anotherRepository =
            new AppSettingsRepository(db);

        assert(
            (await anotherRepository.get(key)) === "system",
            "AS-012 Preference survives repository recreation",
        );

        console.log(
            "[HomeFlow] App settings tests: 12/12 passed",
        );
    } finally {
        await db.closeAsync();
    }
}