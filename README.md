# Less

**Less phone. More life.**

A minimalist, monochrome Android launcher and digital wellbeing app built for intentional phone use, local-first privacy, and low resource usage.

> App name: **Less**

## Current Status

**Phase 0 — Scaffold & Foundation.**
See [ROADMAP.md](./ROADMAP.md) for the full phased plan.

## Planned Core Capabilities

1. **Minimalist Launcher (Phase 1):** Replace the default Android Home app (`ROLE_HOME`), display a calm typography-first favorites list and searchable app list, launch apps quickly, and store display preferences locally.
2. **Usage Tracking (Phase 2):** Local daily usage totals, per-app breakdowns, and usage history using Android `UsageStatsManager`.
3. **App Restrictions & Focus Modes (Phase 3):** Daily time limits, allowlisted essentials, full blocks, warnings, focus sessions, and schedules — using an honest, Play-safe layered enforcement model (see [DECISIONS.md](./DECISIONS.md)).
4. **Production Readiness (Phase 4):** Reboot recovery, battery-optimization guidance, permission revocation handling, accessibility, automated tests, signing, and distribution.

## Tech Stack

- **App:** React Native, Expo SDK 58, TypeScript, Expo Router
- **State & Validation:** Zustand, Zod, React Hook Form
- **Local Storage:** `expo-sqlite` (plus `expo-secure-store` if secrets are introduced)
- **Android Native:** Kotlin local Expo Modules (New Architecture)
- **Testing:** Jest, React Native Testing Library, Maestro (planned), physical device via ADB

## Quick Start

See [DEVELOPMENT.md](./DEVELOPMENT.md) for Arch Linux CLI-only Android setup.

```bash
npm install
npx tsc --noEmit
npx expo start --dev-client
```

For native Android builds (requires Android SDK + JDK 17):

```bash
npx expo run:android
```

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [DEVELOPMENT.md](./DEVELOPMENT.md)
- [ROADMAP.md](./ROADMAP.md)
- [DECISIONS.md](./DECISIONS.md)
- [AGENTS.md](./AGENTS.md)
