# 04. Core Contracts, System Modules & Boundary Specifications

> **Status:** `PROPOSED — PENDING APPROVAL`  
> **Target Framework:** TypeScript 6 · Zod Schema Validation · Clean Architecture Interfaces  
> **Scope:** Core Contracts, Error Classification, Logging Port, Storage Port, Capability Modules

---

## 1. Structured Error Model (`src/core/errors/`)

To prevent unhandled rejections, silent failures, and opaque crash reports, WhereCash introduces a unified domain error taxonomy:

```typescript
// src/core/errors/AppError.ts

export type ErrorSeverity = 'fatal' | 'error' | 'warning' | 'info';

export type ErrorDomain =
  | 'VALIDATION'
  | 'STORAGE'
  | 'DATABASE'
  | 'NETWORK'
  | 'AUTH'
  | 'HARDWARE'
  | 'PARSER';

export interface AppErrorMetadata {
  domain: ErrorDomain;
  code: string;
  severity: ErrorSeverity;
  userFacingMessage: string;
  timestamp: string;
  details?: Record<string, unknown>;
  originalError?: unknown;
}

export class AppError extends Error {
  public readonly metadata: AppErrorMetadata;

  constructor(metadata: AppErrorMetadata) {
    super(metadata.userFacingMessage);
    this.name = `AppError[${metadata.domain}:${metadata.code}]`;
    this.metadata = metadata;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  public toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      message: this.message,
      metadata: this.metadata,
      stack: this.stack,
    };
  }
}
```

### 1.1 Concrete Domain Errors
```typescript
// Validation Error (e.g., negative amounts, empty names)
export class ValidationError extends AppError {
  constructor(field: string, reason: string) {
    super({
      domain: 'VALIDATION',
      code: 'INVALID_FIELD_VALUE',
      severity: 'warning',
      userFacingMessage: reason,
      timestamp: new Date().toISOString(),
      details: { field },
    });
  }
}

// Storage Error (e.g., corrupted SQLite disk write)
export class StorageError extends AppError {
  constructor(operation: string, originalError: unknown) {
    super({
      domain: 'STORAGE',
      code: 'IO_PERSISTENCE_FAILED',
      severity: 'error',
      userFacingMessage: 'Failed to save financial data to local disk. Check storage space.',
      timestamp: new Date().toISOString(),
      details: { operation },
      originalError,
    });
  }
}
```

---

## 2. Structured Logging & Telemetry Port (`src/core/logger/`)

