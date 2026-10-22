# 11. Architecture Decision Records (ADRs)

> **Status:** `PROPOSED — PENDING APPROVAL`  
> **Format:** Standard Architecture Decision Record (ADR)  
> **Repository:** `sakilobm/wherecash` (`MoneyApp`)

---

## Index of Architecture Decisions

* [ADR-001: Adoption of Modular Single-Repo with Strict Path Envelopes](#adr-001-adoption-of-modular-single-repo-with-strict-path-envelopes)
* [ADR-002: Migration from AsyncStorage JSON to Embedded SQLite](#adr-002-migration-from-asyncstorage-json-to-embedded-sqlite)
* [ADR-003: Deprecation of Ghost PostgreSQL Drizzle & Supabase Dependencies](#adr-003-deprecation-of-ghost-postgresql-drizzle--supabase-dependencies)
* [ADR-004: Enforcing the 3-Tier Headless UI Rule & <150 Line View Shells](#adr-004-enforcing-the-3-tier-headless-ui-rule---150-line-view-shells)
* [ADR-005: Remediation of Plaintext Keystore Credentials in Android Gradle](#adr-005-remediation-of-plaintext-keystore-credentials-in-android-gradle)
* [ADR-006: Decommissioning Orphaned Root Entrypoints (`index.ts` & `App.tsx`)](#adr-006-decommissioning-orphaned-root-entrypoints-indexts--apptsx)
* [ADR-007: Standardizing on Fixed-Point Integer Cents Arithmetic](#adr-007-standardizing-on-fixed-point-integer-cents-arithmetic)
* [ADR-008: Introduction of Jest Unit Testing & ESLint Module Boundary Gates](#adr-008-introduction-of-jest-unit-testing--eslint-module-boundary-gates)

---

### ADR-001: Adoption of Modular Single-Repo with Strict Path Envelopes
* **Status:** `PROPOSED`
* **Context:** The team evaluated splitting the project into a multi-repo polyrepo or a multi-package monorepo (Turborepo/pnpm). In React Native 0.85 and Expo SDK 56, native autolinking via `autolinkLibrariesWithApp()` and Metro symlink resolution often suffer from path-depth bugs and build-caching edge cases when using hoisted dependencies.
* **Decision:** Retain a **Single Repository** while introducing strict internal modular boundaries via TypeScript path mappings (`@core/*`, `@features/*`, `@infrastructure/*`, `@store/*`).
* **Consequences:**
  * *Pros:* Zero Metro symlink complications; native Expo Prebuild and Android Gradle scripts function out-of-the-box without root path hacks; high refactoring velocity.
  * *Cons:* Requires discipline and ESLint boundaries to prevent accidental cross-domain imports.

---

### ADR-002: Migration from AsyncStorage JSON to Embedded SQLite
* **Status:** `PROPOSED`
* **Context:** Currently, all data is serialized as JSON strings in `@react-native-async-storage/async-storage`. As users accumulate thousands of transactions, reading and writing multi-megabyte JSON blobs causes memory spikes and UI thread jank during startup hydration.
* **Decision:** Introduce **embedded local SQLite** (via `expo-sqlite`) for high-volume relational tables (transactions, accounts, ledger, loans). Retain AsyncStorage only for lightweight key-value preferences (theme, display currency, auth flags).
* **Consequences:**
  * *Pros:* Sub-millisecond indexed queries; instant startup times; memory footprint independent of transaction count; ACID transaction guarantees.
  * *Cons:* Requires a formal database migration strategy.

---

### ADR-003: Deprecation of Ghost PostgreSQL Drizzle & Supabase Dependencies
* **Status:** `PROPOSED`
* **Context:** `drizzle-orm` (configured for PostgreSQL) and `@supabase/supabase-js` are installed in `package.json`, and a 162-line schema exists at `src/db/schema.ts`. However, neither is imported anywhere in runtime code. The app is 100% offline.
* **Decision:** Remove `drizzle-orm` (PostgreSQL core) and `@supabase/supabase-js` from `package.json` until remote cloud synchronization is actively implemented. Delete `src/db/schema.ts` and replace with SQLite schema definitions.
* **Consequences:**
  * *Pros:* Reduces bundle size and dependency bloat; eliminates developer confusion regarding the actual persistence engine.
  * *Cons:* Cloud sync schemas must be reintroduced when remote backend work begins.

---

### ADR-004: Enforcing the 3-Tier Headless UI Rule & <150 Line View Shells
* **Status:** `PROPOSED`
* **Context:** Documentation claims all screen entrypoints are <150 line View Shells, but `analytics.tsx` is 739 lines, `ledger.tsx` is 324 lines, and `profile.tsx` is 294 lines.
* **Decision:** Refactor all non-compliant screen entrypoints into declarative orchestrators under 150 lines, moving headless logic into `use[Feature]Screen.ts` and extracting atomic visual widgets into `src/components/[feature]/`.
* **Consequences:**
  * *Pros:* 100% testable business logic independent of React Native rendering; predictable code reviews; modular screen layouts.
  * *Cons:* Initial refactoring effort across 5 screens.

---

### ADR-005: Remediation of Plaintext Keystore Credentials in Android Gradle
* **Status:** `PROPOSED`
* **Context:** `plugins/withAndroidSigning.js` currently injects plaintext keystore passwords and aliases directly into `android/app/build.gradle`. If `android/` is committed or shared, release credentials are permanently compromised.
* **Decision:** Refactor `withAndroidSigning.js` to configure Gradle with `System.getenv()` or `project.findProperty()`. Passwords will remain in `.env.local` (or CI environment variables) and will never be written to generated Gradle files.
* **Consequences:**
  * *Pros:* Complete secret hygiene; prevents accidental credential exposure in public/private repos.
  * *Cons:* Build commands must ensure environment variables are present in the build shell context.

---

### ADR-006: Decommissioning Orphaned Root Entrypoints (`index.ts` & `App.tsx`)
* **Status:** `PROPOSED`
* **Context:** `package.json` designates `"main": "expo-router/entry"`. Root `index.ts` and `App.tsx` are unexecuted stubs.
* **Decision:** Delete `index.ts` and `App.tsx`. Migrate production console silencing logic to the top of `src/app/_layout.tsx`.
* **Consequences:**
  * *Pros:* Eliminates misleading phantom files; ensures console silencing actually runs in production.
  * *Cons:* None.

---

### ADR-007: Standardizing on Fixed-Point Integer Cents Arithmetic
* **Status:** `PROPOSED`
* **Context:** Floating-point math (`0.1 + 0.2 === 0.30000000000000004`) causes balance drift, aggregation discrepancies, and rounding bugs in financial apps.
* **Decision:** All financial models and store mutations must store and manipulate amounts strictly in integer cents (1/100th of basic currency unit). Floating-point conversions occur only at the formatting display boundary.
* **Consequences:**
  * *Pros:* 100% mathematical precision; zero IEEE 754 drift; clean integer serialization.
  * *Cons:* Requires developers to use `addCents()`, `multiplyCents()`, and `formatCentsToDisplay()`.

---

### ADR-008: Introduction of Jest Unit Testing & ESLint Module Boundary Gates
* **Status:** `PROPOSED`
* **Context:** Currently, 0 automated tests exist, and no linting or formatting tools are configured. The only validation is `tsc --noEmit`.
* **Decision:** Configure **Jest + ts-jest** for fast unit testing of headless hooks, money math, and Zustand stores. Introduce **ESLint + Prettier** with `import/no-restricted-paths` to strictly prevent View Shells from importing stores directly.
* **Consequences:**
  * *Pros:* Continuous regression protection; automated enforcement of architectural layer rules.
  * *Cons:* Adds test runner configuration and CI check time.
