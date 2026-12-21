import type { ConfigContext, ExpoConfig } from "expo/config";

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "Less",
  slug: "less",
  version: "0.1.0",
  orientation: "portrait",
  userInterfaceStyle: "dark",
  scheme: "less",
  android: {
    package: "app.less.launcher",
    versionCode: 1,
    adaptiveIcon: {
      backgroundColor: "#0A0A0A",
    },
    softwareKeyboardLayoutMode: "resize",
  },
  plugins: [
    "expo-router",
    "expo-sqlite",
    "./plugins/withLauncherManifest",
  ],
  experiments: {
    typedRoutes: true,
  },
});
