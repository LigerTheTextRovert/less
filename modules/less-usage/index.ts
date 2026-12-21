import { requireOptionalNativeModule } from "expo-modules-core";

export interface NativeAppUsage {
  packageName: string;
  totalTimeInForegroundMs: number;
  lastTimeUsedMs: number;
}

interface LessUsageNativeModule {
  hasUsagePermission(): Promise<boolean>;
  openUsageSettings(): Promise<boolean>;
  getUsageStats(startMs: number, endMs: number): Promise<NativeAppUsage[]>;
}

export const LessUsageNative =
  requireOptionalNativeModule<LessUsageNativeModule>("LessUsage");
