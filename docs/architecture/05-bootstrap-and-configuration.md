# 05. Bootstrap, Lifecycle & Configuration Architecture

> **Status:** `PROPOSED — PENDING APPROVAL`  
> **Target Framework:** Expo SDK 56 · Expo Router v56 · React Native 0.85.3  
> **Scope:** Startup Lifecycle, Environment Configuration Validation, Secret Isolation, Production Hardening

---

## 1. Startup Lifecycle & Bootstrap State Machine

The proposed boot sequence eliminates dead entry code, guarantees sequential hydration, and prevents race conditions between splash dismissal, font loading, and authentication routing.

```mermaid
sequenceDiagram
    autonumber
    participant Native as Native Android/iOS OS
    participant Entry as expo-router/entry
    participant RootLayout as src/app/_layout.tsx
    participant Config as Environment & Config Validator
    participant Services as Fonts, Haptics & Notification Channels
    participant Stores as Zustand Persistence Hydration
    participant Gateway as src/app/index.tsx (Traffic Director)
    participant UI as Destination Screen

    Native->>Entry: Launch Application Process
    Entry->>RootLayout: Mount Root Application Container
    RootLayout->>Native: SplashScreen.preventAutoHideAsync()
    RootLayout->>Services: applyGlobalHapticPatch() & silenceProductionLogs()
    
    par Asynchronous Bootstrap Tasks
        RootLayout->>Config: Validate Environment (validateConfig())
        RootLayout->>Services: useCachedFonts() (Inter & Poppins)
        RootLayout->>Services: setupNotificationChannels()
        RootLayout->>Stores: onRehydrateStorage (AsyncStorage / SQLite)
        RootLayout->>Stores: Check Demo Crash Snapshot (hasDemoSnapshot())
    end

    Stores-->>RootLayout: All stores rehydrated & isLoading = false
    Services-->>RootLayout: Fonts loaded (or fontError handled)
    Config-->>RootLayout: Config Validated

    RootLayout->>Gateway: Mount Traffic Director (src/app/index.tsx)
    alt User is Authenticated
        Gateway->>UI: Redirect to /(tabs)
    else User is Unauthenticated
        Gateway->>UI: Redirect to /onboarding
    end

    UI-->>RootLayout: Target screen mounted & appReady = true
    RootLayout->>Native: Dismiss Custom SplashOverlay & Native Splash
```

---

## 2. Environment Configuration Model & Zod Validation

