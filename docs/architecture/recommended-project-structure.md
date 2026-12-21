# 04. Recommended Project Structure: Habit Tracker

> **Role:** Principal React Native Engineer, Mobile Software Architect & Engineering Lead  
> **Status:** `PROPOSED — PENDING APPROVAL`  
> **Foundation:** Expo SDK 56 · Expo Router v56 · TypeScript 6 · Hermes

---

## 1. Complete Proposed Folder & File Tree

The proposed project tree reuses the existing Expo 56 shell, build automation, and design system, while replacing the financial domain with the **Habit Tracker** core:

```text
MoneyApp/ (Habit Tracker Target Workspace)
├── .agents/                                # AI Agent rules & architectural guardrails
│   ├── rules/software-architect.md        # Headless UI refactoring rules
│   └── skills/habit-ux-architecture/      # Habit screen UX standards (<150 line shells)
├── .env.development                        # APP_PACKAGE=com.habittracker.app.dev
├── .env.local                              # Private machine keystore secrets (GITIGNORED)
├── .env.production                         # APP_PACKAGE=com.habittracker.app
├── .gitignore                              # Git exclusion rules
├── AGENTS.md                               # Expo SDK 56 versioned directive
├── android/                                # Generated native Android workspace (Expo Prebuild)
├── app.config.js                           # Dynamic environment loader & Expo manifest
├── app.json                                # Minimal configuration stub ({ "expo": {} })
├── assets/                                 # App icons, splash screens, celebration badges
├── babel.config.js                         # Module-resolver path aliases & Reanimated plugin
├── docs/                                   # Architectural and product documentation
│   └── architecture/                       # Formal system specifications & decisions
├── package.json                            # Canonical Expo Router main entrypoint
├── plugins/
│   └── withAndroidSigning.js               # Hardened Gradle keystore signing injector
├── scripts/
│   ├── build-prod-aab.js                   # Automated one-click Google Play AAB pipeline
│   └── export-build.js                     # Unified version-bumping and build wrapper
├── src/
│   ├── app/                                # 1. PRESENTATION: Expo Router File-Based Routes
│   │   ├── (tabs)/                         # Bottom Navigation Tab Stack
│   │   │   ├── _layout.tsx                 # Tabs Shell rendering CustomTabBar (<60 lines)
│   │   │   ├── index.tsx                   # Today's Habits / Daily Feed (<150 lines)
│   │   │   ├── habits.tsx                  # All Habits & Management (<150 lines)
│   │   │   ├── analytics.tsx               # Streaks, Heatmaps & Insights (<150 lines)
│   │   │   └── profile.tsx                 # Settings, Data Backup, Dark Mode (<150 lines)
│   │   ├── habit/
│   │   │   ├── [id].tsx                    # Habit Detail & Historical Calendar View (<150 lines)
│   │   │   └── create.tsx                  # New Habit Creation Wizard (<150 lines)
│   │   ├── _layout.tsx                     # Root App Shell: Providers, Theme, Splash (<130 lines)
│   │   ├── index.tsx                       # Auth Gate & First-Run Redirector (<30 lines)
│   │   ├── notifications.tsx               # Reminder Management Feed (<150 lines)
│   │   └── onboarding.tsx                  # Welcome & Goal Setup (<150 lines)
│   ├── components/                         # 2. PRESENTATION: Atomic UI Widgets & Design Tokens
│   │   ├── common/                         # Universal UI Primitives (Reused from existing)
│   │   │   ├── AppHeader.tsx               # Top navigation header
│   │   │   ├── AppText.tsx                 # Typography with Android anti-clipping tokens
│   │   │   ├── ConfirmModal.tsx            # Auto-stacking confirmation dialog
│   │   │   ├── CustomButton.tsx            # Tactile haptic touchable button
│   │   │   ├── CustomTabBar.tsx            # Glassmorphic floating bottom navigation
│   │   │   ├── DatePickerField.tsx         # Tactile calendar picker
│   │   │   ├── EmptyState.tsx              # Empty state presentation
│   │   │   ├── GlassCard.tsx               # Frosted glassmorphism container
│   │   │   ├── LoadingOverlay.tsx          # Blocking circular progress modal
│   │   │   ├── SplashOverlay.tsx           # Animated luxury startup splash
│   │   │   └── Toast.tsx                   # App-wide animated toast container
│   │   ├── habits/                         # Habit-Specific Widgets
│   │   │   ├── HabitCard.tsx               # Daily habit row with Reanimated check circle
│   │   │   ├── HabitFormSheet.tsx          # Creation bottom sheet (name, icon, schedule)
│   │   │   ├── HabitScheduleSelector.tsx   # Days of week & interval picker
│   │   │   ├── HabitCategoryBadge.tsx      # Micro-bordered category tag
│   │   │   └── HabitCelebrationModal.tsx   # Confetti milestone celebration
│   │   ├── streaks/                        # Streak & Visual Analytics Widgets
│   │   │   ├── StreakFlameBadge.tsx        # Dynamic flame badge with pulse animation
│   │   │   ├── CalendarHeatmap.tsx         # 365-day GitHub-style consistency grid
│   │   │   ├── CompletionRing.tsx          # Radial progress dial for today's goals
│   │   │   └── WeeklyCompletionMatrix.tsx  # 7-day horizontal touchable day strip
│   │   └── reminders/                      # Reminder Configuration Widgets
│   │       ├── ReminderTimeRow.tsx         # Granular alarm time toggle
│   │       └── NotificationPermissionCard.tsx # Contextual notification banner
│   ├── constants/                          # 3. DESIGN SYSTEM: Theme Tokens & Metrics
│   │   ├── BlurConfigs.ts                  # iOS/Android glass blur intensities
│   │   ├── Colors.ts                       # Semantic colors (Habit category colors, accents)
│   │   ├── Dimensions.ts                   # Layout grid, border radii, spacing tokens
│   │   ├── Typography.ts                   # Font families, sizes, font-padding guards
│   │   └── themes.ts                       # LightTheme and DarkTheme contract definitions
│   ├── domain/                             # 4. PURE DOMAIN: Business Rules & Invariants
│   │   ├── habits/
│   │   │   ├── entity.ts                   # Habit aggregate root & types
│   │   │   ├── validation.ts               # Zod validation schemas
│   │   │   └── frequency.ts                # Schedule evaluators (daily, weekly, interval)
│   │   ├── streaks/
│   │   │   ├── streakEngine.ts             # Pure function: computeStreak(completions, schedule)
│   │   │   ├── dayBoundary.ts              # Day-cutoff (00:00 vs 03:00) & timezone normalizer
│   │   │   └── milestoneRules.ts           # 7-day, 21-day, 66-day milestone triggers
│   │   └── export/
│   │       ├── jsonBackup.ts               # JSON schema import/export engine
│   │       └── csvExporter.ts              # CSV completion history exporter
│   ├── features/                           # 5. HEADLESS ORCHESTRATION: Custom Hooks
│   │   ├── today/
│   │   │   └── hooks/useTodayHabits.ts     # Today's active habits, check-off handler, haptics
│   │   ├── habits/
│   │   │   ├── hooks/useHabitList.ts       # All active and archived habits
│   │   │   ├── hooks/useHabitDetail.ts     # Historical completions, stats, edit triggers
│   │   │   └── hooks/useHabitForm.ts       # Form validation and creation state
│   │   ├── analytics/
│   │   │   └── hooks/useAnalyticsScreen.ts # Heatmap data grouping, weekly completion rates
│   │   ├── reminders/
│   │   │   └── hooks/useReminders.ts       # System alarm scheduling and toggles
│   │   └── settings/
│   │       └── hooks/useSettings.ts        # Data backup, day boundary, theme toggles
│   ├── hooks/                              # 6. UNIVERSAL REACT HOOKS
│   │   ├── useCachedFonts.ts               # Google Fonts async preloader
│   │   ├── useKeyboardHeight.ts            # Android WindowInsets keyboard tracker
│   │   └── useTheme.ts                     # Active theme resolver (light/dark)
│   ├── infrastructure/                     # 7. INFRASTRUCTURE & PLATFORM ADAPTERS
│   │   ├── database/                       # Local SQLite Storage Engine
│   │   │   ├── client.ts                   # SQLite client factory via expo-sqlite
│   │   │   ├── migrations.ts               # Versioned DDL migration scripts
│   │   │   ├── schema.ts                   # Typed table schemas (habits, completions, reminders)
│   │   │   └── repositories/               # Concrete SQLite repositories
│   │   │       ├── habitRepository.ts      # Habit CRUD and archive queries
│   │   │       └── completionRepository.ts # Indexed completion logs and date range queries
│   │   ├── storage/
│   │   │   └── keyValueStorage.ts          # AsyncStorage/MMKV for user preferences
│   │   └── hardware/
│   │       ├── hapticsService.ts           # Expo Haptics tactile vibrations
│   │       └── notificationService.ts      # Expo Notifications channel & alarm scheduler
│   └── store/                              # 8. EPHEMERAL APPLICATION STATE (Zustand)
│       ├── habitStore.ts                   # In-memory habit cache & optimistic updates
│       ├── preferencesStore.ts             # Day boundary hour, sound, vibration, theme
│       ├── toastStore.ts                   # In-app toast dispatcher
│       └── splashStore.ts                  # App startup splash state
├── testing/                                # 9. AUTOMATED TEST SUITES
│   ├── unit/
│   │   ├── streakEngine.test.ts            # Comprehensive streak edge-case unit tests
│   │   ├── frequency.test.ts               # Daily, weekly, interval schedule tests
│   │   └── dayBoundary.test.ts             # Timezone and 3:00 AM cutoff tests
│   └── run_all_test_scripts.sh             # CI test runner (tsc --noEmit + jest)
├── tsconfig.json                           # TypeScript compiler configuration & path aliases
└── version.json                            # Single-source version and versionCode tracker
```

