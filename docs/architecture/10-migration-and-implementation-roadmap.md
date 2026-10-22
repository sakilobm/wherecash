# 10. Migration Strategy, Phased Roadmap & Risk Management

> **Status:** `PROPOSED — PENDING APPROVAL`  
> **Target Framework:** Expo SDK 56 · React Native 0.85.3 · TypeScript 6  
> **Execution Model:** Zero-Downtime Incremental Migration with Rollback Safeties

---

## 1. Migration Overview & Phased Roadmap

To evolve WhereCash safely without destabilizing working screens or corrupting user data, the migration is partitioned into **5 sequential phases**:

```mermaid
gantt
    title WhereCash Architecture Modernization Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1: Security & Cleanup
    Decommission Orphaned Files (index.ts, App.tsx) :p1a, 2026-11-01, 2d
    Harden Gradle Keystore Plugin (withAndroidSigning) :p1b, after p1a, 2d
    Setup Jest, ESLint & Prettier Quality Gates       :p1c, after p1b, 3d

    section Phase 2: Core Contracts
    Implement AppError & Production Logger Port       :p2a, after p1c, 2d
    Validate Environment via Zod (envSchema.ts)       :p2b, after p2a, 2d
    Standardize Integer Cents MoneyMath across Stores :p2c, after p2b, 4d

    section Phase 3: Screen Refactoring
    Refactor analytics.tsx (739 lines -> <150 lines)  :p3a, after p2c, 3d
    Refactor ledger.tsx (324 lines -> <150 lines)     :p3b, after p3a, 2d
    Refactor profile.tsx (294 lines -> <150 lines)    :p3c, after p3b, 2d
    Refactor onboarding.tsx & index.tsx               :p3d, after p3c, 2d

    section Phase 4: Persistence Upgrade
    Install expo-sqlite & Setup Typed Schema          :p4a, after p3d, 3d
    Write One-Time AsyncStorage -> SQLite Migrator    :p4b, after p4a, 3d
    Decommission Ghost PostgreSQL Drizzle Schemas     :p4c, after p4b, 1d

    section Phase 5: Verification & Release
    End-to-End Jest & Typecheck Validation            :p5a, after p4c, 2d
    Google Play Production AAB Build Verification     :p5b, after p5a, 2d
```

---

## 2. Phase-by-Phase Execution Details

