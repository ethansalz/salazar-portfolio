# Morning Wake Alarm Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship an iPad home-screen PWA that fires at a set time, plays the latest *The Daily* episode, requires a kitchen QR scan to clear the alarm obligation, then keeps the episode playing through the morning routine.

**Architecture:** Client-first Vite + React + TypeScript PWA under `morning-wake/`. Alarm state machine and podcast resolution live in focused modules; UI screens bind to that state. Persistence is `localStorage`. No backend required for v1 (iPad-only).

**Tech Stack:** Vite, React 19, TypeScript, vitest, qrcode, @zxing/browser, vite-plugin-pwa

## Global Constraints

- Target: iPad Safari / Add to Home Screen PWA
- Phone out of loop; no multi-device sync
- No snooze control in ringing states
- QR dismiss clears alarm obligation only; audio continues
- Fallback alarm tone if The Daily cannot play
- No Sonos / lights / NFC in v1
- App lives in `morning-wake/` (portfolio site at repo root stays untouched)

---

### Task 1: Scaffold app + alarm state machine

**Files:**
- Create: `morning-wake/package.json`
- Create: `morning-wake/vite.config.ts`
- Create: `morning-wake/tsconfig.json`
- Create: `morning-wake/tsconfig.app.json`
- Create: `morning-wake/tsconfig.node.json`
- Create: `morning-wake/index.html`
- Create: `morning-wake/src/main.tsx`
- Create: `morning-wake/src/App.tsx`
- Create: `morning-wake/src/vite-env.d.ts`
- Create: `morning-wake/src/alarm/types.ts`
- Create: `morning-wake/src/alarm/stateMachine.ts`
- Create: `morning-wake/src/alarm/stateMachine.test.ts`
- Create: `morning-wake/README.md`

**Interfaces:**
- Produces: `AlarmPhase = 'idle' | 'armed' | 'ringing' | 'ringing_fallback' | 'routine'`
- Produces: `AlarmState { phase, wakeTime: string | null, dismissedOn: string | null }`
- Produces: `transition(state, event) => AlarmState` for events `ARM`, `FIRE`, `FIRE_FALLBACK`, `DISMISS_QR`, `STOP_ROUTINE`, `RESET`

- [ ] **Step 1: Scaffold Vite React-TS app in `morning-wake/` with vitest**
- [ ] **Step 2: Write state machine tests for the full happy path and fallback path**
- [ ] **Step 3: Implement `transition` to pass tests**
- [ ] **Step 4: Commit**

### Task 2: Persistence, clock arming, wake lock helpers

**Files:**
- Create: `morning-wake/src/alarm/storage.ts`
- Create: `morning-wake/src/alarm/storage.test.ts`
- Create: `morning-wake/src/alarm/schedule.ts`
- Create: `morning-wake/src/alarm/schedule.test.ts`
- Create: `morning-wake/src/alarm/wakeLock.ts`

**Interfaces:**
- Produces: `loadAlarmConfig()` / `saveAlarmConfig(config)` for `{ wakeTime, dismissToken, dismissedOn }`
- Produces: `shouldFire(now, wakeTime, dismissedOn) => boolean` — true when local HH:mm matches and not already dismissed today
- Produces: `requestWakeLock()` / `releaseWakeLock()` wrappers

- [ ] **Step 1: Tests for storage round-trip and shouldFire day boundary**
- [ ] **Step 2: Implement storage + schedule + wakeLock**
- [ ] **Step 3: Commit**

### Task 3: The Daily feed resolver + audio controller

**Files:**
- Create: `morning-wake/src/podcast/theDaily.ts`
- Create: `morning-wake/src/podcast/theDaily.test.ts`
- Create: `morning-wake/src/audio/playback.ts`
- Create: `morning-wake/public/fallback-alarm.wav` (generated short loopable tone)

**Interfaces:**
- Produces: `fetchLatestDailyEpisode(): Promise<{ title: string; audioUrl: string; pubDate: string }>`
- Produces: `PlaybackController` with `playUrl(url)`, `playFallback()`, `pause()`, `stop()`, `onEnded(cb)`
- Feed URL constant: NYT The Daily public RSS (verify at implement time)

- [ ] **Step 1: Test RSS XML parsing with fixture**
- [ ] **Step 2: Implement fetch + parse + PlaybackController**
- [ ] **Step 3: Commit**

### Task 4: QR token, printable code, scanner

**Files:**
- Create: `morning-wake/src/qr/token.ts`
- Create: `morning-wake/src/qr/token.test.ts`
- Create: `morning-wake/src/qr/QrPrint.tsx`
- Create: `morning-wake/src/qr/QrScanner.tsx`

**Interfaces:**
- Produces: `getOrCreateDismissToken(): string` (stable in localStorage)
- Produces: payload string `morning-wake:<token>`
- Produces: `QrPrint` shows canvas/img for kitchen printout
- Produces: `QrScanner` calls `onDismiss()` only when scanned payload matches token

- [ ] **Step 1: Token tests**
- [ ] **Step 2: Implement print + scanner UI components**
- [ ] **Step 3: Commit**

### Task 5: App shell UI + wire full loop

**Files:**
- Create: `morning-wake/src/hooks/useAlarmEngine.ts`
- Create: `morning-wake/src/components/ArmScreen.tsx`
- Create: `morning-wake/src/components/RingingScreen.tsx`
- Create: `morning-wake/src/components/RoutineScreen.tsx`
- Create: `morning-wake/src/styles.css`
- Modify: `morning-wake/src/App.tsx`
- Modify: `morning-wake/index.html` (apple PWA meta)
- Create: `morning-wake/public/manifest.webmanifest`
- Modify: `morning-wake/vite.config.ts` (PWA plugin)

**Interfaces:**
- Consumes: state machine, schedule, podcast, playback, QR modules
- Produces: working UI for arm → ring → QR → routine

- [ ] **Step 1: Wire `useAlarmEngine` polling every second while armed**
- [ ] **Step 2: Build screens with ringing restrictions (no pause until QR)**
- [ ] **Step 3: Add PWA manifest + apple meta + basic installable icons**
- [ ] **Step 4: Manual smoke test in browser**
- [ ] **Step 5: Commit**

### Task 6: README, verify, publish prep

**Files:**
- Modify: `morning-wake/README.md`
- Verify tests pass and `npm run build` succeeds

- [ ] **Step 1: Document iPad overnight setup + QR print steps**
- [ ] **Step 2: Run lint/tests/build**
- [ ] **Step 3: Commit, push, open PR**
