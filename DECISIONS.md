# Architectural Decisions (ADRs)

## ADR-001: Expo SDK 58 + Local Kotlin Expo Modules
- **Status:** Accepted
- **Context:** Less is Android-only and needs deep native APIs (`RoleManager`, `PackageManager`, `UsageStatsManager`, foreground services, overlays) while benefiting from TypeScript and React Native for UI velocity.
- **Decision:** Use Expo SDK 58 (React Native New Architecture) with development builds and local Kotlin modules via the Expo Modules API (`modules/`), plus Expo config plugins (`plugins/`).
- **Trade-offs:** Keeps JS/TS development fast and maintainable without fighting legacy React Native bridge boilerplate. Native changes require a rebuild (`npx expo run:android`).

## ADR-002: Layered Non-Root App Blocking (Play-Safe Default)
- **Status:** Accepted
- **Context:** Ordinary user-installed Android apps cannot force-stop or suspend other apps. `AccessibilityService` gives near-instant window detection but carries high Google Play policy risk, October 2025 autonomous-action restrictions, and OS-level tightening in Android 16 (`AccessibilityDataSensitive`) and Android 17 Advanced Protection.
- **Decision:** Implement Layer 1 (launcher-side gatekeeping) and Layer 2 (opt-in `UsageStatsManager` + `SYSTEM_ALERT_WINDOW`/blocking activity). Keep enforcement behind a Kotlin interface so an `AccessibilityService` adapter can be evaluated separately later if justified.
- **Trade-offs:** Layer 2 has minor polling lag (0.5–3s) and is subject to OEM background limits, so we describe it honestly as friction-based blocking rather than tamper-proof enforcement.

## ADR-003: Local-First Storage with `expo-sqlite`, No Backend
- **Status:** Accepted
- **Context:** Privacy and simplicity are core product principles.
- **Decision:** Store app metadata, favorites, preferences, usage history, and restriction rules locally in `expo-sqlite`. Defer TanStack Query and any backend until a real multi-device/cloud requirement exists. Mirror active restriction rules to native Android storage for Kotlin guard access.
- **Trade-offs:** Zero server cost, strong privacy, fast offline behavior. Cloud sync/backup would require a future ADR.

## ADR-004: `QUERY_ALL_PACKAGES` Under Launcher Exemption
- **Status:** Accepted
- **Context:** Android 11+ restricts package visibility; a home screen launcher cannot discover and launch arbitrary installed apps without `QUERY_ALL_PACKAGES`.
- **Decision:** Declare `QUERY_ALL_PACKAGES` along with the required `MAIN`/`HOME`/`DEFAULT` intent filter, and plan for the Google Play Console declaration form + demonstration video prior to Play distribution.
- **Trade-offs:** Necessary for core launcher functionality; requires clean Play Store documentation.

## ADR-005: CLI-Only Arch Linux Workflow with JDK 17
- **Status:** Accepted
- **Context:** Primary environment is Arch Linux (Sway/Wayland, Neovim, Zsh) without Android Studio.
- **Decision:** Use `jdk17-openjdk`, `android-tools`, `android-udev`, and Android `commandlinetools` (`sdkmanager`) with a physical Android device over ADB.
- **Trade-offs:** Lighter and fits Neovim workflow; emulator and visual layout tools are omitted unless needed later.
