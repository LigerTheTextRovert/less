export interface InstalledApp {
  packageName: string;
  label: string;
  isSystemApp: boolean;
}

export interface LauncherModuleContract {
  getInstalledApps(): Promise<InstalledApp[]>;
  launchApp(packageName: string): Promise<boolean>;
  isDefaultLauncher(): Promise<boolean>;
  requestDefaultLauncher(): Promise<void>;
}
