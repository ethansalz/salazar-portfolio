# Morning Wake Alarm — Design Spec

**Date:** 2026-12-06  
**Status:** Approved for v1 implementation  
**Product name (working):** Morning Wake

## Problem

I want a custom wake-up system that forces me out of bed and into a morning routine. A normal phone alarm is too easy to snooze. The wake soundtrack should be *The Daily* (NYT), and it should keep playing while I get ready.

## Goals (v1)

- Installable home-screen app used primarily on an **iPad** left plugged in overnight
- Set a wake time
- At wake time, automatically start the **latest episode of The Daily** in-app at high volume
- **No easy snooze** — the only way to clear the alarm obligation is scanning a **kitchen QR code** with the iPad camera
- After QR scan, **The Daily continues playing** through the morning routine until the episode ends or I pause/stop
- If The Daily cannot load, fall back to a loud built-in alarm tone so silence never wins
- Phone is **out of the loop** from day one

## Non-goals (v1)

- App Store / Play Store native apps
- NFC (iPhone/iPad web apps cannot use NFC reliably)
- Sonos / Sony / Vizio speaker control
- Smart lights
- Habit checklists, streaks, or coaching
- Multi-device sync (iPhone companion)

## Devices & roles

| Device | Role |
|--------|------|
| iPad (nightstand, charged) | Only runtime: arm alarm, fire wake audio, scan kitchen QR, continue playback |
| Kitchen QR printout | Physical dismiss target (replaces NFC brick for v1) |
| iPhone | Not used in v1 |
| Existing speakers | Manual later; not integrated in v1 |

## Core loop

1. Night before: open Morning Wake on iPad, set tomorrow’s wake time, leave app open/installed and iPad charging.
2. Wake time hits → app starts latest *The Daily* episode immediately (The Daily *is* the alarm).
3. I pick up the iPad and walk to the kitchen while audio continues.
4. I scan the kitchen QR with the iPad camera → alarm obligation clears (“I’m up”).
5. The Daily **keeps playing** while I get ready (~20–30 minutes).
6. Episode ends naturally, or I pause/stop when done.

## Alarm + audio behavior

- **Primary wake audio:** latest *The Daily* episode fetched from the public podcast feed and played with HTML audio inside the app.
- **Fallback wake audio:** looping built-in alarm tone if feed/episode fetch or playback fails.
- **Volume:** start at a high level (user-configurable later; v1 can use a fixed high default plus device volume).
- **Snooze:** none in v1. UI must not offer a one-tap snooze.
- **Dismiss vs stop:**
  - **QR scan** = clear alarm obligation only.
  - **Pause/Stop control** = available only *after* QR dismiss (or always available for the continuing podcast phase — see UX rules below).
- **UX rules:**
  - While alarm is active (pre-QR): no pause, no stop, no close affordance that easily kills audio; show “Scan kitchen QR to confirm you’re up.”
  - After QR: playback continues; normal pause/stop controls appear.

## QR dismiss

- App generates a stable dismiss token and displays a printable QR encoding that token (URL or payload the scanner recognizes).
- Scanning must happen in-app via the iPad camera.
- Matching token transitions state from `ringing` → `routine` (playing continues).
- Wrong QR codes are ignored with a brief error.

## State machine

```
idle → armed → ringing → routine → idle
                 │
                 └─(episode fail)→ ringing_fallback → routine → idle
```

- `idle` — no alarm set, or today’s alarm completed
- `armed` — wake time scheduled; wake lock preferred while page visible
- `ringing` — The Daily playing; QR required; pause/stop hidden
- `ringing_fallback` — fallback tone; QR required
- `routine` — alarm cleared; The Daily (or silence if fallback-only) may continue with normal controls

## Technical approach

- **Form factor:** Progressive Web App (Add to Home Screen) optimized for iPad Safari
- **Stack:** Vite + React + TypeScript, client-first
- **Persistence:** `localStorage` for wake time, dismiss token, and last-dismissed day
- **Podcast:** server-side or client fetch of The Daily RSS; resolve latest episode enclosure URL; play via `<audio>`
- **Scheduling:** while app is open/visible on nightstand iPad — clock check + optional notifications as best-effort backup. Document that **iPad must remain open/charging** for reliable v1 firing (acceptable per product decision)
- **Wake Lock API:** request screen wake lock while `armed` / `ringing` when supported
- **QR:** generate with a small QR library; scan with `BarcodeDetector` when available, else `@zxing/browser` / `jsQR` fallback for iOS
- **Hosting:** publishable web app via Cursor publish-app

## Reliability constraints (explicit)

iOS will not reliably fire a web alarm if the PWA is fully quit. v1 depends on:

- iPad plugged in overnight
- Morning Wake left open (or overnight screen strategy documented in README)
- Network available for The Daily; fallback tone otherwise

## Future expansion (not in v1 build)

1. Philips Hue (or HomeKit lights) fade-up at wake
2. Sonos multi-room so iPad can stay on the nightstand
3. Habit layer after QR (checklist, timing)
4. Optional phone out-of-loop already satisfied; later remove QR when routine is engrained

## Success criteria

- Can set a wake time on iPad and have The Daily start at that time while the app is open
- Cannot clear the alarm obligation without scanning the kitchen QR
- After QR, podcast continues until ended or manually stopped
- Fallback tone works offline / on feed failure
- App installable to iPad home screen and usable fullscreen
