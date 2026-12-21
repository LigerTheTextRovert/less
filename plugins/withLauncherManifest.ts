import { withAndroidManifest, type ConfigPlugin } from "@expo/config-plugins";

/**
 * Configures Less as an Android Home launcher candidate and declares
 * QUERY_ALL_PACKAGES under Google Play's launcher exemption.
 *
 * UsageStatsManager / overlay permissions are intentionally deferred to
 * Phases 2 and 3 so Phase 1 requests only what the launcher needs.
 */
const withLauncherManifest: ConfigPlugin = (config) => {
  return withAndroidManifest(config, (mod) => {
    const manifest = mod.modResults.manifest;

    // Ensure QUERY_ALL_PACKAGES is declared for launcher app discovery
    manifest["uses-permission"] = manifest["uses-permission"] ?? [];
    const hasQueryAll = manifest["uses-permission"].some(
      (entry) => entry.$?.["android:name"] === "android.permission.QUERY_ALL_PACKAGES",
    );
    if (!hasQueryAll) {
      manifest["uses-permission"].push({
        $: { "android:name": "android.permission.QUERY_ALL_PACKAGES" },
      });
    }

    // Declare PACKAGE_USAGE_STATS for Phase 2 Usage Access queries
    const hasUsageStats = manifest["uses-permission"].some(
      (entry) => entry.$?.["android:name"] === "android.permission.PACKAGE_USAGE_STATS",
    );
    if (!hasUsageStats) {
      manifest["uses-permission"].push({
        $: { "android:name": "android.permission.PACKAGE_USAGE_STATS" },
      });
    }

    // Add HOME + DEFAULT intent filter to MainActivity
    const application = manifest.application?.[0];
    const mainActivity = application?.activity?.find(
      (activity) => activity.$?.["android:name"] === ".MainActivity",
    );

    if (mainActivity) {
      // Keep a single task instance so pressing Home feels instant
      mainActivity.$["android:launchMode"] = "singleTask";
      mainActivity.$["android:clearTaskOnLaunch"] = "true";
      mainActivity.$["android:stateNotNeeded"] = "true";

      mainActivity["intent-filter"] = mainActivity["intent-filter"] ?? [];
      const hasHomeFilter = mainActivity["intent-filter"].some((filter) =>
        filter.category?.some((cat) => cat.$?.["android:name"] === "android.intent.category.HOME"),
      );

      if (!hasHomeFilter) {
        mainActivity["intent-filter"].push({
          action: [{ $: { "android:name": "android.intent.action.MAIN" } }],
          category: [
            { $: { "android:name": "android.intent.category.HOME" } },
            { $: { "android:name": "android.intent.category.DEFAULT" } },
          ],
        });
      }
    }

    return mod;
  });
};

export default withLauncherManifest;
