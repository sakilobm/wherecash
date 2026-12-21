# 08. Implementation Roadmap & Phased Execution Plan

> **Role:** Principal React Native Engineer, Mobile Software Architect & Engineering Lead  
> **Status:** `PROPOSED — PENDING APPROVAL`  
> **Execution Strategy:** Incremental, Test-Driven, Zero-Regressions Evolution to Habit Tracker

---

## 1. Phased Roadmap Gantt & Milestones

```mermaid
gantt
    title Habit Tracker Implementation Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1: Cleanup & Security
    Decommission Dead Code (index.ts, App.tsx, ghost ORM) :p1a, 2026-11-01, 1d
    Harden Gradle Keystore Plugin (plugins/withAndroidSigning) :p1b, after p1a, 1d
    Configure Jest Test Runner in testing/                  :p1c, after p1b, 2d

    section Phase 2: Pure Domain Core
    Implement dayBoundary.ts (Normalized YYYY-MM-DD)       :p2a, after p1c, 2d
    Implement streakEngine.ts & Unit Tests                 :p2b, after p2a, 3d
    Implement Frequency & Schedule Evaluators              :p2c, after p2b, 2d

    section Phase 3: SQLite Persistence
    Install expo-sqlite & Setup Database Migrations        :p3a, after p2c, 2d
    Implement habitRepository & completionRepository       :p3b, after p3a, 3d
    Implement JSON & CSV Backup/Export Engine              :p3c, after p3b, 2d

    section Phase 4: Headless Orchestration
    Build useTodayHabits (Optimistic check-off & haptics)  :p4a, after p3c, 3d
    Build useHabitForm (Validation, icons, schedules)      :p4b, after p4a, 2d
    Build useAnalyticsScreen (Heatmap & weekly matrix)     :p4c, after p4b, 2d

    section Phase 5: UI Presentation
    Adapt Tabs Shell & Today Daily Feed Screen (<150 lines):p5a, after p4c, 3d
    Build Habit Manager & Detail Screen (<150 lines)       :p5b, after p5a, 3d
    Build Streaks & Heatmap Screen (<150 lines)            :p5c, after p5b, 3d
    Build Settings & Day-Boundary Cutoff Modal             :p5d, after p5c, 2d

    section Phase 6: Hardware & Release
    Integrate Expo Notifications Local Reminders           :p6a, after p5d, 2d
    Verify 60/120fps Reanimated Worklet Frame Rates        :p6b, after p6a, 1d
    Compile & Verify Production Google Play AAB Artifact   :p6c, after p6b, 1d
```

---

## 2. Detailed Milestone Deliverables

### Milestone 1: Foundation & Security Cleanup (Low Risk)
- **Deliverables**:
  1. Root directory cleansed of `index.ts` and `App.tsx`.
  2. Production console silencing moved to `src/app/_layout.tsx`.
  3. `plugins/withAndroidSigning.js` refactored to read secrets from environment variables without plaintext leaks in `android/app/build.gradle`.
  4. Ghost dependencies (`drizzle-orm`, `@supabase/supabase-js`) removed from `package.json`.
  5. Jest configured with TypeScript support. `npx jest` executes cleanly.

### Milestone 2: Pure Domain Engines (Zero UI Dependencies)
- **Deliverables**:
  1. `src/domain/streaks/streakEngine.ts`: Calculates streaks across daily, weekly, and interval schedules.
  2. `src/domain/streaks/dayBoundary.ts`: Normalized `YYYY-MM-DD` date provider with night-owl cutoff (default 03:00 AM).
  3. 100% automated test coverage in `testing/unit/streakEngine.test.ts`.

### Milestone 3: Local SQLite Storage & Repositories
- **Deliverables**:
  1. `expo-sqlite` installed and verified.
  2. Migration scripts creating `habits`, `habit_completions`, and `habit_reminders` with unique composite indexes.
  3. Sub-millisecond indexed query execution verified on test datasets (10,000+ completions).

### Milestone 4: Headless Feature Hooks & State Slices
- **Deliverables**:
  1. `useTodayHabits.ts`: Optimistic completion check-off with Reanimated worklet coordination and haptic triggers.
  2. `useHabitForm.ts`: Habit creation state, category selection, and schedule builder.
  3. `useAnalyticsScreen.ts`: 365-day heatmap and weekly completion matrix data formatting.

### Milestone 5: Declarative View Shells (<150 Lines)
- **Deliverables**:
  1. `src/app/(tabs)/index.tsx`: Today's habit list with progress header.
  2. `src/app/(tabs)/habits.tsx`: Active habit cards with action sheets.
  3. `src/app/(tabs)/analytics.tsx`: Streaks, longest streaks, consistency heatmap.
  4. `src/app/(tabs)/profile.tsx`: Settings, day-boundary picker, data export.
  5. All screens verified strictly under 150 lines.

### Milestone 6: Native Hardware Verification & Release
- **Deliverables**:
  1. Expo Notifications channel scheduling validated on native Android device.
  2. Automated release pipeline executed via `npm run release:aab`.
  3. Signed production `.aab` compiled and verified at `android/app/build/outputs/bundle/release/app-release.aab`.

---

## 3. Risk Assessment & Rollback Safeguards

| Risk | Severity | Probability | Mitigation Strategy | Rollback Safe-State |
| :--- | :--- | :--- | :--- | :--- |
| **Streak Desynchronization on Timezone Shift** | 🔴 High | Medium | Pure normalized `YYYY-MM-DD` strings; timezone-agnostic date calculation tested with Jest. | Recalculate streak from raw completion timestamps. |
| **Notification Permission Rejection** | 🟡 Medium | High | Graceful fallback: in-app toast reminders when background notifications are disabled. | Silent skip of system notification scheduling. |
| **Android Prebuild Breakage** | 🟡 Medium | Low | Run `npx expo prebuild --clean` after plugin modifications. | Revert git commit on `plugins/withAndroidSigning.js`. |

---

## 4. Architectural Decisions Requiring Approval

Before beginning Phase 1 implementation, the following decisions are submitted for approval:
1. **Approval of Local SQLite (`expo-sqlite`)**: Replacing AsyncStorage for habit completions and purge ghost Drizzle/Supabase dependencies.
2. **Approval of Day-Boundary Cutoff Rule**: Adopting a default `03:00 AM` day boundary so night owls do not lose streaks past midnight.
3. **Approval of Single-Repo Structure**: Retaining the existing modular structure instead of extracting a multi-package monorepo.
4. **Approval of Decommissioning Dead Code**: Deleting `index.ts` and `App.tsx` at the root directory.
