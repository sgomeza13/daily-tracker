import { drizzle, type ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";
import { migrate } from "drizzle-orm/expo-sqlite/migrator";
import { openDatabaseSync } from "expo-sqlite";

import migrations from "../../drizzle/migrations";

let ready: Promise<ExpoSQLiteDatabase> | null = null;

/** Lazily opens the database and applies pending migrations exactly once. */
export function getDb(): Promise<ExpoSQLiteDatabase> {
  if (!ready) {
    const expo = openDatabaseSync("daily-tracker.db");
    expo.execSync("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
    const db = drizzle(expo);
    ready = migrate(db, migrations).then(() => db);
  }
  return ready;
}
