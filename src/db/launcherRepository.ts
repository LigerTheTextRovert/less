import type { FavoriteApp } from "@/features/launcher/types";
import { DisplayPreferencesSchema, type DisplayPreferences } from "@/lib/schemas";
import { getDatabase } from "./database";

const PREFS_KEY = "display_preferences";

interface FavoriteRow {
  package_name: string;
  label: string;
  custom_label: string | null;
  position: number;
  added_at: number;
}

interface HiddenRow {
  package_name: string;
}

interface PreferenceRow {
  value: string;
}

export async function listFavorites(): Promise<FavoriteApp[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<FavoriteRow>(
    "SELECT package_name, label, custom_label, position, added_at FROM favorites ORDER BY position ASC, added_at ASC",
  );
  return rows.map((row) => ({
    packageName: row.package_name,
    label: row.label,
    customLabel: row.custom_label,
    position: row.position,
    addedAt: row.added_at,
  }));
}

export async function addFavorite(packageName: string, label: string): Promise<void> {
  const db = await getDatabase();
  const maxRow = await db.getFirstAsync<{ max_pos: number | null }>(
    "SELECT MAX(position) AS max_pos FROM favorites",
  );
  const nextPosition = (maxRow?.max_pos ?? -1) + 1;

  await db.runAsync(
    `INSERT INTO favorites (package_name, label, custom_label, position, added_at)
     VALUES (?, ?, NULL, ?, ?)
     ON CONFLICT(package_name) DO UPDATE SET label = excluded.label`,
    packageName,
    label,
    nextPosition,
    Date.now(),
  );
}

export async function removeFavorite(packageName: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync("DELETE FROM favorites WHERE package_name = ?", packageName);
}

export async function listHiddenPackages(): Promise<string[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<HiddenRow>("SELECT package_name FROM hidden_apps");
  return rows.map((r) => r.package_name);
}

export async function hidePackage(packageName: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    "INSERT OR REPLACE INTO hidden_apps (package_name, hidden_at) VALUES (?, ?)",
    packageName,
    Date.now(),
  );
  await db.runAsync("DELETE FROM favorites WHERE package_name = ?", packageName);
}

export async function unhidePackage(packageName: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync("DELETE FROM hidden_apps WHERE package_name = ?", packageName);
}

export async function loadDisplayPreferences(): Promise<DisplayPreferences> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<PreferenceRow>(
    "SELECT value FROM preferences WHERE key = ?",
    PREFS_KEY,
  );
  if (!row) {
    return DisplayPreferencesSchema.parse({});
  }
  try {
    const parsed = JSON.parse(row.value) as unknown;
    const result = DisplayPreferencesSchema.safeParse(parsed);
    return result.success ? result.data : DisplayPreferencesSchema.parse({});
  } catch {
    return DisplayPreferencesSchema.parse({});
  }
}

export async function saveDisplayPreferences(prefs: DisplayPreferences): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    "INSERT OR REPLACE INTO preferences (key, value) VALUES (?, ?)",
    PREFS_KEY,
    JSON.stringify(prefs),
  );
}
