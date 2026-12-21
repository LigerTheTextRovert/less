export interface AppUsageSummary {
  packageName: string;
  totalTimeInForegroundMs: number;
  lastTimeUsedMs: number;
}

export interface UsageModuleContract {
  hasUsagePermission(): Promise<boolean>;
  openUsageSettings(): Promise<void>;
  getDailyUsage(startMs: number, endMs: number): Promise<AppUsageSummary[]>;
}
