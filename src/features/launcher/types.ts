export interface InstalledApp {
  packageName: string;
  label: string;
  isSystemApp: boolean;
}

export interface FavoriteApp {
  packageName: string;
  label: string;
  customLabel: string | null;
  position: number;
  addedAt: number;
}

export interface LauncherModuleContract {
  getInstalledApps(): Promise<InstalledApp[]>;
  launchApp(packageName: string): Promise<boolean>;
  isDefaultLauncher(): Promise<boolean>;
  requestDefaultLauncher(): Promise<boolean>;
  openAppInfo(packageName: string): Promise<boolean>;
  openClock(): Promise<boolean>;
  openCalendar(): Promise<boolean>;
}
