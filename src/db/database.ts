import * as SQLite from "expo-sqlite";

const DB_NAME = "less.db";

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) {
    return dbInstance;
  }

  const db = await SQLite.openDatabaseAsync(DB_NAME);
  await migrate(db);
  dbInstance = db;
  return db;
}

async function migrate(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS favorites (
      package_name TEXT PRIMARY KEY NOT NULL,
      label TEXT NOT NULL,
      custom_label TEXT,
      position INTEGER NOT NULL,
      added_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hidden_apps (
      package_name TEXT PRIMARY KEY NOT NULL,
      hidden_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS preferences (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS restriction_rules (
      package_name TEXT PRIMARY KEY NOT NULL,
      mode TEXT NOT NULL CHECK (mode IN ('allowlisted', 'limited', 'blocked')),
      daily_limit_minutes INTEGER,
      warning_minutes_before_limit INTEGER NOT NULL DEFAULT 5,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS daily_usage_snapshots (
      date_key TEXT NOT NULL,
      package_name TEXT NOT NULL,
      total_ms INTEGER NOT NULL,
      last_time_used_ms INTEGER NOT NULL,
      PRIMARY KEY (date_key, package_name)
    );
  `);
}
