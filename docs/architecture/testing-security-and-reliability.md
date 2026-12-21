# 07. Testing, Security & System Reliability Standard

> **Role:** Principal React Native Engineer, Mobile Software Architect & Engineering Lead  
> **Status:** `PROPOSED — PENDING APPROVAL`  
> **Target Framework:** Jest · TypeScript Strict · Android Keystore Hardening · SQLite ACID

---

## 1. Testing Strategy: Fast, Reliable, Isolated

The current repository has **0 automated tests**. For a Habit Tracker, automated testing is mandatory for streak calculation, timezone cutoffs, and frequency rules.

```mermaid
graph TD
    classDef unit fill:#064e3b,stroke:#34d399,stroke-width:2px,color:#fff;
    classDef comp fill:#1e3a5f,stroke:#38bdf8,stroke-width:2px,color:#fff;
    classDef manual fill:#701a75,stroke:#f472b6,stroke-width:2px,color:#fff;

    Unit["1. Pure Domain Unit Tests (Jest)<br/>• streakEngine, dayBoundary, frequency<br/>• Execution: < 50ms total"]:::unit
    Comp["2. Hook & Integration Tests (RNTL / In-Memory SQLite)<br/>• useTodayHabits, habitRepository<br/>• Execution: < 2 seconds"]:::comp
    Manual["3. Device Quality Checklist<br/>• Physical Android & iOS verification<br/>• Back button, keyboard, haptics"]:::manual

    Unit --> Comp
    Comp --> Manual
```

### 1.1 Pure Domain Unit Tests (`testing/unit/`)
Must execute in Node.js environment via `npx jest` in under 1 second:
- `streakEngine.test.ts`:
  - Daily habit with continuous streak.
  - Daily habit missed yesterday (streak resets to 0).
  - Daily habit uncompleted today, but completed yesterday (streak preserved until day-boundary cutoff).
  - Specific days schedule (e.g., Mon/Wed/Fri): missed Tuesday does NOT break streak.
  - Days per week schedule (e.g., 3x/week): weekly completion counter validation.
- `dayBoundary.test.ts`:
  - Normalized date calculation at 11:59 PM vs 1:30 AM (night-owl cutoff).
  - Leap year and month rollover transitions.

---

## 2. Security Strategy & Secret Hardening

### 2.1 Remediation of Plaintext Keystore Credentials
* **The Vulnerability**: In the existing `plugins/withAndroidSigning.js`, plaintext passwords from `.env.local` are written directly into `android/app/build.gradle`.
* **The Remediation**: The config plugin is refactored to instruct Gradle to read from system environment variables (`System.getenv()`) or Gradle project properties (`project.findProperty()`).
* **Result**: `android/app/build.gradle` will contain **zero** plaintext secrets, even if committed or shared.

### 2.2 Local-First Privacy Guarantee
* In a Habit Tracker, users track sensitive routines (mental health, addiction recovery, personal habits).
* By keeping the database local to device storage (`SQLite`), user habit logs never leave the device.
* Optional App Lock using `expo-local-authentication` (Biometrics / Face ID / Fingerprint) and `expo-secure-store` protects data when the app is placed in the background.

---

## 3. Reliability & Android Ergonomics Guardrails

### 3.1 SQLite Transaction Atomicity
When checking off a habit:
```typescript
await db.withTransactionAsync(async () => {
  await completionRepo.insert(habitId, dateString, 1);
  await habitRepo.updateLastCompleted(habitId, dateString);
});
```
If a crash or power loss occurs mid-write, the transaction is rolled back, preventing orphaned or corrupted completion states.

### 3.2 Android Keyboard Overlap & Font Padding Guards
1. **WindowInsets Padding**: Every modal bottom sheet binds `paddingBottom: insets.bottom + kbH` using `useKeyboardHeight.ts` to ensure text inputs never slide under the Android software keyboard.
2. **Typography Font-Padding Token**: All text elements render with `includeFontPadding: false` in `src/constants/Typography.ts` to prevent trailing glyph clipping on custom fonts (`Poppins`, `Inter`).
