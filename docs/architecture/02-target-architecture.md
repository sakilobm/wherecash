# 02. Target Architecture & System Blueprint

> **Status:** `PROPOSED — PENDING APPROVAL`  
> **Target Platform:** WhereCash Universal Mobile Platform  
> **Architectural Paradigm:** Clean Architecture (Hexagonal / Ports-and-Adapters) + Unidirectional Data Flow (UDF) + Headless Feature Layering  
> **Foundation:** Expo SDK 56 (Prebuild) · React Native 0.85.3 · React 19 · TypeScript 6 · Zustand 5 · Reanimated 4

---

## 1. Architectural Vision & Core Tenets

WhereCash is evolving from an offline-first mobile utility into a **high-reliability financial platform**. The target architecture addresses the structural debt revealed during the audit (ghost schemas, unexecuted root entries, monolithic screens up to 739 lines, plaintext credentials) by enforcing four foundational tenets:

1. **Strict Dependency Direction (Inward toward Domain)**: Outer presentation shells and infrastructure adapters depend strictly on domain contracts. Domain entities and use-case engines have zero knowledge of UI frameworks, React Native primitives, or storage drivers.
2. **Deterministic Unidirectional Data Flow (UDF)**: State mutations occur via explicit, typed commands dispatched to domain stores. Selectors are granular and memoized; UI components are reactive consumers that never directly mutate storage.
3. **Headless Presentation Separation (3-Tier Rule)**: Screens in `src/app/` are declarative, orchestration-only "View Shells" strictly under 150 lines. All state machines, formatters, and side-effects reside in headless hooks (`src/features/*/hooks/`), delegating visual rendering to dumb atomic widgets (`src/components/`).
4. **Resilient Local-First Core with Optional Cloud Sync**: The primary database is native, embedded, and instant-on (SQLite with typed schema migrations), with abstract synchronization ports capable of connecting to remote backends (Supabase / REST / WebSocket) without rewriting application logic.

---

## 2. High-Level System Architecture Diagram

```mermaid
graph TD
    classDef ui fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#f8fafc;
    classDef hook fill:#1e1b4b,stroke:#818cf8,stroke-width:2px,color:#f8fafc;
    classDef domain fill:#701a75,stroke:#f472b6,stroke-width:2px,color:#f8fafc;
    classDef infra fill:#064e3b,stroke:#34d399,stroke-width:2px,color:#f8fafc;
    classDef boundary fill:#1e293b,stroke:#64748b,stroke-width:1px,stroke-dasharray: 5 5,color:#cbd5e1;

    subgraph PRESENTATION_TIER ["1. PRESENTATION LAYER (UI Shells & Atomic Widgets)"]
        VS["📱 View Shells (src/app/)<br/>• Strict < 150 lines<br/>• Navigation & Layout only"]:::ui
        AC["🧩 Atomic UI Widgets (src/components/)<br/>• Pure, memoized presentation<br/>• Design Tokens only"]:::ui
    end

    subgraph HEADLESS_TIER ["2. HEADLESS LOGIC & ORCHESTRATION LAYER"]
        FH["⚙️ Headless Feature Hooks (src/features/*/hooks/)<br/>• State machines, form validation<br/>• Haptic triggers & modal toggles<br/>• ZERO JSX returns"]:::hook
        UC["💼 Domain Use Cases & Services (src/features/*/services/)<br/>• Loan amortization, balance calculations<br/>• Backup & CSV import parsers"]:::hook
    end

    subgraph DOMAIN_STATE_TIER ["3. CORE DOMAIN & APPLICATION STATE LAYER"]
        DS["🏛️ Domain Stores (src/store/)<br/>• Zustand 5 atomic slices<br/>• Immutable commands & mutations"]:::domain
        DM["📐 Domain Models & Rules (src/domain/)<br/>• Fixed-point Integer Cents MoneyMath<br/>• Validation Schemas (Zod)"]:::domain
    end

    subgraph INFRASTRUCTURE_TIER ["4. INFRASTRUCTURE & ADAPTERS LAYER"]
        SP["💾 Storage Port: SQLite + Typed Migrations<br/>(expo-sqlite / OP-SQLite)"]:::infra
        NP["🌐 Network Port: Offline-Queue HTTP Client<br/>(Abstracted Auth & Sync)"]:::infra
        HP["📳 Hardware Ports: Haptics, Notifications, SecureStore<br/>(Expo Platform Adapters)"]:::infra
    end

    VS -->|Consumes| FH
    VS -->|Renders| AC
    FH -->|Coordinates| UC
    UC -->|Dispatches to| DS
    DS -->|Operates on| DM
    DS -->|Persists via Ports| SP
    UC -->|Queries/Syncs via Ports| NP
    FH -->|Triggers| HP
    AC -->|User Touch Events| FH
```

---

## 3. Dependency Direction & Layer Boundaries

The system enforces the **Inward Dependency Rule**:

```
[Presentation: app/ & components/] 
       │
       ▼
[Headless Features: features/*/hooks & services]
       │
       ▼
[Core Domain & State: store/ & domain/]
       ▲
       │ (implements interfaces)
[Infrastructure: db/, storage/, native services]
```

