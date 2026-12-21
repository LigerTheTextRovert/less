import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePreferencesStore } from "@/store/usePreferencesStore";
import { colors, spacing, typography } from "@/theme/tokens";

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
  const { use24HourClock, showDate, textAlignment } = usePreferencesStore();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(timer);
  }, []);

  const align = textAlignment === "center" ? "center" : "flex-start";
  const textAlign = textAlignment === "center" ? "center" : "left";

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.header, { alignItems: align }]}>
        <Text style={[styles.clock, { textAlign }]}>
          {formatTime(now, use24HourClock)}
        </Text>
        {showDate ? (
          <Text style={[styles.date, { textAlign }]}>{formatDate(now)}</Text>
        ) : null}
      </View>

      <View style={[styles.favorites, { alignItems: align }]}>
        <Text style={[styles.emptyLabel, { textAlign }]}>
          No pinned apps yet.
        </Text>
        <Text style={[styles.hint, { textAlign }]}>
          Less phone. More life.
        </Text>
      </View>

      <View style={styles.footer}>
        <Link href="/apps" asChild>
          <Pressable style={styles.navButton} accessibilityRole="button">
            <Text style={styles.navText}>Apps</Text>
          </Pressable>
        </Link>
        <Link href="/settings" asChild>
          <Pressable style={styles.navButton} accessibilityRole="button">
            <Text style={styles.navTextMuted}>Settings</Text>
          </Pressable>
        </Link>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    justifyContent: "space-between",
  },
  header: {
    marginTop: spacing.xl,
  },
  clock: {
    ...typography.clock,
    color: colors.textPrimary,
  },
  date: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  favorites: {
    flex: 1,
    justifyContent: "center",
    gap: spacing.sm,
  },
  emptyLabel: {
    ...typography.appItem,
    color: colors.textPrimary,
  },
  hint: {
    ...typography.caption,
    color: colors.textMuted,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  navButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  navText: {
    ...typography.body,
    color: colors.textPrimary,
  },
  navTextMuted: {
    ...typography.body,
    color: colors.textSecondary,
  },
});
