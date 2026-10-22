# 03. Target Project Structure & Layout Blueprint

> **Status:** `PROPOSED — PENDING APPROVAL`  
> **Target Framework:** Expo SDK 56 · Expo Router v56 · React Native 0.85.3  
> **Structural Convention:** Domain-Feature Modular Layout with Clean Architectural Envelopes

---

## 1. Directory Structure Overview

The proposed project layout eliminates legacy boilerplate artifacts (`index.ts`, `App.tsx`, ghost PostgreSQL schemas), introduces dedicated domain and infrastructure envelopes, and enforces strict separation of concerns:

```text
MoneyApp/
├── .agents/                                # AI Agent rules, skills, and architectural directives
│   ├── rules/
│   │   └── software-architect.md          # Headless UI refactoring rules
│   └── skills/
│       └── financial-ux-architecture/     # Financial UX (<150 line shells, Reanimated worklets)
├── .env.development                        # Dev environment (com.wherecash.app.dev)
├── .env.local                              # Machine-local private credentials (GITIGNORED)
├── .env.production                         # Production environment (com.wherecash.app)
├── .gitignore                              # Comprehensive native, secret, and node exclusion
├── AGENTS.md                               # Expo SDK 56 explicit documentation rule
├── android/                                # Generated native Android workspace (Expo Prebuild)
├── app.config.js                           # Dynamic environment resolver & Expo manifest generator
├── app.json                                # Static baseline configuration stub
├── assets/                                 # Brand assets, adaptive icons, splash screens
├── babel.config.js                         # Module-resolver path aliases & Reanimated plugin
├── docs/                                   # Architectural and operational documentation
│   └── architecture/                       # Formal system architecture specifications (01-12)
├── package.json                            # Dependencies, npm scripts, canonical Expo main entry
├── plugins/                                # Expo Config Plugins
│   └── withAndroidSigning.js               # Hardened Gradle keystore signing injector
├── scripts/                                # Automation scripts
│   ├── build-prod-aab.js                   # One-click automated production Google Play AAB pipeline
│   └── export-build.js                     # Unified version-bumping and compilation runner
├── src/                                    # Application source root
│   ├── app/                                # 1. PRESENTATION: Expo Router File-Based Route Tree
│   │   ├── (tabs)/                         # Bottom Navigation Tab Stack
│   │   │   ├── _layout.tsx                 # Tabs Shell rendering CustomTabBar (<60 lines)
│   │   │   ├── budget.tsx                  # Budget View Shell (<150 lines)
│   │   │   ├── index.tsx                   # Home Dashboard View Shell (<150 lines)
│   │   │   ├── ledger.tsx                  # Debts & Loans View Shell (<150 lines)
│   │   │   ├── profile.tsx                 # Settings & Tools View Shell (<150 lines)
│   │   │   └── transactions.tsx            # Activity Feed View Shell (<150 lines)
│   │   ├── _layout.tsx                     # Root App Shell: Providers, Theme, Splash (<130 lines)
│   │   ├── accounts.tsx                    # Accounts Modal View Shell (<150 lines)
│   │   ├── analytics.tsx                   # Refactored Analytics View Shell (<150 lines)
│   │   ├── categories.tsx                  # Categories Modal View Shell (<150 lines)
│   │   ├── index.tsx                       # Auth Gate & Hydration Redirector (<30 lines)
│   │   ├── notifications.tsx               # Notification Feed View Shell (<150 lines)
│   │   └── onboarding.tsx                  # First-run Welcome & Setup View Shell (<150 lines)
│   ├── components/                         # 2. PRESENTATION: Reusable & Atomic UI Components
│   │   ├── accounts/                       # Atomic account cards, action bars, cash flow widgets
│   │   ├── activity/                       # Sticky search headers, filter sheets
│   │   ├── analytics/                      # Cash flow bars, trend line charts, donut dials
│   │   ├── budget/                         # Budget overview hero, progress ring matrices
│   │   ├── categories/                     # Category cards, color/icon selectors
│   │   ├── common/                         # Universal UI primitives
│   │   │   ├── AmountText.tsx              # Numeric-formatted currency display
│   │   │   ├── AppHeader.tsx               # Top screen header with action buttons
│   │   │   ├── AppText.tsx                 # Font-padding safe typography component
│   │   │   ├── ConfirmModal.tsx            # Auto-stacking modal dialog
│   │   │   ├── CustomButton.tsx            # Tactile haptic touchable button
│   │   │   ├── CustomTabBar.tsx            # Liquid glassmorphic floating bottom bar
│   │   │   ├── DatePickerField.tsx         # Tactile platform calendar picker
│   │   │   ├── EmptyState.tsx              # Universal empty state layout
│   │   │   ├── FAB.tsx                     # Floating action button
│   │   │   ├── GlassCard.tsx               # Refractive glassmorphic backdrop container
│   │   │   ├── KeyboardAvoidingSheet.tsx   # Android WindowInsets keyboard protector
│   │   │   ├── LoadingOverlay.tsx          # Blocking circular progress modal
│   │   │   ├── ProgressBar.tsx             # Worklet-animated linear progress meter
│   │   │   ├── ProgressRing.tsx            # SVG circle progress dial with center badge
│   │   │   ├── SplashOverlay.tsx           # Luxury branded animated startup splash
│   │   │   └── Toast.tsx                   # Top-pinned animated message toast
│   │   ├── home/                           # Dashboard widgets (Balance card, quick actions)
│   │   ├── notifications/                  # Notification cards, tab bars, reminder FAB
│   │   ├── profile/                        # Backup/sync sheets, CSV import modals
│   │   └── tutorial/                       # Spotlight modal, step card, pulsing ring
│   ├── constants/                          # 3. DESIGN SYSTEM: Theme Tokens & Metrics
│   │   ├── BlurConfigs.ts                  # Glassmorphic intensity and saturation settings
│   │   ├── Colors.ts                       # Semantic color tokens (brand, surfaces, states)
│   │   ├── Dimensions.ts                   # Layout grid, spacing tokens, border radii
│   │   ├── Typography.ts                   # Typography scale and Android font metrics
│   │   └── themes.ts                       # LightTheme and DarkTheme contract definitions
│   ├── core/                               # 4. CROSS-CUTTING CORE: Utilities, Math & Ports
│   │   ├── errors/                         # Structured AppError model & error classification
│   │   ├── logger/                         # Production-safe logging & telemetry port
│   │   ├── math/                           # MoneyMath fixed-point integer cents engine
│   │   ├── parser/                         # Shunting-Yard arithmetic calculator engine
│   │   └── serialization/                  # CSV parser/serializer and JSON backup manager
│   ├── features/                           # 5. BUSINESS DOMAINS: Headless Feature Envelopes
│   │   ├── accounts/                       # Accounts Feature
│   │   │   ├── hooks/useAccountsScreen.ts  # Screen state, carousel index, action triggers
│   │   │   ├── services/accountService.ts  # Account aggregation & balance calculation
│   │   │   └── types.ts                    # Account domain types & form contracts
│   │   ├── analytics/                      # Analytics Feature
│   │   │   ├── hooks/useAnalyticsScreen.ts # Chart ranges, cash flow metrics, fullscreen
│   │   │   ├── services/analyticsService.ts# Savings trend calculations, category share
│   │   │   └── types.ts                    # Timeframe & aggregation contracts
│   │   ├── budget/                         # Budget & Planned Bills Feature
│   │   │   ├── hooks/useBudgetScreen.ts    # Budget limits, alerts, bill form states
│   │   │   ├── services/budgetService.ts   # Spending limit tracking, recurrent schedules
│   │   │   └── types.ts                    # Budget & planned payment contracts
│   │   ├── categories/                     # Categories Feature
│   │   │   ├── hooks/useCategoriesScreen.ts# Category CRUD, color assignment
│   │   │   └── types.ts                    # Category models
│   │   ├── dashboard/                      # Dashboard Feature
│   │   │   ├── hooks/useHomeScreen.ts      # Net worth hero, quick stats, spending overview
│   │   │   ├── services/dashboardService.ts# Monthly summaries, urgent payment alerts
│   │   │   └── types.ts                    # Dashboard view models
│   │   ├── ledger/                         # Debts, Hand-to-Hand & Loans Feature
│   │   │   ├── hooks/useLedgerScreen.ts    # Debts list, counterparty balance, settle up
│   │   │   ├── hooks/useLoans.ts           # Loan installments, EMI schedule, notification sync
│   │   │   ├── services/loanService.ts     # Amortization math, payment date roll-forward
│   │   │   └── types.ts                    # Loan, counterparty, debt contracts
│   │   ├── notifications/                  # Notification Feature
│   │   │   ├── hooks/useNotificationsScreen.ts # Read/unread toggles, reminder scheduling
│   │   │   ├── services/notificationService.ts # Expo notification channels & scheduling
│   │   │   └── types.ts                    # Notification item interfaces
│   │   ├── onboarding/                     # Onboarding Feature
│   │   │   ├── hooks/useOnboardingScreen.ts# Wizard steps, base currency setup, demo data
│   │   │   └── types.ts                    # Onboarding state machine
│   │   ├── profile/                        # Profile & Data Tools Feature
│   │   │   ├── hooks/useProfileScreen.ts   # Export, import, reset triggers, theme choice
│   │   │   └── types.ts                    # Settings contracts
│   │   ├── transactions/                   # Transactions Feature
│   │   │   ├── hooks/useActivityScreen.ts  # Filter queries, date groupings, search state
│   │   │   ├── hooks/useTransactions.ts    # CRUD handlers, pagination, quick adds
│   │   │   ├── services/balanceCalculator.ts # Chronological running balance engine
│   │   │   └── types.ts                    # Transaction models, filter options
│   │   └── tutorial/                       # Spotlight Walkthrough Feature
│   │       ├── hooks/useTutorialSpotlight.ts# Step coordinates, Reanimated pulse driver
│   │       ├── store/tutorialStore.ts      # Completed tours persistence
│   │       └── utils/layout.ts             # Element coordinate calculation
│   ├── hooks/                              # 6. UNIVERSAL REACT HOOKS
│   │   ├── useCachedFonts.ts               # Google Fonts async preloader
│   │   ├── useFormatCurrency.ts            # Currency formatter with symbol placement
│   │   ├── useKeyboardHeight.ts            # Android WindowInsets software keyboard tracker
│   │   └── useTheme.ts                     # Active theme resolver (light/dark)
│   ├── infrastructure/                     # 7. INFRASTRUCTURE & ADAPTERS (New Layer)
│   │   ├── database/                       # Embedded SQLite Database (Replacing AsyncStorage)
│   │   │   ├── migrations/                 # Versioned SQL migration files
│   │   │   ├── client.ts                   # SQLite client factory (expo-sqlite)
│   │   │   └── schema.ts                   # Typed table schemas & relation definitions
│   │   ├── storage/                        # Persistent Storage Adapters
│   │   │   ├── mmkvAdapter.ts              # High-speed key-value cache (or AsyncStorage)
│   │   │   └── secureStoreAdapter.ts       # Hardware biometric & secret storage
│   │   └── hardware/                       # Hardware Adapters
│   │       ├── hapticsAdapter.ts           # Expo Haptics wrapper with profile levels
│   │       └── notificationsAdapter.ts     # System channel registration & alarm scheduler
│   └── store/                              # 8. APPLICATION STATE (Zustand 5 Slices)
│       ├── accountStore.ts                 # Account balances, account CRUD
│       ├── authStore.ts                    # Session authentication state
│       ├── budgetStore.ts                  # Category budget limits
│       ├── categoryStore.ts                # System and custom category definitions
│       ├── ledgerStore.ts                  # Hand-to-hand debt records & partial repayments
│       ├── loadingStore.ts                 # App-wide blocking progress state
│       ├── loansStore.ts                   # Formal loans, EMI amortization records
│       ├── notificationStore.ts            # In-app notifications & permission tracking
│       ├── plannedPaymentDraftStore.ts     # Draft form state for upcoming bills
│       ├── plannedPaymentsStore.ts         # Scheduled & recurring bill records
│       ├── preferencesStore.ts             # Display currency, number formatting rules
│       ├── resetAllStores.ts               # Emergency factory reset orchestrator
│       ├── seedDemoData.ts                 # Financial demo data seeder & snapshot rollback
│       ├── splashStore.ts                  # Custom splash screen animation lifecycle
│       ├── themeStore.ts                   # Light/dark mode selection
│       ├── toastStore.ts                   # Toast queue dispatching
│       ├── transactionStore.ts             # Primary transaction ledger
│       └── types.ts                        # Store state & action interfaces
├── testing/                                # 9. TEST RUNNERS & FIXTURES
│   ├── mocks/                              # Hardware & store mocks for automated tests
│   ├── unit/                               # Jest unit tests (MoneyMath, Calculator, Stores)
│   └── run_all_test_scripts.sh             # CI test execution runner
├── tsconfig.json                           # TypeScript compiler configuration & path aliases
└── version.json                            # Canonical single-source versioning metadata
```