### Layer Constraints:
| Layer | May Depend On | Must NEVER Depend On | Responsibility |
| :--- | :--- | :--- | :--- |
| **Presentation (`src/app/`, `src/components/`)** | Feature Hooks, Design Tokens, UI primitives | Direct Storage, Raw Database, Native APIs, External Networks | Declarative layout, rendering UI, forwarding gestures/events. |
| **Headless Features (`src/features/`)** | Domain Stores, Domain Models, Platform Services | Visual JSX components (except compound UI slots) | Orchestrating screen states, managing forms, computing view models. |
| **Domain & State (`src/domain/`, `src/store/`)** | Core Utility Math, Abstract Storage Interfaces | React hooks, React Native UI components, Expo Router | Business invariants (no negative balances if disallowed, amortization schedules, cents precision). |
| **Infrastructure (`src/infrastructure/`)** | Domain Interfaces, Device Hardware APIs | Presentation UI, Specific Feature Views | Concrete implementations: SQLite driver, SecureStore, Notifications. |

---

## 4. Repository Strategy: Monorepo vs Modular Single-Repo

### 4.1 Evaluation of Alternatives
Three repository configurations were evaluated against our stack (Expo SDK 56, React Native 0.85, Hermes, Android Gradle Prebuild, Metro):

| Criteria | Option A: Polyrepo (Separate Repos) | Option B: Full Monorepo (pnpm / Turborepo) | Option C: Modular Package Monorepo (Single Repo, Strict Boundaries) |
| :--- | :--- | :--- | :--- |
| **Expo SDK 56 Compatibility** | ❌ Complex version syncing across packages | ⚠️ Requires custom `@expo/metro-config` symlink watchFolders & hoisting exclusions | ✅ Native out-of-the-box compatibility with Expo Prebuild |
| **Hermes / Native Autolinking** | ❌ Multi-repo build orchestration overhead | ⚠️ Gradle `autolinkLibrariesWithApp()` requires monorepo root path overrides | ✅ Gradle natively discovers `node_modules` without relative path hacks |
| **Developer Overhead** | 🔴 High: multi-repo PRs, version pinning | 🟡 Medium: workspace package management, build cache pipelines | 🟢 Low: unified atomic commits, instant refactoring velocity |
| **Clean Architecture Isolation** | 🟢 Absolute physical isolation | 🟢 Package-level boundaries | 🟢 Enforced via path aliases, ESLint boundary rules, and TypeScript project references |

### 4.2 Proposed Strategy: Option C (Single-Repo Modular Architecture with Path Boundaries)
* **Decision**: Adopt a **Single Repository with Modular Internal Boundaries** configured via TypeScript Path Aliases and ESLint module boundary enforcement.
* **Upgrade Path**: If WhereCash scales into a multi-app platform (e.g., WhereCash Mobile + WhereCash Web + WhereCash Admin Portal), migrate smoothly to **Turborepo** because internal modules are already structured as clean, decoupled domain packages under `packages/` or `src/core/`.

---

## 5. App Shell vs Shared Core Responsibilities

```mermaid
graph LR
    subgraph "App Shell (src/app/ & entry)"
        R1["Route Navigation & URL Params"]
        R2["Deep Linking & Universal Schemes"]
        R3["Theme Providers & Safe Areas"]
        R4["SplashScreen Coordination"]
        R5["Root Error Boundary"]
    end

    subgraph "Shared Core (src/core/ & src/domain/)"
        C1["MoneyMath (Fixed-Point Integer Cents)"]
        C2["Zod Schema Contracts & Types"]
        C3["Abstract Storage & Repository Ports"]
        C4["Logger & Telemetry Service"]
        C5["Shunting-Yard Calculator Engine"]
        C6["Backup & CSV Parsing Core"]
    end

    subgraph "Domain Features (src/features/)"
        F1["Accounts Domain"]
        F2["Transactions & Running Balance"]
        F3["Budgets & Category Limits"]
        F4["Loans & EMI Amortization"]
        F5["Hand-to-Hand Debt Ledger"]
        F6["Analytics & Cash Flow Metrics"]
    end

    R1 --> F1
    R1 --> F2
    F1 --> C1
    F2 --> C1
    F2 --> C3
    F4 --> C1
    F5 --> C1
```

---

## 6. Core Technical Policies

### 6.1 Database & Persistence Strategy
* **Replace Ghost Schemas**: Deprecate the unused `src/db/schema.ts` (PostgreSQL Drizzle) in favor of **Local SQLite** using `expo-sqlite` (or `drizzle-orm/expo-sqlite`) to support high-volume transaction feeds (>50,000 records) without AsyncStorage JSON serialization bottlenecks.
* **Storage Tiering**:
  * **Tier 1 (Ephemeral/UI State)**: Memory-only Zustand (loading overlays, draft forms, spotlight walkthroughs).
  * **Tier 2 (Key-Value Preferences)**: `AsyncStorage` / `MMKV` (theme mode, currency, notification preferences, session flag).
  * **Tier 3 (Relational Financial Data)**: `SQLite` via typed repository contracts (accounts, transactions, budgets, loans, ledger entries).
  * **Tier 4 (Cryptographic Secrets)**: `Expo SecureStore` (biometric tokens, encryption keys).

### 6.2 Monetary Precision Standard
* Under no circumstances shall floating-point JavaScript numbers be used for storage, aggregation, or transfer calculations.
* All financial values are stored as **integer cents** (e.g., `$150.25` is stored as `15025`).
* Presentation display formatting is handled exclusively at the boundary via `useFormatCurrency` / `formatCentsToDisplay()`.

### 6.3 Security & Secret Isolation
* Eliminate the plaintext injection of keystore passwords inside `android/app/build.gradle`.
* Adopt Gradle property resolution from protected CI environment variables or user home `~/.gradle/gradle.properties`, preventing secret leaks in generated native directories.