### Phase 1: Security Hardening & Dead-Code Decommissioning (Low Risk)
* **Goal**: Eradicate credential leaks and eliminate phantom entrypoints.
* **Actions**:
  1. Delete root [`index.ts`](file:///c:/Users/sowbh/Desktop/MoneyApp/index.ts) and [`App.tsx`](file:///c:/Users/sowbh/Desktop/MoneyApp/App.tsx).
  2. Move production console silencing directly into the header of [`src/app/_layout.tsx`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/app/_layout.tsx).
  3. Refactor [`plugins/withAndroidSigning.js`](file:///c:/Users/sowbh/Desktop/MoneyApp/plugins/withAndroidSigning.js) to configure Gradle with `System.getenv()` instead of writing plaintext credentials into `android/app/build.gradle`.
  4. Install `jest`, `@types/jest`, `ts-jest`, `eslint`, and `prettier`. Configure `testing/run_all_test_scripts.sh` to run both `tsc --noEmit` and `jest`.
* **Verification**: `npx tsc --noEmit` passes; `npx expo prebuild --platform android` produces clean Gradle files without plaintext passwords.

---

### Phase 2: Core Contracts & Integer Cents Standardization (Medium Risk)
* **Goal**: Establish the structural foundation for financial safety and validated configuration.
* **Actions**:
  1. Create `src/core/errors/AppError.ts` and `src/core/logger/AppLogger.ts`.
  2. Create `src/core/config/envSchema.ts` with Zod schema validation.
  3. Standardize [`src/utils/moneyMath.ts`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/utils/moneyMath.ts) to enforce integer cents storage across all 17 Zustand store slices in [`src/store/`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/store/).
  4. Write automated unit tests for `moneyMath`, `calculator` (Shunting-Yard), and `backupManager`.
* **Verification**: All unit tests pass with 100% mathematical precision.

---

### Phase 3: Screen Refactoring to Strict <150 Line View Shells (Low Risk)
* **Goal**: Eliminate monolithic screen anti-patterns and satisfy the universal 3-tier standard.
* **Actions**:
  1. **`analytics.tsx` (739 lines)**:
     - Extract inline SVG charts into `src/components/analytics/CashFlowChart.tsx`, `TrendLineChart.tsx`, `MiniDonut.tsx`.
     - Move modal and timeframe state into `src/features/analytics/hooks/useAnalyticsScreen.ts`.
     - Reduce `src/app/analytics.tsx` to a declarative shell under 150 lines.
  2. **`ledger.tsx` (324 lines)**:
     - Extract loan tabs and settle-up forms into `src/components/ledger/`.
     - Delegate state to `useLedgerScreen.ts` and `useLoans.ts`.
     - Reduce `src/app/(tabs)/ledger.tsx` to under 150 lines.
  3. **`profile.tsx` (294 lines)**, **`onboarding.tsx` (256 lines)**, and **`index.tsx` (214 lines)**:
     - Perform identical decomposition, isolating headless logic into dedicated feature hooks.
* **Verification**: Run line-count validator script to confirm every file in `src/app/` is strictly under 150 lines.

---

### Phase 4: Persistence Modernization: AsyncStorage -> SQLite (High Risk)
* **Goal**: Eradicate JSON serialization bottlenecks on large datasets.
* **Actions**:
  1. Install `expo-sqlite` (compatible with Expo SDK 56).
  2. Create typed SQLite schema in `src/infrastructure/database/schema.ts`.
  3. Implement automatic, one-time migration hook: on first boot with SQLite, if records exist in `AsyncStorage` (`wc-transactions`, `wc-accounts`, etc.), read the JSON payload, insert records into SQLite in a single transaction, and mark migration as complete (`wc-migration-sqlite-v1: done`).
  4. Decommission ghost dependencies (`drizzle-orm` for Postgres, `@supabase/supabase-js`) and delete `src/db/schema.ts`.
* **Verification**: Verify seamless data retention on existing user installations.

---

### Phase 5: Verification, Benchmarks & Production Release (Low Risk)
* **Goal**: Validate release integrity, framing performance, and store bundle.
* **Actions**:
  1. Run automated test suite: `npx jest` + `npx tsc --noEmit`.
  2. Verify 60/120fps Reanimated worklets on physical Android hardware.
  3. Trigger `npm run release:aab` to compile and verify the signed Google Play release bundle (`android/app/build/outputs/bundle/release/app-release.aab`).
* **Verification**: AAB bundle builds cleanly with zero errors.

---

## 3. Risk Assessment & Mitigation Matrix

| Identified Risk | Severity | Probability | Mitigation Strategy | Rollback Plan |
| :--- | :--- | :--- | :--- | :--- |
| **Data Loss during SQLite Migration** | 🔴 Critical | Low | Pre-migration snapshotting: retain original `AsyncStorage` keys untouched until SQLite verification succeeds. | If SQLite write fails, fall back to reading from `AsyncStorage` without user interruption. |
| **Breaking UI Changes during Screen Refactoring** | 🟡 Medium | Low | Zero styling alterations. Visual widgets retain identical props, design tokens, and Reanimated shared values. | Git branch isolation per screen refactor; revert to existing view shell if regression occurs. |
| **Gradle Signing Failure in CI/CD** | 🟡 Medium | Low | Maintain backwards-compatible fallback in `plugins/withAndroidSigning.js` to read from project properties if env vars are unset. | Re-run build using explicit `--command` flag with manual property overrides. |
| **Type Incompatibilities with TypeScript 6** | 🟢 Low | Very Low | `npx tsc --noEmit` is currently completely clean (0 errors); all new core contracts are authored under `strict: true`. | Pin compiler to existing configuration. |
