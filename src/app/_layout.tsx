import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { AppState } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useLauncherStore } from "@/store/useLauncherStore";
import { usePreferencesStore } from "@/store/usePreferencesStore";
import { useRestrictionsStore } from "@/store/useRestrictionsStore";
import { useUsageStore } from "@/store/useUsageStore";
import { useTheme } from "@/theme/useTheme";

export default function RootLayout() {
  const hydratePreferences = usePreferencesStore((s) => s.hydrate);
  const hydrateRestrictions = useRestrictionsStore((s) => s.hydrate);
  const loadTodayUsage = useUsageStore((s) => s.loadTodayUsage);
  const hideStatusBar = usePreferencesStore((s) => s.hideStatusBar);
  const refreshLauncher = useLauncherStore((s) => s.refresh);
  const refreshDefaultStatus = useLauncherStore((s) => s.refreshDefaultStatus);
  const theme = useTheme();

  useEffect(() => {
    void hydratePreferences();
    void hydrateRestrictions();
    void refreshLauncher();
    void loadTodayUsage();

    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        void refreshDefaultStatus();
        void loadTodayUsage();
      }
    });

    return () => subscription.remove();
  }, [
    hydratePreferences,
    hydrateRestrictions,
    loadTodayUsage,
    refreshLauncher,
    refreshDefaultStatus,
  ]);

  return (
    <SafeAreaProvider>
      <StatusBar style={theme.statusBarStyle} hidden={hideStatusBar} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
          animation: "fade",
        }}
      />
    </SafeAreaProvider>
  );
}
