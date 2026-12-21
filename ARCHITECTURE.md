# Architecture

Less uses a local-first, layered architecture separating React Native UI, TypeScript domain logic, SQLite persistence, and Android Kotlin native modules.

## System Layers

```text
React Native / Expo UI (Expo Router, Monochrome Components)
        │
TypeScript Domain & State (Zustand, Zod, Repositories, Permission Coordinator)
        │
expo-sqlite (local app metadata, favorites, usage history, restriction rules)
        │
Typed Expo Modules API (JSI / Kotlin)
        │
Android Native Modules (PackageManager, RoleManager, UsageStatsManager, Guard Service)
```

## Directory Layout

```text
less/
├── app.config.ts                # Expo config & plugins
├── plugins/                     # Config plugins (HOME intent filter, permissions)
├── modules/                     # Local Expo Kotlin native modules
│   ├── less-launcher/           # Phase 1: installed apps, launch, ROLE_HOME
│   ├── less-usage/              # Phase 2: UsageStatsManager queries
│   └── less-restrictions/       # Phase 3: guard service, overlay/block UI, BootReceiver
├── src/
│   ├── app/                     # Expo Router screens
│   ├── components/              # Shared monochrome UI primitives
│   ├── features/
│   │   ├── launcher/
│   │   ├── usage/
│   │   ├── restrictions/
│   │   └── settings/
│   ├── db/                      # expo-sqlite schema, migrations, repositories
│   ├── store/                   # Zustand client stores
│   ├── lib/                     # Shared types, Zod schemas, time helpers
│   └── theme/                   # Monochrome design tokens
└── __tests__/                   # Unit & component tests
```

## Native Module Contracts

Each Kotlin module exposes a narrow, strongly typed TypeScript interface:

- **`less-launcher`:** `getInstalledApps()`, `launchApp(packageName)`, `isDefaultLauncher()`, `requestDefaultLauncher()`, plus events for package install/uninstall/update.
- **`less-usage`:** `hasUsagePermission()`, `openUsageSettings()`, `getDailyUsage(startMs, endMs)`, `getUsageEvents(startMs, endMs)`.
- **`less-restrictions`:** `syncRules(rulesJson)`, `getGuardStatus()`, `startGuard()`, `stopGuard()`, `openOverlaySettings()`, `isIgnoringBatteryOptimizations()`, `openBatteryOptimizationSettings()`.

## Enforcement Model (Non-Root, Non-Device-Owner)

An ordinary user-installed Android app cannot truly kill or freeze another app. Less therefore separates enforcement into explicit layers:

1. **Layer 1 — Launcher Gate (Default):** Intercepts launches from Less itself (intentional pause, daily limit check, blocked state). Zero extra permissions, zero Play policy risk. Cannot intercept launches from notifications, recents, or share sheets.
2. **Layer 2 — Play-Safe Background Guard (Opt-in):** `UsageStatsManager` (`queryEvents()`, active only while the screen is on) + `SYSTEM_ALERT_WINDOW` / blocking activity, backed by a Kotlin foreground service and `BOOT_COMPLETED` receiver. Expect 0.5–3s polling lag on Android 14–16.
3. **Layer 3 — Optional Adapter (Future Evaluation):** Abstracted behind a Kotlin `AppBlockerEngine` interface so an `AccessibilityService` adapter can be evaluated independently without coupling core logic or Play compliance to it.

## Privacy & Data Flow

- All usage statistics, app lists, favorites, and rules remain on the device.
- No backend server, no analytics SDKs, no ads.
- Restriction rules are mirrored to lightweight native storage (e.g., DataStore/SharedPreferences) so the Kotlin guard works even when the JS runtime is terminated or after a reboot.
