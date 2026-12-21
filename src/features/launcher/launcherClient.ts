import { LessLauncherNative } from "../../../modules/less-launcher";
import type { InstalledApp, LauncherModuleContract } from "./types";

class NativeLauncherClient implements LauncherModuleContract {
  async getInstalledApps(): Promise<InstalledApp[]> {
    if (!LessLauncherNative) return [];
    return LessLauncherNative.getInstalledApps();
  }

  async launchApp(packageName: string): Promise<boolean> {
    if (!LessLauncherNative) return false;
    return LessLauncherNative.launchApp(packageName);
  }

  async isDefaultLauncher(): Promise<boolean> {
    if (!LessLauncherNative) return false;
    return LessLauncherNative.isDefaultLauncher();
  }

  async requestDefaultLauncher(): Promise<boolean> {
    if (!LessLauncherNative) return false;
    return LessLauncherNative.requestDefaultLauncher();
  }

  async openAppInfo(packageName: string): Promise<boolean> {
    if (!LessLauncherNative) return false;
    return LessLauncherNative.openAppInfo(packageName);
  }

  async openClock(): Promise<boolean> {
    if (!LessLauncherNative) return false;
    return LessLauncherNative.openClock();
  }

  async openCalendar(): Promise<boolean> {
    if (!LessLauncherNative) return false;
    return LessLauncherNative.openCalendar();
  }
}

export const launcherClient: LauncherModuleContract = new NativeLauncherClient();
export const isNativeLauncherAvailable = LessLauncherNative !== null;
