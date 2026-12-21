import type { InstalledApp, LauncherModuleContract } from "./types";

/**
 * Placeholder launcher client for Phase 0.
 *
 * In Phase 1 this will delegate directly to the local Kotlin Expo module
 * at `modules/less-launcher`. Keeping the typed boundary here lets UI and
 * tests develop against the final contract before the native build runs.
 */
class StubLauncherClient implements LauncherModuleContract {
  async getInstalledApps(): Promise<InstalledApp[]> {
    return [];
  }

  async launchApp(_packageName: string): Promise<boolean> {
    return false;
  }

  async isDefaultLauncher(): Promise<boolean> {
    return false;
  }

  async requestDefaultLauncher(): Promise<void> {
    // Wired to RoleManager.ROLE_HOME in Phase 1.
  }
}

export const launcherClient: LauncherModuleContract = new StubLauncherClient();
