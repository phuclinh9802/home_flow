
import type { SQLiteDatabase } from "expo-sqlite";

import {
    DATABASE_VERSION,
    migrateDatabase,
} from "./migrate";

export const DATABASE_NAME = "homeflow.db";

export async function initializeDatabase(
    db: SQLiteDatabase,
): Promise<void> {
    await migrateDatabase(db);

    const version = await db.getFirstAsync<{
        user_version: number;
    }>("PRAGMA user_version;");

    if (version?.user_version !== DATABASE_VERSION) {
        throw new Error(
            "Database schema version verification failed.",
        );
    }

    const foreignKeys = await db.getFirstAsync<{
        foreign_keys: number;
    }>("PRAGMA foreign_keys;");

    if (foreignKeys?.foreign_keys !== 1) {
        throw new Error(
            "Database foreign key enforcement is disabled.",
        );
    }

    if (__DEV__) {
        const categoryCount = await db.getFirstAsync<{
            count: number;
        }>("SELECT COUNT(*) AS count FROM categories;");

        console.log(
            "[HomeFlow] Categories:",
            categoryCount?.count ?? 0,
        );
        const tables = await db.getAllAsync<{
            name: string;
        }>(`
      SELECT name
      FROM sqlite_master
      WHERE type = 'table'
        AND name NOT LIKE 'sqlite_%'
      ORDER BY name;
    `);

        console.log("[HomeFlow] Database initialized");
        console.log("[HomeFlow] Version:", version.user_version);
        console.log("[HomeFlow] Foreign keys: enabled");
        console.log(
            "[HomeFlow] Tables:",
            tables.map((table) => table.name),
        );
    }
}
