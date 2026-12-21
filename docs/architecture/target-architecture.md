# 03. Target Architecture & System Blueprint: Habit Tracker

> **Role:** Principal React Native Engineer, Mobile Software Architect & Engineering Lead  
> **Status:** `PROPOSED — PENDING APPROVAL`  
> **Product Domain:** Habit Tracking, Daily Disciplines, Streak Engine & Timezone-Resilient Routines  
> **Foundation:** Expo SDK 56 · React Native 0.85.3 · React 19 · TypeScript 6 · Reanimated 4 · SQLite

---

## 1. Architectural Blueprint & Layer Diagram

The target Habit Tracker architecture adopts **Pragmatic Hexagonal Architecture (Ports & Adapters)** combined with our verified **3-Tier Headless UI** standard:

```mermaid
graph TD
    classDef ui fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#f8fafc;
    classDef hook fill:#1e1b4b,stroke:#818cf8,stroke-width:2px,color:#f8fafc;
    classDef domain fill:#701a75,stroke:#f472b6,stroke-width:2px,color:#f8fafc;
    classDef infra fill:#064e3b,stroke:#34d399,stroke-width:2px,color:#f8fafc;

    subgraph PRESENTATION ["1. PRESENTATION TIER (UI Shells & Dumb Widgets)"]
        VS["📱 View Shells (src/app/)<br/>• Strict < 150 lines<br/>• Layout, Navigation, SafeAreas"]:::ui
        AC["🧩 Atomic UI Widgets (src/components/)<br/>• Pure, memoized presentation<br/>• Design Tokens only"]:::ui
    end

    subgraph HEADLESS ["2. HEADLESS ORCHESTRATION TIER (Hooks & View Models)"]
        HH["⚙️ Feature Hooks (src/features/*/hooks/)<br/>• useTodayHabits(), useHabitDetail()<br/>• Optimistic UI state & modal toggles<br/>• ZERO JSX returns"]:::hook
        HS["💼 Domain Services (src/features/*/services/)<br/>• HabitExecutionService, ReminderCoordinator<br/>• Backup & Export Serializer"]:::hook
    end

    subgraph DOMAIN ["3. CORE DOMAIN TIER (Pure Business Rules)"]
        DE["🏛️ Habit Domain Entities & Invariants<br/>• Habit, HabitSchedule, CompletionRecord<br/>• StreakState, FrequencyRule"]:::domain
        SE["🔥 Streak & Calendar Calculator Engine<br/>• Pure functions: calculateStreak()<br/>• Day-boundary & Timezone evaluator"]:::domain
        DS["📦 Zustand Store Slices (src/store/)<br/>• Ephemeral state, active filters, UI caches"]:::domain
    end

    subgraph INFRA ["4. INFRASTRUCTURE & HARDWARE ADAPTERS"]
        DB["💾 Persistence Port: SQLite Database (expo-sqlite)<br/>• Indexed completion history<br/>• ACID transaction logs"]:::infra
        KV["⚡ Key-Value Port: AsyncStorage / MMKV<br/>• Theme, onboarding flag, user preferences"]:::infra
        HP["📳 Hardware Ports: Haptics & Local Notifications<br/>• Expo Haptics & Notification Alarm Channels"]:::infra
    end

    VS -->|Consumes contract| HH
    VS -->|Renders| AC
    HH -->|Orchestrates| HS
    HS -->|Calculates with| SE
    HS -->|Updates| DE
    HS -->|Dispatches to| DS
    HS -->|Persists via Port| DB
    HH -->|Stores prefs via Port| KV
    HH -->|Triggers tactile/alarms| HP
    AC -->|Touch events| HH
```

---

## 2. Inward Dependency Flow Rules

```text
[Presentation Layer: src/app/ & src/components/]
       │
       ▼ (Consumes Headless Hooks)
[Headless Layer: src/features/*/hooks/ & services/]
       │
       ▼ (Invokes Pure Business Logic)
[Domain Core: src/domain/habits/, streaks/, schedules/]
       ▲
       │ (Implements Abstract Storage Ports)
[Infrastructure Layer: src/infrastructure/database/ & hardware/]
```

### Strict Forbidden Import Rules:
1. **Domain entities and streak calculators must NEVER import React, React Native, or Expo libraries**. They must remain 100% pure TypeScript/JavaScript so they can be unit-tested in Node/Jest in under 5 milliseconds.
2. **View Shells in `src/app/` must NEVER directly import the database or raw storage APIs**. They receive clean view models from feature hooks.
3. **No circular dependencies** between feature modules (e.g., `habits` feature must not import from `streaks` if `streaks` imports from `habits`). Cross-feature coordination occurs via the shared Domain Core.

---

## 3. High-Performance Habit Completion Flow (Optimistic UI + Worklets)

When a user taps "Complete" on a habit row:
1. **Immediate UI Thread Reaction (<1ms)**:
   - Reanimated worklet animates the completion circle from 0% to 100% stroke using `withSpring()`.
   - `Haptics.impactAsync(ImpactFeedbackStyle.Medium)` provides instant tactile confirmation.
2. **Optimistic Store Update (<3ms)**:
   - `useTodayHabits` updates local Zustand in-memory state so the habit instantly displays as checked off.
3. **Background SQLite Write (<15ms)**:
   - The repository asynchronously inserts the `(habit_id, completed_date, value)` record into SQLite.
   - If SQLite write fails, the hook rolls back the optimistic UI state and displays an error toast.
4. **Streak Engine Recalculation**:
   - `StreakCalculator.evaluateStreak(habit, allCompletions)` recalculates current streak and emits celebratory micro-animations if a milestone is reached (e.g., 7 days, 30 days, 100 days).

---

## 4. Single-Repo Modular Structure vs Monorepo Decision

* **Evaluated**: Polyrepo vs Monorepo (pnpm/Turborepo) vs Modular Single-Repo.
* **Architectural Decision**: Adopt a **Single Repository with Modular Internal Boundaries**.
* **Rationale**:
  1. A standalone Habit Tracker app has a single mobile target (iOS + Android).
  2. Introducing Turborepo or yarn/pnpm workspaces adds overhead with Expo SDK 56 autolinking and Metro configuration without providing concrete multi-app value at this stage.
  3. Strict modularity is achieved through TypeScript Path Aliases (`@domain/*`, `@features/*`, `@components/*`, `@infrastructure/*`) and ESLint boundary rules.
  4. If the product expands into a multi-app platform (e.g. Habit Tracker + Web Dashboard + Apple Watch companion), the clean domain boundaries will allow extracting `@habittracker/core` into a monorepo workspace in less than 2 hours.
