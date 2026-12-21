import { create } from "zustand";
import type { AppUsageSummary } from "@/features/usage/types";
import { usageClient } from "@/features/usage/usageClient";

export type UsageRange = "24h" | "7d" | "30d";

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;
const CACHE_TTL_MS = 30_000;

interface CachedRange {
  entries: AppUsageSummary[];
  fetchedAt: number;
}

function getRangeWindow(range: UsageRange): { startMs: number; endMs: number } {
  const endMs = Date.now();
  switch (range) {
    case "24h":
      return { startMs: endMs - DAY_MS, endMs };
    case "7d":
      return { startMs: endMs - 7 * DAY_MS, endMs };
    case "30d":
      return { startMs: endMs - 30 * DAY_MS, endMs };
  }
}

function getTodayWindow(): { startMs: number; endMs: number } {
  const now = new Date();
  const startOfDay = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0,
  ).getTime();
  return { startMs: startOfDay, endMs: now.getTime() };
}

interface UsageState {
  hasPermission: boolean;
  range: UsageRange;
  entries: AppUsageSummary[];
  cacheByRange: Partial<Record<UsageRange, CachedRange>>;
  todayByPackage: Record<string, number>;
  todayFetchedAt: number;
  isLoading: boolean;
  checkPermission: () => Promise<boolean>;
  openPermissionSettings: () => Promise<void>;
  setRange: (range: UsageRange) => Promise<void>;
  loadUsage: (range?: UsageRange, force?: boolean) => Promise<void>;
  loadTodayUsage: (force?: boolean) => Promise<void>;
}

export const useUsageStore = create<UsageState>((set, get) => ({
  hasPermission: false,
  range: "24h",
  entries: [],
  cacheByRange: {},
  todayByPackage: {},
  todayFetchedAt: 0,
  isLoading: false,

  checkPermission: async () => {
    try {
      const granted = await usageClient.hasUsagePermission();
      if (get().hasPermission !== granted) {
        set({ hasPermission: granted });
      }
      return granted;
    } catch {
      if (get().hasPermission) {
        set({ hasPermission: false });
      }
      return false;
    }
  },

  openPermissionSettings: async () => {
    try {
      await usageClient.openUsageSettings();
    } catch {
      // Non-fatal in preview environments
    }
  },

  setRange: async (range) => {
    const cached = get().cacheByRange[range];
    if (cached) {
      // Paint immediately from cache, refresh silently if stale
      set({ range, entries: cached.entries });
      if (Date.now() - cached.fetchedAt > CACHE_TTL_MS) {
        void get().loadUsage(range, true);
      }
      return;
    }
    set({ range, entries: [] });
    await get().loadUsage(range, true);
  },

  loadUsage: async (requestedRange, force = false) => {
    const activeRange = requestedRange ?? get().range;
    const cached = get().cacheByRange[activeRange];
    if (!force && cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
      if (get().entries !== cached.entries) {
        set({ entries: cached.entries });
      }
      return;
    }

    set({ isLoading: true });
    try {
      const granted = await get().checkPermission();
      if (!granted) {
        set({ entries: [], cacheByRange: {}, isLoading: false });
        return;
      }
      const { startMs, endMs } = getRangeWindow(activeRange);
      const entries = await usageClient.getDailyUsage(startMs, endMs);
      const fetchedAt = Date.now();
      const cacheByRange = {
        ...get().cacheByRange,
        [activeRange]: { entries, fetchedAt },
      };

      if (get().range === activeRange) {
        set({ entries, cacheByRange, isLoading: false });
      } else {
        set({ cacheByRange, isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  loadTodayUsage: async (force = false) => {
    const lastFetch = get().todayFetchedAt;
    if (!force && lastFetch > 0 && Date.now() - lastFetch < CACHE_TTL_MS) {
      return;
    }
    try {
      const granted = await get().checkPermission();
      if (!granted) {
        if (Object.keys(get().todayByPackage).length > 0) {
          set({ todayByPackage: {}, todayFetchedAt: Date.now() });
        }
        return;
      }
      const { startMs, endMs } = getTodayWindow();
      const entries = await usageClient.getDailyUsage(startMs, endMs);
      const map: Record<string, number> = {};
      for (const entry of entries) {
        map[entry.packageName] = entry.totalTimeInForegroundMs;
      }
      set({ todayByPackage: map, todayFetchedAt: Date.now() });
    } catch {
      // Keep existing cache on transient errors
    }
  },
}));
