# 01. Existing Project Architectural Audit: WhereCash

> **Executive Audit Report**  
> **Date of Audit:** October 22, 2026  
> **Target Application:** WhereCash (`wherecash` / `MoneyApp`)  
> **Repository Identity:** `sakilobm/wherecash` (`git@github.com:sakilobm/wherecash.git`)  
> **Inspected Branch:** `master`  
> **Inspected Commit:** `770c1d5d90fee370c3c29f54167b9570609aba68` (`Docs : Hub -> Modernize docs README with architecture flowcharts, badges, and multi-app build guide`)  
> **Local Workspace Path:** `c:\Users\sowbh\Desktop\MoneyApp`

---

## 1. Executive Summary

WhereCash is an offline-first, client-side personal finance and expense tracking mobile application built on the **Expo SDK 56 (Canary/Pre-release channel)**, **React Native 0.85.3**, and **React 19.2.3**. The application emphasizes high-framerate visual polish, tactile haptic feedback, Reanimated worklets on the UI thread, and zero-floating-point monetary calculations using fixed-point integer cents.

The codebase displays advanced ergonomic frontend engineering and multi-environment Android release automation, alongside noticeable architectural artifacts: an unused Drizzle ORM/Supabase schema layer, phantom root entry files, screen file line-count discrepancies against internal architectural standards, and absent automated unit test / linting pipelines.

---

## 2. Actual Technology Stack & Version Matrix

