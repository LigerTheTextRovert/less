import { requireOptionalNativeModule } from "expo-modules-core";

export interface NativeInstalledApp {
  packageName: string;
  label: string;
  isSystemApp: boolean;
}

interface LessLauncherNativeModule {
  getInstalledApps(): Promise<NativeInstalledApp[]>;
  launchApp(packageName: string): Promise<boolean>;
  isDefaultLauncher(): Promise<boolean>;
  requestDefaultLauncher(): Promise<boolean>;
  openAppInfo(packageName: string): Promise<boolean>;
  openClock(): Promise<boolean>;
  openCalendar(): Promise<boolean>;
}

export const LessLauncherNative =
  requireOptionalNativeModule<LessLauncherNativeModule>("LessLauncher");
