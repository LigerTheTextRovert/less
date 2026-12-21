import { Link } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing, typography } from "@/theme/tokens";

export default function AppsScreen() {
  const [query, setQuery] = useState("");

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.title}>Apps</Text>
        <Link href="/" asChild>
          <Pressable accessibilityRole="button">
            <Text style={styles.backText}>Back</Text>
          </Pressable>
        </Link>
      </View>

      <TextInput
        style={styles.search}
        value={query}
        onChangeText={setQuery}
        placeholder="Search apps"
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        autoCorrect={false}
        selectionColor={colors.textPrimary}
      />

      <View style={styles.emptyState}>
        <Text style={styles.emptyTitle}>Native launcher module pending</Text>
        <Text style={styles.emptyBody}>
          Phase 1 will connect this list to PackageManager via the Kotlin
          less-launcher module.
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
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  backText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  search: {
    ...typography.body,
    color: colors.textPrimary,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    paddingVertical: spacing.sm,
    marginBottom: spacing.xl,
  },
  emptyState: {
    gap: spacing.sm,
  },
  emptyTitle: {
    ...typography.body,
    color: colors.textPrimary,
  },
  emptyBody: {
    ...typography.caption,
    color: colors.textMuted,
    lineHeight: 18,
  },
});
