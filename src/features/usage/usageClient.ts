import { LessUsageNative } from "../../../modules/less-usage";
import type { AppUsageSummary, UsageModuleContract } from "./types";

class NativeUsageClient implements UsageModuleContract {
  async hasUsagePermission(): Promise<boolean> {
    if (!LessUsageNative) return false;
    return LessUsageNative.hasUsagePermission();
  }

  async openUsageSettings(): Promise<void> {
    if (!LessUsageNative) return;
    await LessUsageNative.openUsageSettings();
  }

  async getDailyUsage(startMs: number, endMs: number): Promise<AppUsageSummary[]> {
    if (!LessUsageNative) return [];
    return LessUsageNative.getUsageStats(startMs, endMs);
  }
}

export const usageClient: UsageModuleContract = new NativeUsageClient();
export const isNativeUsageAvailable = LessUsageNative !== null;
