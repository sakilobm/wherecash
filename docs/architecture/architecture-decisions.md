# 09. Habit Tracker — Architecture Decision Records (ADRs)

> **Role:** Principal React Native Engineer, Mobile Software Architect & Engineering Lead  
> **Status:** `PROPOSED — PENDING APPROVAL`  
> **Repository:** `sakilobm/wherecash` (`MoneyApp` Workspace)

---

## Index of Architecture Decision Records

* [ADR-HT-001: Modular Single-Repo vs Multi-Package Monorepo](#adr-ht-001-modular-single-repo-vs-multi-package-monorepo)
* [ADR-HT-002: Adoption of Embedded SQLite for Habit Completions](#adr-ht-002-adoption-of-embedded-sqlite-for-habit-completions)
* [ADR-HT-003: Timezone-Agnostic Day-Boundary Cutoff Engine](#adr-ht-003-timezone-agnostic-day-boundary-cutoff-engine)
* [ADR-HT-004: Optimistic UI Updates with Reanimated Worklet Completion](#adr-ht-004-optimistic-ui-updates-with-reanimated-worklet-completion)
* [ADR-HT-005: Strict 3-Tier Layering & <150 Line View Shells](#adr-ht-005-strict-3-tier-layering---150-line-view-shells)
* [ADR-HT-006: Hardened Keystore Credential Resolution in Android Gradle](#adr-ht-006-hardened-keystore-credential-resolution-in-android-gradle)
* [ADR-HT-007: Decommissioning Dead Code (`index.ts`, `App.tsx`, Ghost Postgres ORM)](#adr-ht-007-decommissioning-dead-code-indexts-apptsx-ghost-postgres-orm)
* [ADR-HT-008: Jest Automated Quality Gates for Streak & Frequency Engines](#adr-ht-008-jest-automated-quality-gates-for-streak--frequency-engines)

---

### ADR-HT-001: Modular Single-Repo vs Multi-Package Monorepo
* **Status:** `PROPOSED`
* **Context:** The team must decide whether to structure the Habit Tracker as a multi-package monorepo (Turborepo/pnpm) or a modular single repository. In Expo SDK 56 and React Native 0.85, monorepos require complex Metro symlink configuration, hoisted native dependency adjustments, and Android Gradle autolinking overrides.
* **Decision:** Adopt a **Single Repository with Modular Internal Boundaries** (`@domain/*`, `@features/*`, `@components/*`, `@infrastructure/*`).
* **Consequences:**
  * *Pros:* Native Expo Prebuild works without symlink issues; immediate developer velocity; zero version synchronization overhead.
  * *Cons:* Requires discipline and path alias rules to prevent leaky abstractions.

---

### ADR-HT-002: Adoption of Embedded SQLite for Habit Completions
* **Status:** `PROPOSED`
* **Context:** The existing app persists data via JSON strings in `AsyncStorage`. For a Habit Tracker, a user tracking 15 habits daily generates over 5,000 completion records per year. Reading, deserializing, and aggregating this JSON array on every app start will cause severe JS-thread frame drops and slow startup times.
* **Decision:** Adopt **Local SQLite** (`expo-sqlite`) with composite indexing on `(habit_id, date)` for all habit and completion queries. Keep `AsyncStorage` strictly for lightweight key-value preferences.
* **Consequences:**
  * *Pros:* Instant sub-millisecond calendar range queries; ACID transaction guarantees; flat memory consumption independent of historical completions.
  * *Cons:* Requires managing relational DDL migration scripts.

---

### ADR-HT-003: Timezone-Agnostic Day-Boundary Cutoff Engine
* **Status:** `PROPOSED`
* **Context:** Standard midnight (`00:00`) day rollovers frustrate night owls who complete habits at 1:30 AM before sleep. Furthermore, converting UTC timestamps to local time across timezone boundaries or Daylight Saving Time shifts can corrupt daily streak calculations.
* **Decision:** Introduce a dedicated `dayBoundary.ts` engine that normalizes completions into scalar `YYYY-MM-DD` strings offset by a configurable cutoff hour (default `03:00 AM`). All streak and heatmap computations operate on normalized date strings rather than raw UTC timestamps.
* **Consequences:**
  * *Pros:* Night-owl completions count for the intended day; immune to UTC shifts and DST jumps; 100% predictable streaks.
  * *Cons:* Requires passing the cutoff setting into date generation utilities.

---

### ADR-HT-004: Optimistic UI Updates with Reanimated Worklet Completion
* **Status:** `PROPOSED`
* **Context:** Checking off a habit is the primary dopamine-inducing interaction in the app. Any lag (>16ms) between tapping the completion circle and seeing the visual checkmark diminishes user satisfaction.
* **Decision:** When a completion is triggered, the Reanimated worklet animates the checkmark and triggers haptics immediately on the UI thread (<1ms), while the Zustand store optimistically toggles in memory (<3ms). The SQLite write executes asynchronously in the background (<15ms) with automatic rollback on error.
* **Consequences:**
  * *Pros:* Flawless 60/120fps tactile response; zero perception of disk I/O latency.
  * *Cons:* Requires rollback logic if SQLite persistence fails.

---

### ADR-HT-005: Strict 3-Tier Layering & <150 Line View Shells
* **Status:** `PROPOSED`
* **Context:** The current repository exhibits file bloat, with screen files reaching up to 739 lines (`analytics.tsx`), mixing layout, SVG coordinate generation, and state logic.
* **Decision:** Strictly enforce the 3-tier layering rule: screens in `src/app/` must be lean View Shells under 150 lines, delegating headless logic to feature hooks (`src/features/*/hooks/`) and rendering pure atomic widgets (`src/components/`).
* **Consequences:**
  * *Pros:* Enforces clean code reviews; allows pure unit testing of business logic without mounting React Native views.
  * *Cons:* Requires decomposing complex views into modular sub-components.

---

### ADR-HT-006: Hardened Keystore Credential Resolution in Android Gradle
* **Status:** `PROPOSED`
* **Context:** The existing `plugins/withAndroidSigning.js` injects cleartext passwords into `android/app/build.gradle`.
* **Decision:** Refactor the Expo Config Plugin to inject Groovy code that resolves credentials dynamically from `System.getenv()` or `project.findProperty()`.
* **Consequences:**
  * *Pros:* Eliminates plaintext passwords from generated native files; secure CI/CD build capability.
  * *Cons:* Build scripts must ensure environment variables are exported before compilation.

---

### ADR-HT-007: Decommissioning Dead Code (`index.ts`, `App.tsx`, Ghost Postgres ORM)
* **Status:** `PROPOSED`
* **Context:** `index.ts` and `App.tsx` are bypassed by `expo-router/entry`. `src/db/schema.ts` (PostgreSQL Drizzle) is completely unused.
* **Decision:** Delete `index.ts`, `App.tsx`, and `src/db/schema.ts`. Move console silencing to `src/app/_layout.tsx`. Remove `drizzle-orm` and `@supabase/supabase-js` from `package.json`.
* **Consequences:**
  * *Pros:* Reduces bundle size and developer confusion; ensures console silencing actually runs in production.
  * *Cons:* None.

---

### ADR-HT-008: Jest Automated Quality Gates for Streak & Frequency Engines
* **Status:** `PROPOSED`
* **Context:** The repository currently has 0 automated tests. Algorithmic streak logic cannot be safely refactored or maintained without test coverage.
* **Decision:** Configure `jest` with TypeScript support to run pure domain unit tests in `testing/unit/` verifying all streak scenarios, edge cases, and schedule types.
* **Consequences:**
  * *Pros:* Continuous automated verification in <1 second; prevents streak calculation regressions.
  * *Cons:* Requires authoring and maintaining unit test suites.
