import { Link } from "expo-router";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePreferencesStore } from "@/store/usePreferencesStore";
import { colors, spacing, typography } from "@/theme/tokens";

export default function SettingsScreen() {
  const { use24HourClock, showDate, textAlignment, updatePreferences } =
    usePreferencesStore();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.title}>Settings</Text>
        <Link href="/" asChild>
          <Pressable accessibilityRole="button">
            <Text style={styles.backText}>Back</Text>
          </Pressable>
        </Link>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Display</Text>

        <View style={styles.row}>
          <Text style={styles.rowLabel}>24-hour clock</Text>
          <Switch
            value={use24HourClock}
            onValueChange={(value) => updatePreferences({ use24HourClock: value })}
            trackColor={{ false: colors.border, true: colors.textSecondary }}
            thumbColor={colors.textPrimary}
          />
        </View>

        <View style={styles.row}>
          <Text style={styles.rowLabel}>Show date</Text>
          <Switch
            value={showDate}
            onValueChange={(value) => updatePreferences({ showDate: value })}
            trackColor={{ false: colors.border, true: colors.textSecondary }}
            thumbColor={colors.textPrimary}
          />
        </View>

        <Pressable
          style={styles.row}
          onPress={() =>
            updatePreferences({
              textAlignment: textAlignment === "left" ? "center" : "left",
            })
          }
          accessibilityRole="button"
        >
          <Text style={styles.rowLabel}>Home alignment</Text>
          <Text style={styles.rowValue}>{textAlignment}</Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>System</Text>
        <Text style={styles.note}>
          Default launcher selection (ROLE_HOME) will be wired in Phase 1.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  backText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  section: {
    marginBottom: spacing.xl,
    gap: spacing.md,
  },
  sectionLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: "uppercase",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowLabel: {
    ...typography.body,
    color: colors.textPrimary,
  },
  rowValue: {
    ...typography.body,
    color: colors.textSecondary,
  },
  note: {
    ...typography.caption,
    color: colors.textMuted,
    lineHeight: 18,
  },
});
