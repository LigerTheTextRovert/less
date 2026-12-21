import { Link } from "expo-router";
import { useMemo } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLauncherStore } from "@/store/useLauncherStore";
import { usePreferencesStore } from "@/store/usePreferencesStore";
import { spacing, themeList, typography } from "@/theme/tokens";
import { useTheme } from "@/theme/useTheme";

export default function SettingsScreen() {
  const use24HourClock = usePreferencesStore((s) => s.use24HourClock);
  const showDate = usePreferencesStore((s) => s.showDate);
  const showJalaliDate = usePreferencesStore((s) => s.showJalaliDate);
  const hideStatusBar = usePreferencesStore((s) => s.hideStatusBar);
  const textAlignment = usePreferencesStore((s) => s.textAlignment);
  const sortFavoritesAlphabetically = usePreferencesStore(
    (s) => s.sortFavoritesAlphabetically,
  );
  const selectedThemeId = usePreferencesStore((s) => s.theme);
  const updatePreferences = usePreferencesStore((s) => s.updatePreferences);

  const { colors } = useTheme();

  const installedApps = useLauncherStore((s) => s.installedApps);
  const hiddenPackages = useLauncherStore((s) => s.hiddenPackages);
  const isDefaultLauncher = useLauncherStore((s) => s.isDefaultLauncher);
  const requestDefaultLauncher = useLauncherStore(
    (s) => s.requestDefaultLauncher,
  );
  const unhideApp = useLauncherStore((s) => s.unhideApp);

  const hiddenApps = useMemo(() => {
    const labelMap = new Map(installedApps.map((a) => [a.packageName, a.label]));
    return hiddenPackages.map((pkg) => ({
      packageName: pkg,
      label: labelMap.get(pkg) ?? pkg,
    }));
  }, [installedApps, hiddenPackages]);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={styles.topRow}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          Settings
        </Text>
        <Link href="/" asChild>
          <Pressable style={styles.backButton} accessibilityRole="button">
            <Text style={[styles.backText, { color: colors.textSecondary }]}>
              Back
            </Text>
          </Pressable>
        </Link>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            Theme
          </Text>
          <View style={styles.themeGrid}>
            {themeList.map((option) => {
              const isSelected = option.id === selectedThemeId;
              return (
                <Pressable
                  key={option.id}
                  style={[
                    styles.themeCard,
                    {
                      backgroundColor: colors.surface,
                      borderColor: isSelected ? colors.accent : colors.border,
                      borderWidth: isSelected ? 1.5 : StyleSheet.hairlineWidth,
                    },
                  ]}
                  onPress={() => void updatePreferences({ theme: option.id })}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={`${option.name} theme`}
                >
                  <View
                    style={[
                      styles.themePreview,
                      { backgroundColor: option.colors.background },
                    ]}
                  >
                    <Text
                      style={[
                        styles.themePreviewWord,
                        { color: option.colors.textPrimary },
                      ]}
                    >
                      Less.
                    </Text>
                    <View
                      style={[
                        styles.themeAccentBar,
                        { backgroundColor: option.colors.accent },
                      ]}
                    />
                  </View>
                  <View style={styles.themeMeta}>
                    <Text
                      style={[
                        styles.themeName,
                        { color: colors.textPrimary },
                      ]}
                      numberOfLines={1}
                    >
                      {option.name.split(" / ")[0]}
                    </Text>
                    <Text
                      style={[
                        styles.themeDesc,
                        {
                          color: isSelected
                            ? colors.accent
                            : colors.textMuted,
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {isSelected ? "Active" : option.description}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            Launcher
          </Text>
          <Pressable
            style={[styles.row, { borderBottomColor: colors.border }]}
            onPress={() => void requestDefaultLauncher()}
            accessibilityRole="button"
          >
            <View style={styles.rowCopy}>
              <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
                Default home app
              </Text>
              <Text style={[styles.rowSublabel, { color: colors.textMuted }]}>
                {isDefaultLauncher
                  ? "Less is set as your default launcher."
                  : "Tap to replace your current home screen."}
              </Text>
            </View>
            <Text style={[styles.rowValue, { color: colors.textSecondary }]}>
              {isDefaultLauncher ? "Active" : "Set"}
            </Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            Display
          </Text>

          <View style={[styles.row, { borderBottomColor: colors.border }]}>
            <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
              24-hour clock
            </Text>
            <Switch
              value={use24HourClock}
              onValueChange={(value) =>
                void updatePreferences({ use24HourClock: value })
              }
              trackColor={{ false: colors.border, true: colors.accent }}
              thumbColor={colors.textPrimary}
            />
          </View>

          <View style={[styles.row, { borderBottomColor: colors.border }]}>
            <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
              Show date
            </Text>
            <Switch
              value={showDate}
              onValueChange={(value) =>
                void updatePreferences({ showDate: value })
              }
              trackColor={{ false: colors.border, true: colors.accent }}
              thumbColor={colors.textPrimary}
            />
          </View>

          <View style={[styles.row, { borderBottomColor: colors.border }]}>
            <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
              Show Jalali date
            </Text>
            <Switch
              value={showJalaliDate}
              onValueChange={(value) =>
                void updatePreferences({ showJalaliDate: value })
              }
              trackColor={{ false: colors.border, true: colors.accent }}
              thumbColor={colors.textPrimary}
            />
          </View>

          <View style={[styles.row, { borderBottomColor: colors.border }]}>
            <View style={styles.rowCopy}>
              <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
                Hide status bar
              </Text>
              <Text style={[styles.rowSublabel, { color: colors.textMuted }]}>
                Hides the system bar inside Less only. Swipe down to peek.
              </Text>
            </View>
            <Switch
              value={hideStatusBar}
              onValueChange={(value) =>
                void updatePreferences({ hideStatusBar: value })
              }
              trackColor={{ false: colors.border, true: colors.accent }}
              thumbColor={colors.textPrimary}
            />
          </View>

          <View style={[styles.row, { borderBottomColor: colors.border }]}>
            <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
              Sort favorites A–Z
            </Text>
            <Switch
              value={sortFavoritesAlphabetically}
              onValueChange={(value) =>
                void updatePreferences({ sortFavoritesAlphabetically: value })
              }
              trackColor={{ false: colors.border, true: colors.accent }}
              thumbColor={colors.textPrimary}
            />
          </View>

          <Pressable
            style={[styles.row, { borderBottomColor: colors.border }]}
            onPress={() =>
              void updatePreferences({
                textAlignment: textAlignment === "left" ? "center" : "left",
              })
            }
            accessibilityRole="button"
          >
            <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
              Home alignment
            </Text>
            <Text style={[styles.rowValue, { color: colors.textSecondary }]}>
              {textAlignment}
            </Text>
          </Pressable>
        </View>

        {hiddenApps.length > 0 ? (
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
              Hidden apps
            </Text>
            {hiddenApps.map((app) => (
              <Pressable
                key={app.packageName}
                style={[styles.row, { borderBottomColor: colors.border }]}
                onPress={() => void unhideApp(app.packageName)}
                accessibilityRole="button"
              >
                <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
                  {app.label}
                </Text>
                <Text
                  style={[styles.rowValue, { color: colors.textSecondary }]}
                >
                  Unhide
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            Privacy
          </Text>
          <Text style={[styles.note, { color: colors.textMuted }]}>
            Less stores all favorites, hidden apps, and preferences locally on
            this device. No accounts, analytics, or network sync.
          </Text>
        </View>
      </ScrollView>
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
    marginBottom: spacing.lg,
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
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  section: {
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  sectionLabel: {
    ...typography.caption,
    textTransform: "uppercase",
    marginBottom: spacing.xs,
  },
  themeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  themeCard: {
    width: "48%",
    flexGrow: 1,
    borderRadius: 10,
    overflow: "hidden",
  },
  themePreview: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  themePreviewWord: {
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: -0.4,
  },
  themeAccentBar: {
    width: 36,
    height: 3,
    borderRadius: 2,
  },
  themeMeta: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: 2,
  },
  themeName: {
    ...typography.body,
    fontWeight: "500",
  },
  themeDesc: {
    ...typography.caption,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    minHeight: 52,
    paddingVertical: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowCopy: {
    flex: 1,
    paddingRight: spacing.md,
    gap: 2,
  },
  rowLabel: {
    ...typography.body,
  },
  rowSublabel: {
    ...typography.caption,
  },
  rowValue: {
    ...typography.body,
  },
  note: {
    ...typography.caption,
    lineHeight: 18,
  },
});