---

## 2. Path Mapping & Module Resolution Configuration

### 2.1 `tsconfig.json` Path Mappings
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
      "@components/*": ["./src/components/*"],
      "@constants/*": ["./src/constants/*"],
      "@core/*": ["./src/core/*"],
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
  ],
  "exclude": [
    "node_modules",
    "dist",
    "android",
    "ios"
  ]
}
```

### 2.2 `babel.config.js` Synchronized Aliases
```javascript
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./src'],
          alias: {
            '@': './src',
            '@components': './src/components',
            '@constants': './src/constants',
            '@core': './src/core',
            '@features': './src/features',
            '@hooks': './src/hooks',
            '@infrastructure': './src/infrastructure',
            '@store': './src/store',
          },
          extensions: ['.ts', '.tsx', '.js', '.jsx', '.json'],
        },
      ],
      'react-native-reanimated/plugin',
    ],
  };
};
```

---

## 3. Deprecation and Decommissioning Plan

| Target File / Directory | Current Status | Decommissioning Action | Rationale |
| :--- | :--- | :--- | :--- |
| `index.ts` (Root) | Dead code (calls `App.tsx`) | **Delete** | `package.json` specifies `"main": "expo-router/entry"`; `index.ts` never executes. Move production console suppression to `src/app/_layout.tsx`. |
| `App.tsx` (Root) | Dead code (boilerplate view) | **Delete** | Unused stub created by Expo template; confusing to developers. |
| `src/db/schema.ts` | Dead code (PostgreSQL Drizzle) | **Delete & Replace** | Defines PostgreSQL tables that are never imported or connected. Replace with `src/infrastructure/database/schema.ts` targeting local SQLite. |
| `app.json` | Stub containing `{}` | **Consolidate** | All configuration is dynamic in `app.config.js`. Keep minimal valid JSON `{ "expo": {} }` for tooling compatibility. |
| Inline Keystore Passwords | Injected in `build.gradle` | **Refactor** | Modify `plugins/withAndroidSigning.js` to reference environment variables via Gradle properties without writing plaintext values into generated files. |
| Monolithic Screens (`analytics.tsx`) | 739 lines | **Refactor into Sub-widgets** | Extract inline charts into `src/components/analytics/` and hooks into `src/features/analytics/hooks/`. Reduce `analytics.tsx` to <150 lines. |
