# Roadmap

## Phase 0 — Environment & Scaffold (In Progress)
- [x] Arch Linux environment audit and Android API/Play policy research
- [x] Project docs (`README.md`, `ARCHITECTURE.md`, `DEVELOPMENT.md`, `ROADMAP.md`, `DECISIONS.md`, `AGENTS.md`)
- [x] Initial Expo SDK 58 + TypeScript + Expo Router scaffold
- [ ] Install `jdk17-openjdk`, `android-tools`, `android-udev` (user runs `sudo pacman`)
- [ ] Install Android SDK components via `sdkmanager`
- [ ] Verify physical phone connection via `adb devices`

## Phase 1 — Minimalist Launcher (Next)
- [ ] `plugins/withLauncherManifest.ts` config plugin (`MAIN`/`HOME`/`DEFAULT`, `QUERY_ALL_PACKAGES`)
- [ ] `modules/less-launcher` Kotlin module (`getInstalledApps`, `launchApp`, `isDefaultLauncher`, `requestDefaultLauncher`)
- [ ] Monochrome home screen with favorites
- [ ] Searchable all-apps list
- [ ] Display preferences stored in `expo-sqlite`
- [ ] Minimal onboarding prompt to set Less as default launcher
- [ ] Verify cold-start and Home-button responsiveness on physical device

## Phase 2 — Usage Tracking
- [ ] `modules/less-usage` Kotlin module (`UsageStatsManager`)
- [ ] Permission flow with clear local-privacy disclosure and revocation recovery
- [ ] Daily usage summary & per-app breakdown
- [ ] Local usage history persistence in `expo-sqlite`

## Phase 3 — Restrictions & Focus Modes
- [ ] Rule data model & validation (daily limits, allowlist, full block, warnings, schedules)
- [ ] Layer 1 launcher-side gatekeeping & intentional pause screen
- [ ] Layer 2 `modules/less-restrictions` Kotlin guard (`UsageStatsManager` + overlay/block activity)
- [ ] `BOOT_COMPLETED` receiver and restart verification
- [ ] Focus sessions and schedule evaluation
- [ ] Real-device OEM reliability & battery-impact testing

## Phase 4 — Production Readiness
- [ ] OEM battery-optimization guidance and permission-revocation handling
- [ ] TalkBack, contrast, and font-scaling accessibility review
- [ ] Jest + React Native Testing Library coverage for business logic & core UI
- [ ] Maestro E2E flows
- [ ] Release signing, APK distribution, and Google Play `QUERY_ALL_PACKAGES` declaration video
