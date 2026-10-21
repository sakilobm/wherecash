<div align="center">

# 💎 WhereCash — Engineering & Architecture Hub
### *Ultra-Smooth, Offline-First Mobile Finance & Multi-Variant Release System*

[![Expo](https://img.shields.io/badge/Expo-v56.0-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React_Native-0.85.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Reanimated](https://img.shields.io/badge/Reanimated-4.3_Worklets-9842F5?style=for-the-badge)](https://docs.swmansion.com/react-native-reanimated/)
[![Zustand](https://img.shields.io/badge/State-Zustand_5-443e38?style=for-the-badge)](https://zustand.docs.pmnd.rs)
[![Build Target](https://img.shields.io/badge/Release-Coexisting_Dev_&_Prod-059669?style=for-the-badge)](./MULTI_APP_ENV_BUILD_GUIDE.md)

<p align="center">
  <b>Production-grade financial engineering</b> with 60/120fps UI worklets, zero-float precision arithmetic, headless logic hooks, and automated native release automation.
</p>

---

</div>

## 📚 Master Documentation Index

All core architectural blueprints, developer mastery guides, and CI/CD procedures are organized into specialized master guides:

<table>
  <thead>
    <tr>
      <th width="35%">Master Document</th>
      <th width="45%">Core Focus</th>
      <th width="20%">Target Audience</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>
        <a href="./DEVELOPER_GUIDE.md">
          <b>📖 Developer & Feature Master Guide</b>
        </a>
      </td>
      <td>
        • 3-Tier Layering Architecture (<150 line View Shells)<br>
        • Zustand Selective State Management<br>
        • UI-Thread Reanimated 3/4 Worklets<br>
        • Safe Financial Calculator & Parser (No <code>eval</code>)<br>
        • Budget Screen Refactoring & Native Android Traps
      </td>
      <td><code>Feature Devs</code><br><code>Mobile Architects</code></td>
    </tr>
    <tr>
      <td>
        <a href="./MULTI_APP_ENV_BUILD_GUIDE.md">
          <b>🚀 Multi-App & Release Build Guide</b>
        </a>
      </td>
      <td>
        • Coexisting Side-by-Side App Installs (<code>.dev</code> & <code>prod</code>)<br>
        • Dynamic Environment Splitting (<code>.env.*</code>)<br>
        • Single-Source Version Bumping (<code>version.json</code>)<br>
        • Headless Android Keystore Signing Plugin<br>
        • One-Click Production <code>.aab</code> Release Pipeline
      </td>
      <td><code>Release Engineers</code><br><code>DevOps / CI-CD</code></td>
    </tr>
  </tbody>
</table>

---

## 🏛️ System Architecture at a Glance

WhereCash strictly prohibits monolithic 800-line screen files. The entire codebase is engineered around **Clean Separation of Concerns**:

```mermaid
graph TD
    classDef shell fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#f8fafc;
    classDef hook fill:#1e1b4b,stroke:#818cf8,stroke-width:2px,color:#f8fafc;
    classDef atomic fill:#064e3b,stroke:#34d399,stroke-width:2px,color:#f8fafc;
    classDef store fill:#701a75,stroke:#f472b6,stroke-width:2px,color:#f8fafc;

    subgraph "1. PRESENTATION LAYER"
        V["📱 View Shell (src/app/...)<br/>• Strictly < 150 lines<br/>• Declarative layout only"]:::shell
        C["🧩 Atomic Components (src/components/...)<br/>• Pure dumb UI<br/>• Design tokens only"]:::atomic
    end

    subgraph "2. HEADLESS LOGIC LAYER"
        H["⚙️ Feature Hook (src/features/.../hooks/)<br/>• State, validation, device haptics<br/>• ZERO JSX returns"]:::hook
    end

    subgraph "3. PERSISTENCE & DATA"
        S["💾 Zustand Multi-Stores + SQLite / Drizzle<br/>• Selective shallow subscriptions<br/>• Atomic persistence"]:::store
    end

    V -->|Consumes| H
    V -->|Renders| C
    H -->|Syncs state & actions| V
    H -->|Emits events| S
    C -->|User events| H
```

---

## ⚡ Core Engineering Highlights

### 1. 🛡️ Financial Integrity & Precision Math
- **No Floating-Point Drift**: All currency values are calculated using integer cents/basis units or safe string parsers to eradicate precision bugs (e.g. `0.1 + 0.2 !== 0.3`).
- **Safe 2-Pass Shunting-Yard Parser**: The embedded financial calculator parses complex arithmetic expressions without risky `eval()` calls.

### 2. 📱 Side-by-Side Mobile Installs
- Dynamic package name resolution allows developers to have **WhereCash (Dev)** (`com.wherecash.app.dev`) and **WhereCash Production** (`com.wherecash.app`) coexisting on the same physical testing device.
- Zero risk of overwriting production SQLite databases during local debugging.

### 3. 🧵 Native 60/120fps UI Thread Performance
- Micro-interactions (e.g., account carousel scroll snapping, drawer expansions, card chevrons) run directly on the UI thread using **Reanimated Worklets** via `react-native-worklets`.
- Prevents UI frame drops during heavy JS thread operations.

### 4. 🤖 Native Android Traps Guardrails
- **Modal Keyboard Overlap**: Automatically handles WindowInsets and Android IME padding.
- **Font Clipping**: Standardized `includeFontPadding: false` token configs to eliminate native typography truncation.
- **Hardware Back Handlers**: Clean lifecycle subscriptions using `BackHandler` with atomic hook cleanup.

---

## 🛠️ Quick Developer Scripts

| Command | Action | Environment Target |
|:---|:---|:---|
| `npm start` | Launch Metro bundler with interactive Expo CLI | Local Dev |
| `npm run android` | Compile and boot local Android dev client | `.env.development` |
| `npm run bump-version` | Increment build number & sync `version.json` | All |
| `npm run build:prod-local` | Build signed local release `.apk` via Gradle | `.env.production` |
| `npm run release:aab` | **One-click** automated production Google Play `.aab` | Production |

---

## 🎯 Senior Engineer Checklist

Before submitting PRs or deploying a build, verify against our quality gates:

- [ ] **Shell Size**: Main screen file in `src/app/` is strictly under **150 lines**.
- [ ] **Headless Hook**: All modal states, haptic triggers, and formatting reside in `use[Feature]()`.
- [ ] **Worklet Verification**: Gesture/animation handlers use `'worklet';` and avoid crossing the bridge unnecessarily.
- [ ] **Android Validation**: Tested on an Android device with back-button navigation and keyboard avoidance.
- [ ] **Version Stamp**: Run `npm run bump-version` before generating release artifacts.

---

<div align="center">
  <sub>Maintained with ❤️ by the <b>WhereCash Core Team</b>. For detailed documentation, start with the <a href="./DEVELOPER_GUIDE.md">Developer Guide</a>.</sub>
</div>