### 2.1 The Problem in Current Codebase
In the current project, logging suppression is attempted in [`index.ts:6-11`](file:///c:/Users/sowbh/Desktop/MoneyApp/index.ts#L6-L11), which is dead code because Expo Router uses `expo-router/entry`. In addition, raw `console.log` statements are sprinkled throughout business logic.

### 2.2 The Logger Contract
```typescript
// src/core/logger/LoggerPort.ts

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LoggerPort {
  debug(message: string, context?: Record<string, unknown>): void;
  info(message: string, context?: Record<string, unknown>): void;
  warn(message: string, context?: Record<string, unknown>): void;
  error(message: string, error?: unknown, context?: Record<string, unknown>): void;
}
```

### 2.3 Concrete Environment Logger
```typescript
// src/core/logger/AppLogger.ts

import { LoggerPort, LogLevel } from './LoggerPort';
import { AppError } from '../errors/AppError';

class ProductionAwareLogger implements LoggerPort {
  private readonly isDev = __DEV__;

  public debug(message: string, context?: Record<string, unknown>): void {
    if (this.isDev) {
      console.log(`[DEBUG] ${message}`, context ?? '');
    }
  }

  public info(message: string, context?: Record<string, unknown>): void {
    if (this.isDev) {
      console.info(`[INFO] ${message}`, context ?? '');
    }
  }

  public warn(message: string, context?: Record<string, unknown>): void {
    console.warn(`[WARN] ${message}`, context ?? '');
  }

  public error(message: string, error?: unknown, context?: Record<string, unknown>): void {
    console.error(`[ERROR] ${message}`, error ?? '', context ?? '');

    // In production, forward to Sentry / Bugsnag if initialized
    if (!this.isDev && error instanceof AppError) {
      // TelemetryAdapter.captureException(error);
    }
  }
}

export const Logger: LoggerPort = new ProductionAwareLogger();
```

---

## 3. Storage & Persistence Contracts (`src/core/storage/`)

### 3.1 Key-Value Storage Contract (For Preferences & UI State)
```typescript
// src/core/storage/IKeyValueStorage.ts

export interface IKeyValueStorage {
  getItem<T>(key: string): Promise<T | null>;
  setItem<T>(key: string, value: T): Promise<void>;
  removeItem(key: string): Promise<void>;
  multiRemove(keys: string[]): Promise<void>;
  clearAll(): Promise<void>;
}
```

### 3.2 Relational Entity Repository Contract (For Financial Records)
```typescript
// src/core/storage/IRepository.ts

export interface IQueryOptions<T> {
  where?: Partial<T>;
  orderBy?: keyof T;
  orderDirection?: 'ASC' | 'DESC';
  limit?: number;
  offset?: number;
}

export interface IRepository<TEntity, TId = string> {
  findById(id: TId): Promise<TEntity | null>;
  findMany(options?: IQueryOptions<TEntity>): Promise<TEntity[]>;
  create(entity: Omit<TEntity, 'id'>): Promise<TEntity>;
  update(id: TId, patch: Partial<TEntity>): Promise<TEntity>;
  delete(id: TId): Promise<boolean>;
  transaction<R>(work: () => Promise<R>): Promise<R>;
}
```

---

## 4. Abstract Networking & Synchronization Port (`src/core/network/`)

While WhereCash operates offline-first, a clean synchronization boundary enables cloud backup and multi-device sync without leaking network concerns into screens:

```typescript
// src/core/network/INetworkClient.ts

export interface NetworkResponse<T> {
  data: T | null;
  status: number;
  isSuccess: boolean;
  error?: string;
}

export interface INetworkClient {
  get<T>(endpoint: string, headers?: Record<string, string>): Promise<NetworkResponse<T>>;
  post<T>(endpoint: string, body: unknown, headers?: Record<string, string>): Promise<NetworkResponse<T>>;
  put<T>(endpoint: string, body: unknown, headers?: Record<string, string>): Promise<NetworkResponse<T>>;
  delete<T>(endpoint: string, headers?: Record<string, string>): Promise<NetworkResponse<T>>;
}

// Sync Queue Port for Offline Reconciliation
export interface ISyncQueuePort {
  enqueueOperation(operation: {
    entity: 'transaction' | 'account' | 'budget' | 'loan';
    action: 'CREATE' | 'UPDATE' | 'DELETE';
    payload: Record<string, unknown>;
    timestamp: number;
  }): Promise<void>;

  processQueue(): Promise<{ processedCount: number; failedCount: number }>;
}
```

---

## 5. Optional Capability Modules & Activation Rules

WhereCash incorporates native hardware capabilities that may not be available on all devices, emulators, or build environments (e.g., Expo Go vs EAS Local Build):

```mermaid
graph TD
    classDef available fill:#064e3b,stroke:#34d399,stroke-width:1px,color:#fff;
    classDef fallback fill:#78350f,stroke:#f59e0b,stroke-width:1px,color:#fff;
    classDef check fill:#1e293b,stroke:#38bdf8,stroke-width:1px,color:#fff;

    Start["Capability Check at Startup"]:::check

    Start --> CheckBio["Biometric Authentication<br/>(Expo SecureStore + LocalAuth)"]:::check
    CheckBio -->|Hardware Enrolled| BioActive["Active: Face ID / Fingerprint Auth"]:::available
    CheckBio -->|Hardware Missing| BioFallback["Fallback: Passcode / None"]:::fallback

    Start --> CheckNotif["Push & Local Notifications<br/>(Expo Notifications)"]:::check
    CheckNotif -->|Standalone/Dev-Client| NotifActive["Active: High-Priority Android Alarm Channel"]:::available
    CheckNotif -->|Expo Go / Web| NotifFallback["Fallback: In-App Toast Reminders"]:::fallback

    Start --> CheckHaptic["Tactile Device Haptics<br/>(Expo Haptics)"]:::check
    CheckHaptic -->|Native iOS / Android| HapticActive["Active: Impact / Notification Haptics"]:::available
    CheckHaptic -->|Web / Unsupported| HapticFallback["Fallback: Silent No-Op"]:::fallback

    Start --> CheckSync["Cloud Backend Sync<br/>(Supabase / REST)"]:::check
    CheckSync -->|EXPO_PUBLIC_SYNC_ENABLED=true| SyncActive["Active: Background Mutation Queue"]:::available
    CheckSync -->|Default (Offline)| SyncFallback["Active: Pure Local-First Storage"]:::available
```

### Module Activation Rules:
1. **Biometric Security Module (`@infrastructure/hardware/biometrics`)**:
   - Activation Rule: Checked via `LocalAuthentication.hasHardwareAsync()` and `isEnrolledAsync()`.
   - Fallback: Gracefully disabled if biometric sensor is unavailable or unenrolled.
2. **Notification Alarm Module (`@infrastructure/hardware/notifications`)**:
   - Activation Rule: Guarded behind `Constants.appOwnership !== 'expo'`. Ensures background notification registrations never crash Expo Go.
   - Fallback: Emits in-app toasts when permissions are denied or when executing in unsupported environments.
3. **Cloud Sync Module (`@infrastructure/network/sync`)**:
   - Activation Rule: Activated only when `EXPO_PUBLIC_SYNC_ENABLED === 'true'` and valid auth session exists.
   - Fallback: The app operates 100% offline; all data mutations commit directly to local SQLite/AsyncStorage.