### 2.1 The Problem in Current Codebase
Currently, [`app.config.js`](file:///c:/Users/sowbh/Desktop/MoneyApp/app.config.js#L6-L26) parses `.env` files via regex without schema validation, leaving runtime logic vulnerable to missing or malformed configuration strings.

### 2.2 Validated Configuration Schema
```typescript
// src/core/config/envSchema.ts

import { z } from 'zod';

export const EnvSchema = z.object({
  APP_ENV: z.enum(['development', 'preview', 'production']).default('development'),
  APP_NAME: z.string().min(1).default('WhereCash'),
  APP_PACKAGE: z.string().min(3).default('com.wherecash.app'),
  EXPO_PUBLIC_API_URL: z.string().url().optional(),
  EXPO_PUBLIC_SYNC_ENABLED: z
    .string()
    .transform((val) => val === 'true')
    .default('false'),
  EXPO_PUBLIC_ANALYTICS_ENABLED: z
    .string()
    .transform((val) => val === 'true')
    .default('false'),
});

export type AppConfig = z.infer<typeof EnvSchema>;

export function validateEnvironment(): AppConfig {
  const rawEnv = {
    APP_ENV: process.env.APP_ENV,
    APP_NAME: process.env.APP_NAME,
    APP_PACKAGE: process.env.APP_PACKAGE,
    EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
    EXPO_PUBLIC_SYNC_ENABLED: process.env.EXPO_PUBLIC_SYNC_ENABLED,
    EXPO_PUBLIC_ANALYTICS_ENABLED: process.env.EXPO_PUBLIC_ANALYTICS_ENABLED,
  };

  const result = EnvSchema.safeParse(rawEnv);
  if (!result.success) {
    console.error('[CONFIG] Environment validation failure:', result.error.format());
    throw new Error('Invalid runtime configuration. Check .env variables.');
  }

  return result.data;
}

export const Config: AppConfig = validateEnvironment();
```

---

## 3. Secret Management & Hardened Keystore Signing

### 3.1 Eliminating Plaintext Credential Leaks in `build.gradle`
In the current audit, [`plugins/withAndroidSigning.js`](file:///c:/Users/sowbh/Desktop/MoneyApp/plugins/withAndroidSigning.js) extracts the keystore password from `.env.local` and injects it as a plaintext string inside `android/app/build.gradle`.

### 3.2 Proposed Hardened Gradle Plugin
Instead of writing passwords into `build.gradle`, the plugin will configure Gradle to read from system environment variables or Gradle project properties:

```javascript
// plugins/withAndroidSigning.js (Refactored)

const { withAppBuildGradle } = require('@expo/config-plugins');

module.exports = function withAndroidSigning(config) {
  return withAppBuildGradle(config, (config) => {
    if (config.modResults.language === 'groovy') {
      config.modResults.contents = injectSecureSigning(config.modResults.contents);
    }
    return config;
  });
};

function injectSecureSigning(buildGradle) {
  // Use System.getenv() or project.findProperty() inside Groovy
  // ZERO plaintext secrets written to disk!
  const secureSigningBlock = `
        release {
            def keystorePath = System.getenv("RELEASE_KEYSTORE_PATH") ?: project.findProperty("RELEASE_KEYSTORE_PATH") ?: "../../my-new-app.keystore"
            def keystorePass = System.getenv("RELEASE_KEYSTORE_PASSWORD") ?: project.findProperty("RELEASE_KEYSTORE_PASSWORD")
            def keyAliasVal  = System.getenv("RELEASE_KEY_ALIAS") ?: project.findProperty("RELEASE_KEY_ALIAS") ?: "my-key-alias"
            def keyPassVal   = System.getenv("RELEASE_KEY_PASSWORD") ?: project.findProperty("RELEASE_KEY_PASSWORD")

            if (keystorePass != null && keyPassVal != null) {
                storeFile file(keystorePath)
                storePassword keystorePass
                keyAlias keyAliasVal
                keyPassword keyPassVal
            }
        }`;

  if (buildGradle.includes('signingConfigs {') && !/signingConfigs\s*\{\s*release\s*\{/.test(buildGradle)) {
    buildGradle = buildGradle.replace('signingConfigs {', `signingConfigs {${secureSigningBlock}`);
  }

  return buildGradle;
}
```

---

## 4. Production Hardening: True Console Silencing

Because `index.ts` is not executed by `expo-router/entry`, production console suppression must be executed at the very top of [`src/app/_layout.tsx`](file:///c:/Users/sowbh/Desktop/MoneyApp/src/app/_layout.tsx):

```typescript
// src/app/_layout.tsx (Top of file)

import { applyGlobalHapticPatch } from '@/services/hapticsService';

// Production console silencing
if (!__DEV__) {
  console.log = () => {};
  console.info = () => {};
  console.debug = () => {};
  // Retain console.error and console.warn for Sentry / native exception handlers
}

applyGlobalHapticPatch();
```

---

## 5. Multi-Environment Build Profiles

```mermaid
graph TD
    classDef dev fill:#1e3a5f,stroke:#38bdf8,stroke-width:1px,color:#fff;
    classDef prod fill:#064e3b,stroke:#34d399,stroke-width:1px,color:#fff;

    Trigger["Build Trigger (scripts/export-build.js)"]

    Trigger -->|--env development| DevFlow["Development Profile<br/>• APP_PACKAGE=com.wherecash.app.dev<br/>• APP_NAME=WhereCash (Dev)<br/>• Separate SQLite DB / AsyncStorage<br/>• Debug signing"]:::dev

    Trigger -->|--env production| ProdFlow["Production Profile<br/>• APP_PACKAGE=com.wherecash.app<br/>• APP_NAME=WhereCash<br/>• Release Keystore signing<br/>• Hermes minification & R8 ProGuard"]:::prod
```

### Benefits:
1. **Side-by-Side Coexistence**: Both packages install on the same test device simultaneously without conflict.
2. **Zero Data Loss**: Developing and clearing data on the dev build never alters the production database.
3. **Automated Version Increment**: Single source of truth in `version.json` ensures synchronized version codes across native manifests.
