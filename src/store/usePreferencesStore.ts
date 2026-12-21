import { create } from "zustand";
import { loadDisplayPreferences, saveDisplayPreferences } from "@/db/launcherRepository";
import { DisplayPreferencesSchema, type DisplayPreferences } from "@/lib/schemas";

interface PreferencesState extends DisplayPreferences {
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  updatePreferences: (patch: Partial<DisplayPreferences>) => Promise<void>;
  resetPreferences: () => Promise<void>;
}

const defaults = DisplayPreferencesSchema.parse({});

export const usePreferencesStore = create<PreferencesState>((set, get) => ({
  ...defaults,
  isHydrated: false,

  hydrate: async () => {
    try {
      const prefs = await loadDisplayPreferences();
      set({ ...prefs, isHydrated: true });
    } catch {
      set({ isHydrated: true });
    }
  },

  updatePreferences: async (patch) => {
    const state = get();
    const parsed = DisplayPreferencesSchema.safeParse({
      use24HourClock: patch.use24HourClock ?? state.use24HourClock,
      showDate: patch.showDate ?? state.showDate,
      showJalaliDate: patch.showJalaliDate ?? state.showJalaliDate,
      hideStatusBar: patch.hideStatusBar ?? state.hideStatusBar,
      textAlignment: patch.textAlignment ?? state.textAlignment,
      sortFavoritesAlphabetically:
        patch.sortFavoritesAlphabetically ?? state.sortFavoritesAlphabetically,
      theme: patch.theme ?? state.theme,
    });
    if (!parsed.success) return;

    set({ ...parsed.data });
    try {
      await saveDisplayPreferences(parsed.data);
    } catch {
      // Non-fatal in preview contexts without SQLite
    }
  },

  resetPreferences: async () => {
    set({ ...defaults });
    try {
      await saveDisplayPreferences(defaults);
    } catch {
      // Non-fatal
    }
  },
}));
