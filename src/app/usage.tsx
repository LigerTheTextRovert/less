import { Link } from "expo-router";
import { memo, useCallback, useEffect, useMemo } from "react";
import {
  AppState,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { formatDuration } from "@/features/usage/formatDuration";
import type { AppUsageSummary } from "@/features/usage/types";
import { isNativeUsageAvailable } from "@/features/usage/usageClient";
import { useLauncherStore } from "@/store/useLauncherStore";
import { useUsageStore, type UsageRange } from "@/store/useUsageStore";
import { spacing, typography, type ThemePalette } from "@/theme/tokens";
import { useTheme } from "@/theme/useTheme";

const USAGE_ROW_HEIGHT = 48;

interface UsageEntry extends AppUsageSummary {
  label: string;
}

const UsageRow = memo(function UsageRow({
  item,
  colors,
}: {
  item: UsageEntry;
  colors: ThemePalette;
}) {
  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <Text
        style={[styles.rowLabel, { color: colors.textPrimary }]}
        numberOfLines={1}
      >
        {item.label}
      </Text>
      <Text style={[styles.rowValue, { color: colors.textSecondary }]}>
        {formatDuration(item.totalTimeInForegroundMs)}
      </Text>
    </View>
  );
});

const RANGES: { id: UsageRange; label: string; subtitle: string }[] = [
  { id: "24h", label: "24h", subtitle: "Last 24 hours" },
  { id: "7d", label: "7d", subtitle: "Last 7 days" },
  { id: "30d", label: "Month", subtitle: "Last 30 days" },
];

const MAX_CHART_ITEMS = 7;

