# 05. Habit Domain Models, Data Boundaries & Invariants

> **Role:** Principal React Native Engineer, Mobile Software Architect & Engineering Lead  
> **Status:** `PROPOSED — PENDING APPROVAL`  
> **Scope:** Habit Entities, Streak Invariants, Day-Boundary Rules, Timezone Handling, SQLite Schemas

---

## 1. Domain Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    HABIT ||--o{ HABIT_COMPLETION : "logs"
    HABIT ||--o{ HABIT_REMINDER : "schedules"
    HABIT }o--|| HABIT_CATEGORY : "classified_by"

    HABIT {
        string id PK
        string title
        string description
        string categoryId FK
        string color "Hex code"
        string icon "Ionicons outline symbol"
        string frequencyType "DAILY | SPECIFIC_DAYS | DAYS_PER_WEEK | INTERVAL"
        string frequencyData "JSON array or config: e.g. [1,3,5] for Mon/Wed/Fri"
        int targetValue "Default 1 (boolean), >1 for quantitative e.g. 8 glasses"
        string unit "Optional: glasses, pages, minutes"
        boolean isArchived
        int sortOrder
        datetime createdAt
        datetime updatedAt
    }

    HABIT_COMPLETION {
        string id PK
        string habitId FK
        string date "Normalized YYYY-MM-DD string according to day-boundary"
        int value "Completed count or 1 for boolean"
        string note "Optional user note"
        datetime completedAt "Exact UTC timestamp"
    }

    HABIT_REMINDER {
        string id PK
        string habitId FK
        int hour "0-23"
        int minute "0-59"
        string notificationId "Expo notification identifier"
        boolean isEnabled
    }

    HABIT_CATEGORY {
        string id PK
        string name "Health, Mindfulness, Fitness, Work, Learning"
        string color
        string icon
        boolean isSystem
    }
```

---

## 2. Core Business Invariants & Edge-Case Rules

### 2.1 The Day-Boundary & Night-Owl Cutoff
* **The Problem**: A user who completes a habit at `1:30 AM` before going to bed expects that completion to count for the previous calendar day, not the new morning.
* **The Solution**: Introduces an explicit `dayBoundaryOffsetHours` user setting (default: `03:00 AM`).
* **Normalization Function**:
  ```typescript
  // src/domain/streaks/dayBoundary.ts
  export function getEffectiveHabitDate(now: Date = new Date(), cutoffHour = 3): string {
    const adjusted = new Date(now.getTime());
    // If current time is before the cutoff hour, treat it as belonging to yesterday
    if (adjusted.getHours() < cutoffHour) {
      adjusted.setDate(adjusted.getDate() - 1);
    }
    const year = adjusted.getFullYear();
    const month = String(adjusted.getMonth() + 1).padStart(2, '0');
    const day = String(adjusted.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`; // Always YYYY-MM-DD
  }
  ```
* **Invariant**: All habit completion queries, streak evaluations, and calendar grids use normalized `YYYY-MM-DD` strings, completely immune to UTC hour shifts and Daylight Saving Time (DST) jumps.

---

### 2.2 Streak Calculation Engine
* **Pure Function Contract**:
  ```typescript
  // src/domain/streaks/streakEngine.ts
  export interface StreakResult {
    currentStreak: number;
    longestStreak: number;
    totalCompletions: number;
    isCompletedToday: boolean;
    streakLost: boolean;
  }

  export function calculateStreak(
    habit: Habit,
    completionDates: Set<string>, // Set of 'YYYY-MM-DD'
    todayDate: string,
    yesterdayDate: string
  ): StreakResult { ... }
  ```
* **Rules & Invariants**:
  1. **Daily Habits**: A streak increment occurs when consecutive active days have completions.
  2. **Active vs Rest Days**: For non-daily habits (e.g., `Mon, Wed, Fri` schedule), uncompleted Tuesdays do NOT break the streak. The streak evaluates continuity across *scheduled days only*.
  3. **Grace Period**: If a habit is not yet completed today, the streak remains valid until the current day's cutoff passes. The streak only resets if `yesterday` was a scheduled day and was missed.

---

### 2.3 Frequency & Schedule Types
1. `DAILY`: Every calendar day requires completion.
2. `SPECIFIC_DAYS`: Fixed days of week (e.g., `[1, 3, 5]` for Monday, Wednesday, Friday).
3. `DAYS_PER_WEEK`: Flexible frequency (e.g., "Any 4 days per week"). Evaluated on week boundaries (Monday to Sunday).
4. `INTERVAL`: Periodic cadence (e.g., "Every 3 days").

---

## 3. SQLite Database Schema & Indexing Strategy

```sql
-- src/infrastructure/database/migrations.ts

CREATE TABLE IF NOT EXISTS habits (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    category_id TEXT,
    color TEXT NOT NULL DEFAULT '#6366F1',
    icon TEXT NOT NULL DEFAULT 'star-outline',
    frequency_type TEXT NOT NULL DEFAULT 'DAILY',
    frequency_data TEXT NOT NULL DEFAULT '[]',
    target_value INTEGER NOT NULL DEFAULT 1,
    unit TEXT,
    is_archived INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS habit_completions (
    id TEXT PRIMARY KEY NOT NULL,
    habit_id TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    date TEXT NOT NULL, -- YYYY-MM-DD
    value INTEGER NOT NULL DEFAULT 1,
    note TEXT,
    completed_at TEXT NOT NULL
);

-- Crucial Performance Index: Instant sub-millisecond queries for calendar & streaks
CREATE UNIQUE INDEX IF NOT EXISTS idx_completions_habit_date ON habit_completions(habit_id, date);
CREATE INDEX IF NOT EXISTS idx_completions_date ON habit_completions(date);

CREATE TABLE IF NOT EXISTS habit_reminders (
    id TEXT PRIMARY KEY NOT NULL,
    habit_id TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    hour INTEGER NOT NULL,
    minute INTEGER NOT NULL,
    notification_id TEXT,
    is_enabled INTEGER NOT NULL DEFAULT 1
);
```

---

## 4. Confirmed Requirements vs Assumptions

| Requirement Area | Confirmed / Assumption | Architectural Decision |
| :--- | :--- | :--- |
| **Habit CRUD** | **Confirmed** | Full create, read, update, archive, and delete flows via `habitRepository.ts`. |
| **Streak Engine** | **Confirmed** | Pure, isolated math engine independent of UI or persistence. |
| **Offline-First** | **Confirmed** | SQLite local database with zero remote network dependency. |
| **Reminders** | **Confirmed** | Local push notifications using `expo-notifications` high-priority Android channel. |
| **Night-Owl Cutoff** | **Assumption (Documented)** | Default `03:00 AM` day boundary with configurable hour in Settings. |
| **Quantitative Habits** | **Assumption (Documented)** | Supported in schema via `targetValue` & `unit` (e.g. 8 glasses, 30 minutes). |
| **Cloud Synchronization** | **Assumption (Deferred)** | Out of scope for Phase 1. Clean repository ports enable seamless cloud sync later. |
| **Data Privacy & Export** | **Confirmed** | 1-tap JSON and CSV export + factory reset wiping SQLite database. |
