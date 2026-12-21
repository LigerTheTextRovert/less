import { router } from "expo-router";
import { Alert } from "react-native";
import { create } from "zustand";
import {
  addFavorite,
  hidePackage,
  listFavorites,
  listHiddenPackages,
  removeFavorite,
  unhidePackage,
} from "@/db/launcherRepository";
import { launcherClient } from "@/features/launcher/launcherClient";
import type { FavoriteApp, InstalledApp } from "@/features/launcher/types";
import { formatMinutes } from "@/features/usage/formatDuration";
import { useRestrictionsStore } from "@/store/useRestrictionsStore";
import { useUsageStore } from "@/store/useUsageStore";

interface LauncherState {
  installedApps: InstalledApp[];
  favorites: FavoriteApp[];
  hiddenPackages: string[];
  isDefaultLauncher: boolean;
  isLoading: boolean;
  hasLoaded: boolean;
  refresh: () => Promise<void>;
  refreshDefaultStatus: () => Promise<void>;
  pinApp: (app: InstalledApp) => Promise<void>;
  unpinApp: (packageName: string) => Promise<void>;
  hideApp: (packageName: string) => Promise<void>;
  unhideApp: (packageName: string) => Promise<void>;
  launchApp: (packageName: string) => Promise<boolean>;
  requestDefaultLauncher: () => Promise<void>;
}

export const useLauncherStore = create<LauncherState>((set, get) => ({
  installedApps: [],
  favorites: [],
  hiddenPackages: [],
  isDefaultLauncher: false,
  isLoading: false,
  hasLoaded: false,

  refresh: async () => {
    set({ isLoading: true });
    try {
      const [installedApps, favorites, hiddenPackages, isDefaultLauncher] =
        await Promise.all([
          launcherClient.getInstalledApps(),
          listFavorites(),
          listHiddenPackages(),
          launcherClient.isDefaultLauncher(),
        ]);

      // Drop favorites whose apps were uninstalled (only when native list is populated)
      const installedSet = new Set(installedApps.map((a) => a.packageName));
      const activeFavorites =
        installedApps.length > 0
          ? favorites.filter((f) => installedSet.has(f.packageName))
          : favorites;

      set({
        installedApps,
        favorites: activeFavorites,
        hiddenPackages,
        isDefaultLauncher,
        isLoading: false,
        hasLoaded: true,
      });
    } catch {
      set({ isLoading: false, hasLoaded: true });
    }
  },

  refreshDefaultStatus: async () => {
    const isDefaultLauncher = await launcherClient.isDefaultLauncher();
    set({ isDefaultLauncher });
  },

  pinApp: async (app) => {
    await addFavorite(app.packageName, app.label);
    const favorites = await listFavorites();
    set({ favorites });
  },

  unpinApp: async (packageName) => {
    await removeFavorite(packageName);
    const favorites = await listFavorites();
    set({ favorites });
  },

  hideApp: async (packageName) => {
    await hidePackage(packageName);
    const [hiddenPackages, favorites] = await Promise.all([
      listHiddenPackages(),
      listFavorites(),
    ]);
    set({ hiddenPackages, favorites });
  },

  unhideApp: async (packageName) => {
    await unhidePackage(packageName);
    const hiddenPackages = await listHiddenPackages();
    set({ hiddenPackages });
  },

  launchApp: async (packageName) => {
    const rule = useRestrictionsStore.getState().rules[packageName];
    if (rule) {
      const appLabel =
        get().installedApps.find((a) => a.packageName === packageName)?.label ??
        get().favorites.find((f) => f.packageName === packageName)?.label ??
        packageName;

      if (rule.mode === "blocked") {
        Alert.alert(
          "App blocked",
          `${appLabel} is currently blocked.`,
          [
            { text: "Open Limits", onPress: () => router.push("/limits") },
            { text: "OK", style: "cancel" },
          ],
        );
        return false;
      }

      if (rule.mode === "limited" && rule.dailyLimitMinutes !== null) {
        const usedMs = useUsageStore.getState().todayByPackage[packageName] ?? 0;
        const limitMs = rule.dailyLimitMinutes * 60_000;

        // Refresh usage in the background without blocking the launch tap
        void useUsageStore.getState().loadTodayUsage();

        if (usedMs >= limitMs) {
          Alert.alert(
            "Daily limit reached",
            `You've used your ${formatMinutes(rule.dailyLimitMinutes)} daily allowance for ${appLabel}.`,
            [
              { text: "Open Limits", onPress: () => router.push("/limits") },
              { text: "OK", style: "cancel" },
            ],
          );
          return false;
        }
      }
    }

    return launcherClient.launchApp(packageName);
  },

  requestDefaultLauncher: async () => {
    await launcherClient.requestDefaultLauncher();
    setTimeout(() => {
      void get().refreshDefaultStatus();
    }, 600);
  },
}));
