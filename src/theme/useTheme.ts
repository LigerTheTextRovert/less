import { usePreferencesStore } from "@/store/usePreferencesStore";
import { themes, type ThemeDefinition } from "./tokens";

export function useTheme(): ThemeDefinition {
  const themeId = usePreferencesStore((s) => s.theme);
  return themes[themeId] ?? themes.dark;
}