export default function UsageScreen() {
  const { colors } = useTheme();
  const installedApps = useLauncherStore((s) => s.installedApps);
  const hasPermission = useUsageStore((s) => s.hasPermission);
  const range = useUsageStore((s) => s.range);
  const entries = useUsageStore((s) => s.entries);
  const isLoading = useUsageStore((s) => s.isLoading);
  const loadUsage = useUsageStore((s) => s.loadUsage);
  const setRange = useUsageStore((s) => s.setRange);
  const openPermissionSettings = useUsageStore((s) => s.openPermissionSettings);

  useEffect(() => {
    void loadUsage();

    const sub = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        void loadUsage();
      }
    });

    return () => sub.remove();
  }, [loadUsage]);

  const labelMap = useMemo(
    () => new Map(installedApps.map((app) => [app.packageName, app.label])),
    [installedApps],
  );

  const enrichedEntries = useMemo(
    () =>
      entries.map((entry) => ({
        ...entry,
        label: labelMap.get(entry.packageName) ?? entry.packageName,
      })),
    [entries, labelMap],
  );

  const totalMs = useMemo(
    () => entries.reduce((sum, item) => sum + item.totalTimeInForegroundMs, 0),
    [entries],
  );

  const chartEntries = useMemo(
    () => enrichedEntries.slice(0, MAX_CHART_ITEMS),
    [enrichedEntries],
  );

  const maxEntryMs = chartEntries[0]?.totalTimeInForegroundMs ?? 0;
  const activeRangeMeta = RANGES.find((r) => r.id === range) ?? RANGES[0]!;

  const renderItem = useCallback(
    ({ item }: { item: UsageEntry }) => <UsageRow item={item} colors={colors} />,
    [colors],
  );

  const getItemLayout = useCallback(
    (_: ArrayLike<UsageEntry> | null | undefined, index: number) => ({
      length: USAGE_ROW_HEIGHT,
      offset: USAGE_ROW_HEIGHT * index,
      index,
    }),
    [],
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={styles.topRow}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Usage</Text>
        <Link href="/" asChild>
          <Pressable style={styles.backButton} accessibilityRole="button">
            <Text style={[styles.backText, { color: colors.textSecondary }]}>
              Back
            </Text>
          </Pressable>
        </Link>
      </View>

      <View
        style={[
          styles.segmented,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        {RANGES.map((item) => {
          const isActive = item.id === range;
          const renderItem = useCallback(
    ({ item }: { item: UsageEntry }) => <UsageRow item={item} colors={colors} />,
    [colors],
  );

  const getItemLayout = useCallback(
    (_: ArrayLike<UsageEntry> | null | undefined, index: number) => ({
      length: USAGE_ROW_HEIGHT,
      offset: USAGE_ROW_HEIGHT * index,
      index,
    }),
    [],
  );

  return (
            <Pressable
              key={item.id}
              style={[
                styles.segment,
                isActive && { backgroundColor: colors.invertedBackground },
              ]}
              onPress={() => void setRange(item.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
            >
              <Text
                style={[
                  styles.segmentLabel,
                  {
                    color: isActive
                      ? colors.invertedText
                      : colors.textSecondary,
                  },
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {!isNativeUsageAvailable ? (
        <View
          style={[
            styles.noticeCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.noticeTitle, { color: colors.textPrimary }]}>
            Native usage module not built yet
          </Text>
          <Text style={[styles.noticeBody, { color: colors.textMuted }]}>
            Rebuild the dev client with{" "}
            <Text style={{ color: colors.textSecondary }}>
              npx expo prebuild --platform android && npx expo run:android
            </Text>{" "}
            to read UsageStatsManager data on your device.
          </Text>
        </View>
      ) : !hasPermission ? (
        <View
          style={[
            styles.noticeCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.noticeTitle, { color: colors.textPrimary }]}>
            Usage access required
          </Text>
          <Text style={[styles.noticeBody, { color: colors.textMuted }]}>
            Less reads foreground screen time locally from Android. No usage
            data ever leaves your device.
          </Text>
          <Pressable
            style={[
              styles.permissionButton,
              { backgroundColor: colors.accent },
            ]}
            onPress={() => void openPermissionSettings()}
            accessibilityRole="button"
          >
            <Text
              style={[
                styles.permissionButtonText,
                { color: colors.background },
              ]}
            >
              Grant access
            </Text>
          </Pressable>
        </View>
      ) : null}

      <FlatList
        data={enrichedEntries}
        keyExtractor={(item) => item.packageName}
        refreshing={isLoading}
        onRefresh={() => void loadUsage(range, true)}
        contentContainerStyle={styles.listContent}
        initialNumToRender={16}
        maxToRenderPerBatch={12}
        windowSize={7}
        removeClippedSubviews
        getItemLayout={getItemLayout}
        ListHeaderComponent={
          hasPermission ? (
            <View style={styles.headerBlock}>
              <Text style={[styles.totalValue, { color: colors.textPrimary }]}>
                {formatDuration(totalMs)}
              </Text>
              <Text style={[styles.totalLabel, { color: colors.textMuted }]}>
                {activeRangeMeta.subtitle}
              </Text>

              {chartEntries.length > 0 ? (
                <View
                  style={[
                    styles.chartCard,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[styles.sectionLabel, { color: colors.textMuted }]}
                  >
                    Top apps
                  </Text>
                  <View style={styles.bars}>
                    {chartEntries.map((item, index) => {
                      const ratio =
                        maxEntryMs > 0
                          ? Math.max(
                              0.04,
                              item.totalTimeInForegroundMs / maxEntryMs,
                            )
                          : 0;
                      const renderItem = useCallback(
    ({ item }: { item: UsageEntry }) => <UsageRow item={item} colors={colors} />,
    [colors],
  );

  const getItemLayout = useCallback(
    (_: ArrayLike<UsageEntry> | null | undefined, index: number) => ({
      length: USAGE_ROW_HEIGHT,
      offset: USAGE_ROW_HEIGHT * index,
      index,
    }),
    [],
  );

  return (
                        <View key={item.packageName} style={styles.barRow}>
                          <View style={styles.barHeader}>
                            <Text
                              style={[
                                styles.barLabel,
                                { color: colors.textPrimary },
                              ]}
                              numberOfLines={1}
                            >
                              {item.label}
                            </Text>
                            <Text
                              style={[
                                styles.barTime,
                                { color: colors.textSecondary },
                              ]}
                            >
                              {formatDuration(item.totalTimeInForegroundMs)}
                            </Text>
                          </View>
                          <View
                            style={[
                              styles.barTrack,
                              { backgroundColor: colors.border },
                            ]}
                          >
                            <View
                              style={[
                                styles.barFill,
                                {
                                  width: `${Math.round(ratio * 100)}%`,
                                  backgroundColor:
                                    index === 0
                                      ? colors.accent
                                      : colors.textSecondary,
                                },
                              ]}
                            />
                          </View>
                        </View>
                      );
                    })}
                  </View>
                </View>
              ) : null}

              {enrichedEntries.length > 0 ? (
                <Text
                  style={[
                    styles.sectionLabel,
                    styles.breakdownLabel,
                    { color: colors.textMuted },
                  ]}
                >
                  All apps
                </Text>
              ) : null}
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          hasPermission ? (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                {isLoading
                  ? "Loading usage data..."
                  : "No foreground usage recorded in this period."}
              </Text>
            </View>
          ) : undefined
        }
        renderItem={renderItem}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  title: {
    ...typography.title,
  },
  backButton: {
    minHeight: 48,
    justifyContent: "center",
    paddingLeft: spacing.md,
  },
  backText: {
    ...typography.body,
  },
  segmented: {
    flexDirection: "row",
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 3,
    marginBottom: spacing.lg,
  },
  segment: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentLabel: {
    ...typography.body,
    fontWeight: "500",
  },
  noticeCard: {
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  noticeTitle: {
    ...typography.body,
    fontWeight: "500",
  },
  noticeBody: {
    ...typography.caption,
    lineHeight: 18,
  },
  permissionButton: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    marginTop: spacing.xs,
  },
  permissionButtonText: {
    ...typography.body,
    fontWeight: "600",
  },
  listContent: {
    paddingBottom: spacing.xxl,
  },
  headerBlock: {
    marginBottom: spacing.sm,
  },
  totalValue: {
    ...typography.clock,
  },
  totalLabel: {
    ...typography.caption,
    marginTop: 2,
    marginBottom: spacing.lg,
  },
  chartCard: {
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  sectionLabel: {
    ...typography.caption,
    textTransform: "uppercase",
    marginBottom: spacing.sm,
  },
  breakdownLabel: {
    marginTop: spacing.xs,
  },
  bars: {
    gap: spacing.md,
  },
  barRow: {
    gap: 6,
  },
  barHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  barLabel: {
    ...typography.body,
    flex: 1,
  },
  barTime: {
    ...typography.caption,
  },
  barTrack: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  barFill: {
    height: 6,
    borderRadius: 3,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: USAGE_ROW_HEIGHT,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: spacing.md,
  },
  rowLabel: {
    ...typography.body,
    flex: 1,
  },
  rowValue: {
    ...typography.body,
  },
  emptyState: {
    paddingTop: spacing.lg,
  },
  emptyText: {
    ...typography.caption,
  },
});
