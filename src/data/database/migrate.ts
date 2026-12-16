
import type { SQLiteDatabase } from "expo-sqlite";

import { initialSchema } from "./migrations/001-initial-schema";
import { seedCategories } from "./migrations/002-seed-categories";
import { appSettingsSchema } from "./migrations/003-app-settings";
type Migration = {
    readonly version: number;
    readonly name: string;
    readonly sql: string;
};

const migrations: readonly Migration[] = [
    {
        version: 1,
        name: "initial-financial-schema",
        sql: initialSchema,
    },
    {
        version: 2,
        name: "seed-default-categories",
        sql: seedCategories,
    },
    {
        version: 3,
        name: "create-app-settings",
        sql: appSettingsSchema,
    },
];
export const DATABASE_VERSION =
    migrations[migrations.length - 1]?.version ?? 0;

export async function migrateDatabase(
    db: SQLiteDatabase,
): Promise<void> {
    await db.execAsync("PRAGMA journal_mode = WAL;");
    await db.execAsync("PRAGMA foreign_keys = ON;");

    const result = await db.getFirstAsync<{
        user_version: number;
    }>("PRAGMA user_version;");

    if (!result) {
        throw new Error("Unable to determine database version.");
    }

    let currentVersion = result.user_version;

    if (currentVersion > DATABASE_VERSION) {
        throw new Error(
            `Unsupported database version: ${currentVersion}. ` +
            `Expected version ${DATABASE_VERSION} or lower.`,
        );
    }

    for (const migration of migrations) {
        if (migration.version <= currentVersion) {
            continue;
        }

        if (migration.version !== currentVersion + 1) {
            throw new Error(
                `Missing migration after version ${currentVersion}.`,
            );
        }

        await db.execAsync("BEGIN IMMEDIATE;");

        try {
            await db.execAsync(migration.sql);

            await db.execAsync(
                `PRAGMA user_version = ${migration.version};`,
            );

            await db.execAsync("COMMIT;");
        } catch (error) {
            await db.execAsync("ROLLBACK;");
            throw error;
        }

        currentVersion = migration.version;

        if (__DEV__) {
            console.log(
                `[HomeFlow] Applied migration ${migration.version}: ` +
                migration.name,
            );
        }
    }
}
