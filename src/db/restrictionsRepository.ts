import type { AppRestrictionRule, RestrictionMode } from "@/lib/schemas";
import { getDatabase } from "./database";

interface RestrictionRow {
  package_name: string;
  mode: RestrictionMode;
  daily_limit_minutes: number | null;
  warning_minutes_before_limit: number;
  updated_at: number;
}

export async function listRestrictionRules(): Promise<AppRestrictionRule[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<RestrictionRow>(
    "SELECT package_name, mode, daily_limit_minutes, warning_minutes_before_limit, updated_at FROM restriction_rules",
  );
  return rows.map((row) => ({
    packageName: row.package_name,
    mode: row.mode,
    dailyLimitMinutes: row.daily_limit_minutes,
    warningMinutesBeforeLimit: row.warning_minutes_before_limit,
    updatedAt: row.updated_at,
  }));
}

export async function upsertRestrictionRule(rule: AppRestrictionRule): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT OR REPLACE INTO restriction_rules (
      package_name,
      mode,
      daily_limit_minutes,
      warning_minutes_before_limit,
      updated_at
    ) VALUES (?, ?, ?, ?, ?)`,
    rule.packageName,
    rule.mode,
    rule.dailyLimitMinutes,
    rule.warningMinutesBeforeLimit,
    rule.updatedAt,
  );
}

export async function deleteRestrictionRule(packageName: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    "DELETE FROM restriction_rules WHERE package_name = ?",
    packageName,
  );
}
