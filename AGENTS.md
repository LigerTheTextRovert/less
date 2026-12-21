# AGENTS.md — Instructions for Coding Agents

Project: **Less** (*"Less phone. More life."*) — a minimalist Android launcher and digital wellbeing app built with React Native, Expo, TypeScript, and local Kotlin native modules.

## Core Philosophy

1. **Minimalism:** Monochrome, typography-driven, calm UI. No gamification, gradients, badges, ads, analytics, or unnecessary icons.
2. **Privacy:** Local-first storage only (`expo-sqlite`). Do not add a backend or telemetry unless explicitly requested.
3. **Honesty over workarounds:** Never fake or exaggerate app-blocking reliability. Clearly distinguish detection, friction-based blocking, and OS-level enforcement.
4. **Platform scope:** Android only for now. Do not add iOS scaffolding or cross-platform hacks unless asked.

## Architecture & Boundaries

- **UI / Navigation (`src/app/`, `src/components/`):** Expo Router screens and monochrome React Native components. Keep screens thin.
- **Features (`src/features/`):** Domain logic grouped by feature (`launcher`, `usage`, `restrictions`, `settings`).
- **Persistence (`src/db/`):** `expo-sqlite` schema, migrations, and typed repositories.
- **State (`src/store/`):** Zustand stores for client-side state only.
- **Validation (`src/lib/`):** Zod schemas and shared TypeScript contracts.
- **Android Native (`modules/`):** Local Expo Modules written in **Kotlin** using the Expo Modules API (New Architecture).
  - `modules/less-launcher`: `PackageManager` discovery, app launch, `RoleManager.ROLE_HOME`.
  - `modules/less-usage`: `UsageStatsManager` queries and permission checks.
  - `modules/less-restrictions`: Foreground guard (`UsageStatsManager` + overlay/block activity), `BOOT_COMPLETED` receiver, rule storage.
- **Manifest Changes (`plugins/`):** Use Expo config plugins instead of hand-editing generated `android/` files whenever possible.

## Rules for Every Change

1. Explore existing files before editing; never overwrite config blindly.
2. Keep changes small, incremental, and focused on one clear slice.
3. Define requirements and acceptance criteria before implementing a non-trivial feature.
4. Never invent Android API behavior — verify against official Android/Expo docs.
5. Keep enforcement logic in Kotlin so it survives JS process death and device restarts.
6. Avoid unnecessary dependencies. Prefer platform/native APIs and already-installed libraries.
7. Do not run destructive system commands or install global system packages without asking.

## Verification Checklist

After code changes, run the relevant checks:

- TypeScript: `npx tsc --noEmit`
- Tests: `npm test` (once Jest is configured)
- Android dev build (when native code or config plugins change): `npx expo run:android`
- Verify native features on a physical Android device via `adb` whenever possible.
- Never claim a feature works on Android without actually verifying it.

## Key Docs

- [README.md](./README.md) — overview and quick start
- [ARCHITECTURE.md](./ARCHITECTURE.md) — system layers and native boundaries
- [DEVELOPMENT.md](./DEVELOPMENT.md) — Arch Linux CLI-only Android workflow
- [ROADMAP.md](./ROADMAP.md) — phased plan and current status
- [DECISIONS.md](./DECISIONS.md) — architectural decision records (ADRs)
