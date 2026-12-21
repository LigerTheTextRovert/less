import { Link } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GearIcon } from "@/components/GearIcon";
import { launcherClient } from "@/features/launcher/launcherClient";
import type { FavoriteApp } from "@/features/launcher/types";
import { getRemainingInfo } from "@/features/usage/formatDuration";
import { formatJalaliDate } from "@/lib/jalali";
import { useLauncherStore } from "@/store/useLauncherStore";
import { usePreferencesStore } from "@/store/usePreferencesStore";
import { useRestrictionsStore } from "@/store/useRestrictionsStore";
import { useUsageStore } from "@/store/useUsageStore";
import { spacing, typography } from "@/theme/tokens";
import { useTheme } from "@/theme/useTheme";

function formatTime(date: Date, use24HourClock: boolean): string {
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: !use24HourClock,
  });
}

function formatDate(date: Date): string {
  return date.toLocaleDateString([], {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

export default function HomeScreen() {
  const use24HourClock = usePreferencesStore((s) => s.use24HourClock);
  const showDate = usePreferencesStore((s) => s.showDate);
  const showJalaliDate = usePreferencesStore((s) => s.showJalaliDate);
  const textAlignment = usePreferencesStore((s) => s.textAlignment);
  const sortFavoritesAlphabetically = usePreferencesStore(
    (s) => s.sortFavoritesAlphabetically,
  );

  const favorites = useLauncherStore((s) => s.favorites);
  const launchApp = useLauncherStore((s) => s.launchApp);
  const unpinApp = useLauncherStore((s) => s.unpinApp);

  const rules = useRestrictionsStore((s) => s.rules);
  const todayByPackage = useUsageStore((s) => s.todayByPackage);

  const { colors } = useTheme();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(timer);
  }, []);

  const orderedFavorites = useMemo(() => {
    if (!sortFavoritesAlphabetically) return favorites;
    return [...favorites].sort((a, b) =>
      (a.customLabel ?? a.label).localeCompare(b.customLabel ?? b.label),
    );
  }, [favorites, sortFavoritesAlphabetically]);

  const handleLongPress = (fav: FavoriteApp) => {
    const displayName = fav.customLabel ?? fav.label;
    Alert.alert(displayName, undefined, [
      {
        text: "Unpin from home",
        onPress: () => void unpinApp(fav.packageName),
      },
      {
        text: "App info",
        onPress: () => void launcherClient.openAppInfo(fav.packageName),
      },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const align = textAlignment === "center" ? "center" : "flex-start";
  const textAlign = textAlignment === "center" ? "center" : "left";

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={[styles.header, { alignItems: align }]}>
        <Pressable
          onPress={() => void launcherClient.openClock()}
          accessibilityRole="button"
          accessibilityLabel="Open clock"
        >
          <Text style={[styles.clock, { color: colors.textPrimary, textAlign }]}>
            {formatTime(now, use24HourClock)}
          </Text>
        </Pressable>

        {showDate ? (
          <Pressable
            onPress={() => void launcherClient.openCalendar()}
            accessibilityRole="button"
            accessibilityLabel="Open calendar"
          >
            <Text
              style={[styles.date, { color: colors.textSecondary, textAlign }]}
            >
              {formatDate(now)}
            </Text>
          </Pressable>
        ) : null}

        {showJalaliDate ? (
          <Pressable
            onPress={() => void launcherClient.openCalendar()}
            accessibilityRole="button"
            accessibilityLabel="Open calendar"
          >
            <Text
              style={[styles.jalaliDate, { color: colors.textMuted, textAlign }]}
            >
              {formatJalaliDate(now)}
            </Text>
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        style={styles.favoritesScroll}
        contentContainerStyle={[
          styles.favoritesContent,
          { alignItems: textAlignment === "center" ? "center" : "stretch" },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {orderedFavorites.length === 0 ? (
          <>
            <Text
              style={[
                styles.emptyLabel,
                { color: colors.textPrimary, textAlign },
              ]}
            >
              No pinned apps yet.
            </Text>
            <Text style={[styles.hint, { color: colors.textMuted, textAlign }]}>
              Open Apps and long-press to pin your essentials.
            </Text>
          </>
        ) : (
          orderedFavorites.map((fav) => {
            const remaining = getRemainingInfo(
              rules[fav.packageName],
              todayByPackage[fav.packageName] ?? 0,
              "",
            );
            return (
              <Pressable
                key={fav.packageName}
                style={[
                  styles.favoriteItem,
                  textAlignment === "center"
                    ? styles.favoriteItemCenter
                    : styles.favoriteItemRow,
                ]}
                onPress={() => void launchApp(fav.packageName)}
                onLongPress={() => handleLongPress(fav)}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.favoriteText,
                    { color: colors.textPrimary, textAlign },
                  ]}
                  numberOfLines={1}
                >
                  {fav.customLabel ?? fav.label}
                </Text>
                {remaining.isLimited ? (
                  <Text
                    style={[
                      styles.remainingText,
                      {
                        color: remaining.isExhausted
                          ? colors.accent
                          : colors.textMuted,
                      },
                    ]}
                  >
                    {remaining.text}
                  </Text>
                ) : null}
              </Pressable>
            );
          })
        )}
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            borderTopColor: colors.border,
            backgroundColor: colors.background,
          },
        ]}
      >
        <View style={styles.footerLinks}>
          <Link href="/apps" asChild>
            <Pressable style={styles.navButton} accessibilityRole="button">
              <Text style={[styles.navText, { color: colors.textPrimary }]}>
                Apps
              </Text>
            </Pressable>
          </Link>
          <Link href="/usage" asChild>
            <Pressable style={styles.navButton} accessibilityRole="button">
              <Text
                style={[styles.navTextMuted, { color: colors.textSecondary }]}
              >
                Usage
              </Text>
            </Pressable>
          </Link>
          <Link href="/limits" asChild>
            <Pressable style={styles.navButton} accessibilityRole="button">
              <Text
                style={[styles.navTextMuted, { color: colors.textSecondary }]}
              >
                Limits
              </Text>
            </Pressable>
          </Link>
        </View>
        <Link href="/settings" asChild>
          <Pressable
            style={styles.gearButton}
            accessibilityRole="button"
            accessibilityLabel="Settings"
          >
            <GearIcon
              size={20}
              color={colors.textSecondary}
              holeColor={colors.background}
            />
          </Pressable>
        </Link>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  header: {
    marginTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  clock: {
    ...typography.clock,
  },
  date: {
    ...typography.body,
    marginTop: spacing.xs,
  },
  jalaliDate: {
    ...typography.caption,
    marginTop: 2,
  },
  favoritesScroll: {
    flex: 1,
  },
  favoritesContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  favoriteItem: {
    paddingVertical: spacing.sm,
    minHeight: 48,
    justifyContent: "center",
  },
  favoriteItemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  favoriteItemCenter: {
    alignItems: "center",
    gap: 2,
  },
  favoriteText: {
    ...typography.appItem,
    flexShrink: 1,
  },
  remainingText: {
    ...typography.caption,
  },
  emptyLabel: {
    ...typography.appItem,
  },
  hint: {
    ...typography.caption,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: spacing.sm,
    marginTop: spacing.xs,
  },
  footerLinks: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
  },
  navButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    minHeight: 48,
    justifyContent: "center",
  },
  gearButton: {
    minHeight: 48,
    minWidth: 48,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  navText: {
    ...typography.body,
  },
  navTextMuted: {
    ...typography.body,
  },
});
