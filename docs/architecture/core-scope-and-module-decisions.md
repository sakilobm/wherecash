# 06. Core Scope & Module Decision Matrix

> **Role:** Principal React Native Engineer, Mobile Software Architect & Engineering Lead  
> **Status:** `PROPOSED — PENDING APPROVAL`  
> **Objective:** Demarcate what belongs in "Core", what is Habit Tracker domain logic, and what is premature.

---

## 1. Candidate Scope Classification

Every technical concern is categorized into one of five rigorous architectural classifications:

```mermaid
pie title Core Scope Classification
    "Habit Tracker-Specific" : 35
    "Reusable within App" : 25
    "Potentially Reusable (Future Apps)" : 15
    "Proven Universal Infrastructure" : 15
    "Unnecessary at Current Stage" : 10
```

---

## 2. Detailed Classification Matrix

| Module / Technical Concern | Classification | Where It Lives | Architectural Rationale & Boundary Rules |
| :--- | :--- | :--- | :--- |
| **Habit Definition & CRUD** | **Habit Tracker-Specific** | `src/domain/habits/` | Core domain entity. Must never be placed in a generic core. |
| **Streak & Frequency Engine** | **Habit Tracker-Specific** | `src/domain/streaks/` | Pure algorithmic engine calculating streak continuity and day-boundary cutoffs. |
| **Habit SQLite Schema** | **Habit Tracker-Specific** | `src/infrastructure/database/` | Relational tables (`habits`, `habit_completions`, `habit_reminders`). |
| **Celebration Confetti & Milestones** | **Habit Tracker-Specific** | `src/components/habits/` | UX reward for 7-day, 21-day, 66-day streak completions. |
| **Calendar Heatmap Widget** | **Reusable within App** | `src/components/streaks/` | Reusable across Today feed, Habit Detail, and Analytics tabs. |
| **Habit Form Bottom Sheet** | **Reusable within App** | `src/components/habits/` | Reusable for both creating and editing habits. |
| **Tactile Button & GlassCard** | **Potentially Reusable** | `src/components/common/` | Premium liquid glassmorphic styling, tactile haptic feedback, safe area containers. |
| **Android Font-Padding Guard** | **Potentially Reusable** | `src/constants/Typography.ts` | Eliminates native typography glyph truncation across custom fonts. |
| **WindowInsets Keyboard Tracker** | **Potentially Reusable** | `src/hooks/useKeyboardHeight.ts` | Prevents modals from being covered by software keyboard on Android. |
| **One-Click Google Play AAB Pipeline** | **Proven Universal Infra** | `scripts/build-prod-aab.js` | Automated version-bumping, prebuild, and Gradle release bundle compilation. |
| **Side-by-Side Build Profiles** | **Proven Universal Infra** | `app.config.js` + `.env.*` | Coexisting `.dev` and production builds on same physical device. |
| **Structured AppError Taxonomy** | **Proven Universal Infra** | `src/core/errors/` | Domain-classified error model (`AppError`). |
| **Production-Safe Logger Port** | **Proven Universal Infra** | `src/core/logger/` | Silences console in release builds, forwards fatal errors to crash telemetry. |
| **Remote Cloud Synchronization** | **Unnecessary at Current Stage** | N/A (Deferred) | Offline-first is 100% sufficient for launch. Cloud sync adds premature complexity. |
| **Supabase Client & Auth SDK** | **Unnecessary at Current Stage** | N/A (Delete) | Unused dead weight. Purge from `package.json`. |
| **Multi-Package Monorepo (Turborepo)** | **Unnecessary at Current Stage** | N/A (Keep Single Repo) | Introduces symlink and autolinking risks without multi-app requirements today. |
| **Inversion of Control (IoC) Containers** | **Unnecessary at Current Stage** | N/A (Prohibited) | Over-engineering. TypeScript modules and factory functions provide clean testing ports. |

---

## 3. The "Universal Core" Decision

### Recommendation: Do Not Extract a Separate Universal Core Package Yet
* **The Trap**: Many teams create `@my-org/mobile-core` prematurely, only to spend 40% of their development time debugging npm link issues, monorepo dependency hoisting, and Gradle autolinking paths across React Native versions.
* **The Solution**: 
  1. Build the Habit Tracker as a **Clean Modular Single Repository** where reusable infrastructure is strictly isolated in `src/core/` and `src/components/common/`.
  2. Maintain strict import rules: `src/core/` and `src/components/common/` must have **zero imports** from `src/domain/habits/` or `src/features/`.
  3. When a second mobile app (e.g. Kurumbar, Invoice Maker) begins development, extracting `src/core/` and `src/components/common/` into a shared package takes less than half a day because the architectural boundaries are already 100% clean.
