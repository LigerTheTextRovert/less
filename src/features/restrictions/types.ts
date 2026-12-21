import type { AppRestrictionRule } from "@/lib/schemas";

export interface GuardStatus {
  isRunning: boolean;
  hasOverlayPermission: boolean;
  hasUsagePermission: boolean;
  isIgnoringBatteryOptimizations: boolean;
  activeLayer: "launcher_only" | "usage_overlay_guard";
}

export interface RestrictionsModuleContract {
  syncRules(rules: AppRestrictionRule[]): Promise<void>;
  getGuardStatus(): Promise<GuardStatus>;
  startGuard(): Promise<void>;
  stopGuard(): Promise<void>;
  openOverlaySettings(): Promise<void>;
  openBatteryOptimizationSettings(): Promise<void>;
}