---

## 2. File Disposition Plan (Current vs Target)

| Current File in Repository | Target Disposition | Rationale |
| :--- | :--- | :--- |
| `index.ts` (Root) | **Delete** | Dead code; bypassed by `expo-router/entry`. |
| `App.tsx` (Root) | **Delete** | Dead code; Expo boilerplate stub. |
| `src/db/schema.ts` | **Delete & Replace** | Unused Postgres Drizzle schema. Replace with `src/infrastructure/database/schema.ts` (SQLite). |
| `src/app/(tabs)/index.tsx` | **Refactor** | Convert from Finance Dashboard to **Today's Habits Feed** (<150 lines). |
| `src/app/(tabs)/budget.tsx` | **Replace** | Replaced by `habits.tsx` (Habit Management List). |
| `src/app/(tabs)/transactions.tsx` | **Replace** | Replaced by `analytics.tsx` (Streaks, Heatmap, History). |
| `src/app/(tabs)/ledger.tsx` | **Delete** | Financial debts screen; not applicable to Habit Tracker. |
| `src/app/(tabs)/profile.tsx` | **Refactor** | Adapt settings for Day-Boundary cutoff, habit data export, theme. |
| `src/app/accounts.tsx` | **Delete** | Bank accounts modal; not applicable to Habit Tracker. |
| `src/app/categories.tsx` | **Adapt** | Adapt for Habit Categories (Health, Work, Mindfulness, Fitness). |
| `src/components/common/*` | **Keep & Reuse** | Core UI primitives (`GlassCard`, `CustomTabBar`, `AppText`, `CustomButton`, `Toast`, `SplashOverlay`). |
| `src/constants/*` | **Keep & Augment** | Retain design system; add habit color palettes to `Colors.ts`. |
| `src/utils/moneyMath.ts` | **Delete** | Expense cent math; replaced by `src/domain/streaks/streakEngine.ts`. |
| `src/utils/calculator.ts` | **Delete** | Financial arithmetic parser; not needed in Habit Tracker. |
| `plugins/withAndroidSigning.js` | **Harden** | Refactor to read secrets via `System.getenv()` without plaintext leaks. |
| `scripts/*` | **Keep & Retain** | Reusable one-click Google Play AAB and version-bumping automation. |

---

## 3. Path Mapping Configuration (`tsconfig.json`)

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@domain/*": ["./src/domain/*"],
      "@components/*": ["./src/components/*"],
      "@constants/*": ["./src/constants/*"],
      "@features/*": ["./src/features/*"],
      "@hooks/*": ["./src/hooks/*"],
      "@infrastructure/*": ["./src/infrastructure/*"],
      "@store/*": ["./src/store/*"]
    }
  },
  "include": [
    "**/*.ts",
    "**/*.tsx",
    ".expo/types/**/*.d.ts",
    "expo-env.d.ts",
    ".expo/types/**/*.ts"
  ]
}
```