All versions have been verified directly against [`package.json`](file:///c:/Users/sowbh/Desktop/MoneyApp/package.json), [`package-lock.json`](file:///c:/Users/sowbh/Desktop/MoneyApp/package-lock.json), and [`tsconfig.json`](file:///c:/Users/sowbh/Desktop/MoneyApp/tsconfig.json):

| Category | Technology | Declared Version (`package.json`) | Resolved Version (`package-lock.json`) | Purpose & Implementation Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Mobile Framework** | Expo SDK | `~56.0.9` | `56.0.9` | Prebuild workflow targeting Android (managed config plugins) |
| **Core Runtime** | React Native | `0.85.3` | `0.85.3` | Native Android application with Hermes JS engine |
| **UI Library** | React | `19.2.3` | `19.2.3` | Concurrent React features |
| **Language** | TypeScript | `~6.0.3` | `6.0.3` | Strict type checking (`strict: true`, `noImplicitAny: true`) |
| **Navigation** | Expo Router | `^56.2.9` | `56.2.9` | File-based routing rooted at `src/app` |
| **State Management** | Zustand | `^5.0.14` | `5.0.14` | 17 modular stores with selective subscriptions |
| **Persistence** | AsyncStorage | `2.2.0` | `2.2.0` | `@react-native-async-storage/async-storage` via `createJSONStorage` |
| **Animations** | Reanimated | `4.3.1` | `4.3.1` | `react-native-reanimated` with Babel plugin |
| **Worklets** | RN Worklets | `0.8.3` | `0.8.3` | `react-native-worklets` UI-thread execution |
| **Gestures** | Gesture Handler | `~2.31.1` | `2.31.1` | `react-native-gesture-handler` root integration |
| **Vector Icons** | Expo Icons | `^15.1.1` | `15.1.1` | `@expo/vector-icons` (Ionicons outline badges) |
| **Typography** | Google Fonts | `^0.4.2` / `^0.4.1` | Inter & Poppins | `@expo-google-fonts/inter`, `@expo-google-fonts/poppins` |
| **Haptics** | Expo Haptics | `^56.0.3` | `56.0.3` | Tactile device vibrations with global monkey-patch |
| **Security** | Secure Store | `^56.0.4` | `56.0.4` | `expo-secure-store` with Face ID entitlement |
| **Notifications** | Expo Notifications | `~56.0.17` | `56.0.17` | Local push notification channel scheduling |
| **Date Handling** | date-fns | `^4.4.0` | `4.4.0` | Calendar normalization and relative date math |
| **Ghost Backend** | Drizzle ORM | `^0.45.2` | `0.45.2` | Defined in `src/db/schema.ts`; **unused at runtime** |
| **Ghost Client** | Supabase JS | `^2.108.0` | `2.108.0` | Installed in `package.json`; **zero imports in codebase** |

---

## 3. Actual Project Tree

```text
MoneyApp/
├── .agents/                                # Agent custom rules & skills
│   ├── rules/
│   │   └── software-architect.md          # Headless UI refactoring rules
│   └── skills/
│       └── financial-ux-architecture/     # Financial screen UX & <150 line rules
├── .env.development                        # Dev environment config (com.wherecash.app.dev)
├── .env.local                              # Local machine keystore secrets (gitignored)
├── .env.production                         # Prod environment config (com.wherecash.app)
├── .gitignore                              # Git exclusion rules
├── AGENTS.md                               # Versioned Expo SDK documentation directive
├── App.tsx                                 # [ORPHAN] Boilerplate default React Native App
├── ARCHITECTURE_DIAGRAM.mmd                # Mermaid system architecture diagram
├── ARCHITECTURE_DOCUMENTATION.md           # Master architecture & feature specifications
├── CHANGELOG.md                            # Version change history
├── CLAUDE.md                               # Dev instructions marker
├── android/                                # Generated native Android project (Expo Prebuild)
│   ├── app/
│   │   ├── build.gradle                    # Injected with release signing config
│   │   └── src/main/AndroidManifest.xml
│   ├── build.gradle
│   ├── gradle.properties
│   └── settings.gradle
├── app.config.js                           # Dynamic Expo configuration & env bootstrapping
├── app.json                                # Static config stub (contains only {})
├── assets/                                 # App icons, splash screens, foreground/monochrome
├── babel.config.js                         # Babel presets, module-resolver aliases, Reanimated
├── docs/                                   # Architectural documentation hub
│   ├── DEVELOPER_GUIDE.md                  # Screen refactoring & Android traps guide
│   ├── MULTI_APP_ENV_BUILD_GUIDE.md        # Side-by-side app build & release guide
│   └── README.md                           # Master documentation index & architecture overview
├── index.ts                                # [ORPHAN] Root entry file registering App.tsx
├── my-new-app.keystore                     # Android release signing keystore
├── package.json                            # App dependencies, version, build scripts
├── package-lock.json                       # Dependency lockfile (lockfileVersion: 3)
├── plugins/
│   └── withAndroidSigning.js               # Expo Config Plugin injecting Gradle signing
├── scripts/
│   ├── build-prod-aab.js                   # Automated one-click Google Play AAB release builder
│   └── export-build.js                     # Unified version-bumping and build wrapper
├── src/
│   ├── app/                                # Expo Router file-based route tree
│   │   ├── (tabs)/                         # Bottom tabs layout & screens
│   │   │   ├── _layout.tsx                 # Tabs shell rendering CustomTabBar
│   │   │   ├── budget.tsx                  # Monthly budget & planned bills screen
│   │   │   ├── index.tsx                   # Home dashboard screen
│   │   │   ├── ledger.tsx                  # Hand-to-hand debts & loans screen
│   │   │   ├── profile.tsx                 # Settings, backup, import, currency screen
│   │   │   └── transactions.tsx            # Activity feed & transaction history
│   │   ├── _layout.tsx                     # Root Stack navigator, providers, splash overlay
│   │   ├── accounts.tsx                    # Multi-account management modal screen
│   │   ├── analytics.tsx                   # Financial analytics & charts screen
│   │   ├── categories.tsx                  # Category management modal screen
│   │   ├── index.tsx                       # Auth gate redirector
│   │   ├── notifications.tsx               # Notification & reminder center screen
│   │   └── onboarding.tsx                  # First-run welcome & currency setup screen
│   ├── components/                         # Atomic, shared, and screen-specific UI widgets
│   │   ├── accounts/                       # Account cards, action bar, cash flow widgets
│   │   ├── activity/                       # Sticky header, filter sheet, search inputs
│   │   ├── analytics/                      # Cash flow bars, trend line, donut widgets
│   │   ├── budget/                         # Budget overview, progress rings, timeline
│   │   ├── categories/                     # Category forms, icon picker grids
│   │   ├── home/                           # Home balance card, quick actions, spending
│   │   ├── notifications/                  # Notification cards, tab bar, FAB, empty states
│   │   ├── profile/                        # Import sheet, backup sheet, notif settings
│   │   ├── transactions/                   # Transaction list items, filter chips
│   │   ├── tutorial/                       # Spotlight modal, step card, glowing frame
│   │   ├── AppHeader.tsx                   # Unified top navigation header
│   │   ├── AppText.tsx                     # Typography component with anti-clipping tokens
│   │   ├── CustomButton.tsx                # Tactile haptic button with loading state
│   │   ├── CustomTabBar.tsx                # Glassmorphic floating bottom navigation
│   │   ├── GlassCard.tsx                   # Frosted glassmorphism container
│   │   ├── LoadingOverlay.tsx              # App-wide blocking progress overlay
│   │   ├── SplashOverlay.tsx               # Animated luxury intro splash screen
│   │   └── Toast.tsx                       # Global toast notification container
│   ├── constants/                          # Design tokens, themes, typography, dimensions
│   │   ├── BlurConfigs.ts                  # iOS/Android glass blur intensities
│   │   ├── Colors.ts                       # Unified semantic color tokens
│   │   ├── Dimensions.ts                   # Layout spacing, border radii, elevation
│   │   ├── Typography.ts                   # Font families, sizes, font-padding guards
│   │   └── themes.ts                       # LightTheme and DarkTheme definitions
│   ├── db/
│   │   └── schema.ts                       # Drizzle ORM / Supabase PG schema definitions
│   ├── features/                           # Headless logic layer partitioned by domain
│   │   ├── accounts/hooks/                 # useAccountsScreen.ts
│   │   ├── analytics/hooks/                # useAnalyticsScreen.ts
│   │   ├── budget/                         # useBudgets.ts, usePlannedPayments.ts, budgetService.ts
│   │   ├── categories/hooks/               # useCategoriesScreen.ts
│   │   ├── dashboard/                      # useHomeScreen.ts, useDashboardData.ts, dashboardService.ts
│   │   ├── ledger/                         # useLedger.ts, useLoans.ts, useLedgerScreen.ts
│   │   ├── notifications/                  # useNotificationsScreen.ts, notificationService.ts
│   │   ├── onboarding/hooks/               # useOnboardingScreen.ts
│   │   ├── profile/hooks/                  # useProfile.ts, useProfileScreen.ts
│   │   ├── transactions/                   # useTransactions.ts, balanceCalculator.ts, numpad.ts
│   │   └── tutorial/                       # useTutorialSpotlight.ts, useInteractiveGuides.ts, tutorialStore.ts
│   ├── hooks/                              # Universal utility React hooks
│   │   ├── useAuth.ts                      # Auth store selector wrapper
│   │   ├── useCachedFonts.ts               # Google Fonts async preloader
│   │   ├── useFormatCurrency.ts            # Currency formatter with symbol placement
│   │   ├── useKeyboardHeight.ts            # Android WindowInsets keyboard listener
│   │   └── useTheme.ts                     # Active theme resolver (light/dark)
│   ├── services/
│   │   └── hapticsService.ts               # Device vibration & monkey-patch service
│   ├── store/                              # Zustand global state slices & persistence
│   │   ├── accountStore.ts                 # Account balances, account CRUD
│   │   ├── authStore.ts                    # User session state & onboarding completion
│   │   ├── budgetStore.ts                  # Category expenditure limits
│   │   ├── categoryStore.ts                # System and custom category definitions
│   │   ├── ledgerStore.ts                  # Hand-to-hand debt records & partial repayments
│   │   ├── loadingStore.ts                 # Global asynchronous loading spinner
│   │   ├── loansStore.ts                   # Amortization, EMIs, interest, loan records
│   │   ├── notificationStore.ts            # In-app notifications & permission tracking
│   │   ├── plannedPaymentDraftStore.ts     # Draft form state for upcoming bills
│   │   ├── plannedPaymentsStore.ts         # Scheduled & recurring bill records
│   │   ├── preferencesStore.ts             # Display currency, number format settings
│   │   ├── resetAllStores.ts               # Emergency factory reset orchestrator
│   │   ├── seedDemoData.ts                 # Comprehensive financial demo mock seeder
│   │   ├── splashStore.ts                  # Custom splash screen animation lifecycle
│   │   ├── storage.ts                      # AsyncStorage adapter & clearAllPersistedData
│   │   ├── themeStore.ts                   # Light/dark mode state
│   │   ├── toastStore.ts                   # Toast queue dispatching
│   │   ├── transactionStore.ts             # Primary transaction ledger & running balance
│   │   └── types.ts                        # Global store domain interfaces
│   └── utils/                              # Financial math, backups, exports, calculator
│       ├── backupManager.ts                # JSON backup export and restore engine
│       ├── calculator.ts                   # 2-Pass Shunting-Yard arithmetic parser
│       ├── exportManager.ts                # CSV and text financial export serializer
│       └── moneyMath.ts                    # Integer cents / fixed-point arithmetic
├── testing/
│   └── run_all_test_scripts.sh             # Bash runner triggering `npx tsc --noEmit`
└── version.json                            # Canonical single-source versioning metadata
```

---

## 4. App Entry Point & Startup Path

### 4.1 Resolution Flow
1. **Package Entry (`package.json:4`)**:
   `"main": "expo-router/entry"` directs the Metro bundler to Expo Router's core entrypoint, bypassing any root JavaScript file.
2. **Router Root (`app.config.js:76-78`)**:
   ```javascript
   router: {
     root: "src/app"
   }
   ```
   Instructs Expo Router to mount the filesystem route tree from `src/app`.
3. **Root Layout (`src/app/_layout.tsx:23`)**:
   - Executes `applyGlobalHapticPatch()` to bind tactile response to interaction surfaces.
   - Calls `SplashScreen.preventAutoHideAsync()` to hold the native splash window.
   - Instantiates `useCachedFonts()` to preload Inter and Poppins font assets.
   - Mounts `GestureHandlerRootView` at root with dynamic background color from `useThemeStore`.
   - Initializes notification listener and channel via `@features/notifications/services/notificationService`.
   - Runs safety check: verifies if an uncompleted onboarding demo snapshot exists in AsyncStorage via `hasDemoSnapshot()`; if detected, triggers `undoDemoData()` to protect user data from corruption.
   - Dismisses `SplashOverlay` only once `animationFinished && (fontsLoaded || fontError) && appReady`.
4. **Traffic Director (`src/app/index.tsx:11`)**:
   - Reads `isAuthenticated` and `isLoading` from `useAuthStore`.
   - While `isLoading === true` (Zustand rehydrating from `AsyncStorage`), renders a transparent placeholder.
   - If `!isAuthenticated`, issues `<Redirect href="/onboarding" />`.
   - If `isAuthenticated`, issues `<Redirect href="/(tabs)" />`.
5. **Tabs Entry (`src/app/(tabs)/_layout.tsx`)**:
   - Renders `<Tabs>` wrapped by `CustomTabBar` with routes: `index` (Home), `transactions` (Activity), `budget` (Budget), and `profile` (Profile).

### 4.2 Orphaned Entry Files Bug
At the root directory, two legacy boilerplate files exist:
- [`index.ts`](file:///c:/Users/sowbh/Desktop/MoneyApp/index.ts): Calls `registerRootComponent(App)` from `./App`.
- [`App.tsx`](file:///c:/Users/sowbh/Desktop/MoneyApp/App.tsx): Contains default Expo boilerplate: `<Text>Open up App.tsx to start working on your app!</Text>`.

Because `package.json` specifies `"main": "expo-router/entry"`, neither `index.ts` nor `App.tsx` is executed during app startup. The production console silencing logic located inside `index.ts:6-11` (`console.log = () => {}`) is currently **dead code** and does not run.

---

## 5. Navigation & Routing Topology

The application relies on Expo Router v56 with typed routes (`experiments.typedRoutes: true` in `app.config.js:104-106`).

```mermaid
graph TD
    classDef stack fill:#1e293b,stroke:#38bdf8,stroke-width:2px,color:#fff;
    classDef tab fill:#064e3b,stroke:#34d399,stroke-width:2px,color:#fff;
    classDef modal fill:#4c1d95,stroke:#a78bfa,stroke-width:2px,color:#fff;

    Root["src/app/_layout.tsx<br/>[Root Stack]"]:::stack

    Root --> EntryGate["src/app/index.tsx<br/>[Redirect Gate]"]:::stack
    EntryGate -->|!isAuthenticated| Onboarding["src/app/onboarding.tsx<br/>[Welcome & Setup]"]:::stack
    EntryGate -->|isAuthenticated| Tabs["src/app/(tabs)/_layout.tsx<br/>[Tabs Navigator]"]:::tab

    Tabs --> TabHome["(tabs)/index.tsx<br/>Home Dashboard"]:::tab
    Tabs --> TabActivity["(tabs)/transactions.tsx<br/>Activity & History"]:::tab
    Tabs --> TabBudget["(tabs)/budget.tsx<br/>Budgets & Bills"]:::tab
    Tabs --> TabProfile["(tabs)/profile.tsx<br/>Profile & Settings"]:::tab

    Root --> ModalAccounts["src/app/accounts.tsx<br/>(Modal: slide_from_bottom)"]:::modal
    Root --> ModalCategories["src/app/categories.tsx<br/>(Modal: slide_from_bottom)"]:::modal
    Root --> ScreenNotifications["src/app/notifications.tsx<br/>(Stack: slide_from_right)"]:::stack
    Root --> ScreenAnalytics["src/app/analytics.tsx<br/>(Stack: slide_from_right)"]:::stack
```

### Route Configurations (`src/app/_layout.tsx:107-115`):
- `index`: Root redirect gate (no header).
- `onboarding`: Welcome screen (`animation: 'fade'`, `gestureEnabled: false`).
- `(tabs)`: Bottom tabs shell (`animation: 'fade'`).
- `accounts`: Account manager (`animation: 'slide_from_bottom'`, `presentation: 'modal'`).
- `categories`: Category manager (`animation: 'slide_from_bottom'`, `presentation: 'modal'`).
- `notifications`: Notification feed (`animation: 'slide_from_right'`).
- `analytics`: Multi-chart dashboard (`animation: 'slide_from_right'`).

---

## 6. State Management, Persistence & Data Flows

### 6.1 State Architecture
Global state is built on **Zustand 5** (`zustand: ^5.0.14`). Rather than a single monolithic store, the app uses 17 domain-specific slices located in [`src/store/`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/store/):

```mermaid
graph LR
    classDef ui fill:#0f172a,stroke:#38bdf8,stroke-width:1px,color:#fff;
    classDef hook fill:#1e1b4b,stroke:#818cf8,stroke-width:1px,color:#fff;
    classDef store fill:#701a75,stroke:#f472b6,stroke-width:1px,color:#fff;
    classDef storage fill:#064e3b,stroke:#34d399,stroke-width:1px,color:#fff;

    View["View Shells & Modals"]:::ui
    Hook["Headless Feature Hooks<br/>(src/features/*/hooks/)"]:::hook
    Stores["Zustand Multi-Stores<br/>(transactionStore, accountStore, loansStore, etc.)"]:::store
    Storage["AsyncStorage<br/>(JSON Key-Value Storage)"]:::storage

    View -->|User Action| Hook
    Hook -->|Mutations & Queries| Stores
    Stores -->|Selective Subscriptions| Hook
    Hook -->|Props & Handlers| View
    Stores <-->|persist middleware| Storage
```

### 6.2 Persistence Mechanism
All persistent stores use Zustand's `persist` middleware backed by [`zustandStorage`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/store/storage.ts:4):
```typescript
export const zustandStorage = createJSONStorage(() => AsyncStorage);
```
Key storage identifiers registered in `clearAllPersistedData()`:
- `wc-transactions`: Transaction history
- `wc-accounts`: Accounts & opening balances
- `wc-categories`: System & custom categories
- `wc-budgets`: Category expenditure limits
- `wc-planned-payments`: Upcoming and recurring bills
- `wc-ledger`: Hand-to-hand debts
- `wc-loans`: Formal loans and EMI tracking
- `wc-theme`: User theme selection (`light` / `dark`)
- `wc-notifications`: Notification logs
- `wc-auth`: User session (`src/store/authStore.ts:26`)

### 6.3 Multi-Store Coordination Example: Loan Installment Repayment
Orchestrated inside [`src/features/ledger/hooks/useLoans.ts`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/features/ledger/hooks/useLoans.ts):
1. **Loan Increment**: Updates `amountPaid`, `completedPayments`, and computes `nextPaymentDate` in `loansStore`.
2. **Ledger Posting**: Generates a new transaction (`source: 'loan'`, category: `'Loan Payment'`) in `transactionStore`.
3. **Balance Adjustment**: Deducts the EMI amount from the linked account in `accountStore`.
4. **Alarm Rescheduling**: Calls `notificationService` to cancel the prior reminder and schedule the next monthly alert.
5. **Rollback Action**: An "Undo" handler reverses the loan payment counter, rolls back the payment date, purges the created transaction, and restores the source account balance.

---

## 7. Database & ORM Analysis: Expectations vs Reality

[`src/db/schema.ts`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/db/schema.ts) contains 162 lines of Drizzle ORM definitions for PostgreSQL/Supabase:
- `budgets` table
- `planned_payments` table
- `loans_and_debts` table
- `hand_to_hand_ledger` table
- `ledger_partial_returns` table

### Critical Architectural Finding
1. **Zero Runtime Imports**: Neither `src/db/schema.ts` nor `@supabase/supabase-js` is imported by any feature, screen, or store module.
2. **Missing Local SQLite Driver**: `expo-sqlite` is **not installed** in `package.json`. No SQLite database exists on the device.
3. **Decoupled Architecture**: All real persistence is executed strictly in JSON format over `@react-native-async-storage/async-storage`.
4. **Conclusion**: The Drizzle schema represents an aspirational backend or an abandoned server synchronization plan, but currently acts as inert code contributing dead weight (~8KB) to the repository.

---

## 8. Networking, API Client Patterns & Environment Loading

### 8.1 Networking Audit
- Grep searches for `fetch(`, `axios`, `XMLHttpRequest`, and `@supabase/supabase-js` across `src/` yield **zero results**.
- The application has **no active HTTP/REST/GraphQL network client**. It functions 100% offline.

### 8.2 Environment Resolution (`app.config.js:6-38`)
Environment loading uses a custom regex-based parser:
```javascript
function loadEnvFile(fileName) { ... }
const easProfile = process.env.EAS_BUILD_PROFILE || 'development';
const appEnv = process.env.APP_ENV || (easProfile === 'production' ? 'production' : 'development');
loadEnvFile(`.env.${appEnv}`);
loadEnvFile('.env.local');
```

- `.env.development` sets:
  - `APP_NAME="WhereCash (Dev)"`
  - `APP_PACKAGE="com.wherecash.app.dev"`
  - `EXPO_PUBLIC_API_URL="https://dev.api.wherecash.com"` (Unused)
- `.env.production` sets:
  - `APP_NAME="WhereCash"`
  - `APP_PACKAGE="com.wherecash.app"`
  - `EXPO_PUBLIC_API_URL="https://api.wherecash.com"` (Unused)
- `.env.local` sets:
  - `RELEASE_KEYSTORE_PATH`
  - `RELEASE_KEYSTORE_PASSWORD`
  - `RELEASE_KEY_ALIAS`
  - `RELEASE_KEY_PASSWORD`

---

## 9. Native Android/iOS Configuration & Plugins

### 9.1 Android Configuration
- Generated via Expo Prebuild (`npx expo prebuild --platform android`).
- Root Android files: [`android/build.gradle`](file:///c:/Users/sowbh/Desktop/MoneyApp/android/build.gradle), [`android/app/build.gradle`](file:///c:/Users/sowbh/Desktop/MoneyApp/android/app/build.gradle).
- Target SDK / Min SDK: Inherited from Expo SDK 56 defaults (Min SDK 24, Target SDK 35).
- JS Engine: Hermes (`hermesEnabled.toBoolean()` evaluates to true).

### 9.2 Custom Android Signing Config Plugin
[`plugins/withAndroidSigning.js`](file:///c:/Users/sowbh/Desktop/MoneyApp/plugins/withAndroidSigning.js) intercepts Expo Prebuild's Gradle generation:
1. Reads `RELEASE_KEYSTORE_PATH`, `RELEASE_KEYSTORE_PASSWORD`, `RELEASE_KEY_ALIAS`, and `RELEASE_KEY_PASSWORD` from `process.env`.
2. Inserts a `release { ... }` block inside `signingConfigs` in `android/app/build.gradle`.
3. Injects `signingConfig signingConfigs.release` into `buildTypes.release`.

### 9.3 iOS Status
No native `ios/` directory exists in the workspace. iOS bundle identifier (`com.wherecash.app`) and Face ID permission configurations are defined declaratively in `app.config.js:48-51, 95-99` for managed EAS builds.

---

## 10. Build Profiles, Application Identifiers & Release Process

### 10.1 Multi-App Coexistence Strategy
By assigning `com.wherecash.app.dev` in `.env.development` and `com.wherecash.app` in `.env.production`, developers can install both the debug development client and the release production build side-by-side on a single physical Android device without overwriting app data.

### 10.2 Release Automation Scripts
1. **Single-Source Versioning ([`version.json`](file:///c:/Users/sowbh/Desktop/MoneyApp/version.json))**:
   ```json
   {
     "version": "1.0.13",
     "versionCode": 13
   }
   ```
2. **Build Wrapper ([`scripts/export-build.js`](file:///c:/Users/sowbh/Desktop/MoneyApp/scripts/export-build.js))**:
   - Parses `--env` (`development` | `production`), `--bump` (`patch` | `minor` | `major` | `none`), and `--command`.
   - Auto-increments `version` and `versionCode` in `version.json`.
   - Runs `npx tsc --noEmit` before executing any build command.
   - Cleans the `dist/` directory on exports.
3. **One-Click Google Play AAB Generator ([`scripts/build-prod-aab.js`](file:///c:/Users/sowbh/Desktop/MoneyApp/scripts/build-prod-aab.js))**:
   - Sets `APP_ENV=production`, `EAS_BUILD_PROFILE=production`, `NODE_ENV=production`.
   - Bumps `version.json`.
   - Validates TypeScript integrity (`tsc --noEmit`).
   - Runs `npx expo prebuild --platform android --no-install`.
   - Compiles `.aab` via `gradlew bundleRelease` in `android/`.
   - Verifies the resulting artifact at `android/app/build/outputs/bundle/release/app-release.aab`.

---

## 11. Testing, Linting, Type Checking & Build Verification

### 11.1 Verification Commands and Outcomes
| Command | Tool | Config Location | Execution Outcome | Status |
| :--- | :--- | :--- | :--- | :--- |
| `npx tsc --noEmit` | TypeScript Compiler v6.0.3 | [`tsconfig.json`](file:///c:/Users/sowbh/Desktop/MoneyApp/tsconfig.json) | **Exit Code 0** (0 errors, 0 warnings) | ✅ Clean |
| `testing/run_all_test_scripts.sh` | Bash Test Runner | [`testing/run_all_test_scripts.sh`](file:///c:/Users/sowbh/Desktop/MoneyApp/testing/run_all_test_scripts.sh) | Runs `npx tsc --noEmit` | ✅ Clean |
| Unit Tests | Jest / Vitest | None | **Missing** (0 test suites found) | ⚠️ Absent |
| Linting | ESLint | None | **Missing** (no config, no dependency) | ⚠️ Absent |
| Code Formatting | Prettier | None | **Missing** (no config, no dependency) | ⚠️ Absent |

### 11.2 TypeScript Configuration (`tsconfig.json`)
Extends `expo/tsconfig.base` with path mapping aliases:
- `@/*` -> `./src/*`
- `@components/*` -> `./src/components/*`
- `@constants/*` -> `./src/constants/*`
- `@features/*` -> `./src/features/*`
- `@hooks/*` -> `./src/hooks/*`
- `@store/*` -> `./src/store/*`
- `@db/*` -> `./src/db/*`

---

## 12. Engineering Practices: Performance, Ergonomics, Security & Logging

### 12.1 Performance
- **Worklet Acceleration**: Offloads animations to the native UI thread using `react-native-worklets` and `react-native-reanimated`.
- **FlatList Virtualization**: Configured with strict rendering limits in [`transactions.tsx:160-165`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/app/(tabs)/transactions.tsx):
  ```typescript
  windowSize={5}
  initialNumToRender={5}
  maxToRenderPerBatch={10}
  removeClippedSubviews={true}
  ```
- **Component Memoization**: Repeating list elements ([`NotificationCard.tsx`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/components/notifications/NotificationCard.tsx), [`ReminderCard.tsx`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/components/notifications/ReminderCard.tsx)) are wrapped in `React.memo`.

### 12.2 Android Native Ergonomics
- **Font Padding Guard**: Custom fonts (`Inter`, `Poppins`) on Android suffer from trailing character truncation (e.g., "Expens" instead of "Expense"). Neutralized in [`Typography.ts`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/constants/Typography.ts) and [`AppText.tsx`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/components/AppText.tsx) using `includeFontPadding: false` and explicit vertical padding tokens.
- **WindowInsets Keyboard Lift**: [`useKeyboardHeight.ts`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/hooks/useKeyboardHeight.ts) tracks IME dimensions, padding bottom sheets to prevent inputs from sliding under the software keyboard.

### 12.3 Financial Precision Arithmetic
- All transactions, daily totals, running balance calculators ([`balanceCalculator.ts`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/features/transactions/utils/balanceCalculator.ts)), and math helpers ([`moneyMath.ts`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/utils/moneyMath.ts)) operate using integer cents to eradicate IEEE 754 floating-point drift.
- Embedded financial calculator keypad ([`calculator.ts`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/utils/calculator.ts)) uses a 2-pass Shunting-Yard tokenized parser instead of unsafe `eval()`.

### 12.4 Security & Secrets
- **Security Vulnerability in Prebuild**: [`plugins/withAndroidSigning.js:31-36`](file:///c:/Users/sowbh/Desktop/MoneyApp/plugins/withAndroidSigning.js) extracts the keystore password from `.env.local` and injects it as a plaintext string directly into [`android/app/build.gradle:103-105`](file:///c:/Users/sowbh/Desktop/MoneyApp/android/app/build.gradle):
  ```groovy
  signingConfigs {
      release {
          storeFile file("../../my-new-app.keystore")
          storePassword "c56184e00aaf9d3d8fec3b4a71062f1c4d883b5e50bdc1c9e6388befc9675d1f"
          keyAlias "my-key-alias"
          keyPassword "c56184e00aaf9d3d8fec3b4a71062f1c4d883b5e50bdc1c9e6388befc9675d1f"
      }
  }
  ```
  If the `android/` directory is ever unignored or committed, production keystore credentials become permanently compromised.

---

## 13. Discrepancies, Architectural Inconsistencies & Risks

### Discrepancy Matrix: Documented Standards vs Actual Source
| Feature / Screen | Architectural Documentation Claim | Actual Implementation | Violation Severity |
| :--- | :--- | :--- | :--- |
| **`analytics.tsx`** | *"Reduced src/app/analytics.tsx to a declarative orchestrator (< 130 lines)"* | **739 lines** (`src/app/analytics.tsx`) | 🔴 High |
| **`ledger.tsx`** | *"The main entry point file (in src/app/) must be reduced to a lean View Shell (< 150 lines)"* | **324 lines** (`src/app/(tabs)/ledger.tsx`) | 🔴 High |
| **`profile.tsx`** | *"View Shell strictly < 150 lines"* | **294 lines** (`src/app/(tabs)/profile.tsx`) | 🔴 High |
| **`onboarding.tsx`** | *"Declarative View Shell < 150 lines"* | **256 lines** (`src/app/onboarding.tsx`) | 🟡 Medium |
| **`index.tsx` (Home)** | *"Reduced index.tsx to an ultra-lean declarative shell (< 140 lines)"* | **214 lines** (`src/app/(tabs)/index.tsx`) | 🟡 Medium |
| **`transactions.tsx`** | *"Declarative View Shell < 150 lines"* | **193 lines** (`src/app/(tabs)/transactions.tsx`) | 🟡 Medium |
| **`accounts.tsx`** | *"Refactored accounts.tsx into a declarative view shell (< 150 lines)"* | **184 lines** (`src/app/accounts.tsx`) | 🟡 Medium |
| **Database Layer** | *"Zustand Multi-Stores + SQLite / Drizzle"* | No SQLite driver, Drizzle is unreferenced; **100% AsyncStorage** | 🔴 High |
| **Root Entrypoint** | `index.ts` silences console in production | `package.json` points to `expo-router/entry`; **`index.ts` never executes** | 🟡 Medium |
| **Keystore Signing** | Headless secure release signing | Injects plaintext keystore passwords into `build.gradle` | 🔴 High |
| **Test Coverage** | Automated quality gates claimed in documentation | **0 unit tests**, no Jest/Vitest runner configured | 🔴 High |

---

## 14. Candidate Reusable Patterns vs App-Specific Logic

### 14.1 Candidate Reusable Architecture Patterns
1. **Dynamic Multi-App Coexistence (`app.config.js` + `.env.*`)**:
   Clean mechanism for running development and production variants simultaneously on physical hardware with separated database namespaces.
2. **Shunting-Yard In-Modal Calculator Keypad ([`calculator.ts`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/utils/calculator.ts))**:
   Safe, tokenized arithmetic input system eliminating keyboard popping and `eval()` execution.
3. **Android Font-Padding Guard ([`Typography.ts`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/constants/Typography.ts))**:
   Standardized `includeFontPadding: false` and calculated line-height tokens preventing glyph clipping on custom fonts.
4. **Crash-Safe Demo Seeding ([`seedDemoData.ts`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/store/seedDemoData.ts))**:
   Pre-seed snapshotting to AsyncStorage allowing full rollback (`undoDemoData()`) if a user exits onboarding prematurely or encounters a crash.
5. **Fixed-Height Virtualized Sticky Header ([`ActivityStickyHeader.tsx`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/components/activity/ActivityStickyHeader.tsx))**:
   Decoupling search bars and filter modals from the sticky FlatList header to prevent touch-target dead zones.

### 14.2 App-Specific Domain Logic
1. **Hand-to-Hand Ledger Store ([`ledgerStore.ts`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/store/ledgerStore.ts))**:
   Informal personal peer-to-peer lending and borrowing records.
2. **EMI Loan Amortization Calculation ([`loansStore.ts`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/store/loansStore.ts))**:
   Installment tracking, counterparty records, and monthly interest projections.
3. **Chronological Running Balance Calculator ([`balanceCalculator.ts`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/features/transactions/utils/balanceCalculator.ts))**:
   Specific two-pass offset algorithm mapping transactions to per-account running balances.
