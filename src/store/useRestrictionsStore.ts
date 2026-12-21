import { create } from "zustand";
import {
  deleteRestrictionRule,
  listRestrictionRules,
  upsertRestrictionRule,
} from "@/db/restrictionsRepository";
import { AppRestrictionRuleSchema, type AppRestrictionRule } from "@/lib/schemas";

interface RestrictionsState {
  rules: Record<string, AppRestrictionRule>;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  setDailyLimit: (packageName: string, minutes: number | null) => Promise<void>;
}

export const useRestrictionsStore = create<RestrictionsState>((set, get) => ({
  rules: {},
  isHydrated: false,

  hydrate: async () => {
    try {
      const rows = await listRestrictionRules();
      const rules: Record<string, AppRestrictionRule> = {};
      for (const row of rows) {
        rules[row.packageName] = row;
      }
      set({ rules, isHydrated: true });
    } catch {
      set({ isHydrated: true });
    }
  },

  setDailyLimit: async (packageName, minutes) => {
    const current = { ...get().rules };

    if (minutes === null) {
      delete current[packageName];
      set({ rules: current });
      try {
        await deleteRestrictionRule(packageName);
      } catch {
        // Non-fatal in preview contexts without SQLite
      }
      return;
    }

    const parsed = AppRestrictionRuleSchema.safeParse({
      packageName,
      mode: "limited",
      dailyLimitMinutes: Math.round(minutes),
      warningMinutesBeforeLimit: 5,
      updatedAt: Date.now(),
    });
    if (!parsed.success) return;

    current[packageName] = parsed.data;
    set({ rules: current });
    try {
      await upsertRestrictionRule(parsed.data);
    } catch {
      // Non-fatal in preview contexts without SQLite
    }
  },
}));
