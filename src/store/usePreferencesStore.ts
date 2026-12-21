import { create } from "zustand";
import { DisplayPreferencesSchema, type DisplayPreferences } from "@/lib/schemas";

interface PreferencesState extends DisplayPreferences {
  updatePreferences: (patch: Partial<DisplayPreferences>) => void;
  resetPreferences: () => void;
}

const defaults = DisplayPreferencesSchema.parse({});

export const usePreferencesStore = create<PreferencesState>((set) => ({
  ...defaults,
  updatePreferences: (patch) =>
    set((state) => {
      const next = DisplayPreferencesSchema.safeParse({
        use24HourClock: patch.use24HourClock ?? state.use24HourClock,
        showDate: patch.showDate ?? state.showDate,
        textAlignment: patch.textAlignment ?? state.textAlignment,
        sortFavoritesAlphabetically:
          patch.sortFavoritesAlphabetically ?? state.sortFavoritesAlphabetically,
      });
      return next.success ? { ...state, ...next.data } : state;
    }),
  resetPreferences: () => set({ ...defaults }),
}));
