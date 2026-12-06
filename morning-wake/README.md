# Morning Wake

iPad home-screen alarm app: at wake time it plays the latest *The Daily* episode. You clear the alarm obligation by scanning a kitchen QR with the iPad camera. After that, the episode keeps playing through your morning routine.

## How to use (iPad)

1. Open the deployed app in Safari.
2. Share → **Add to Home Screen**.
3. Open Morning Wake from the home screen.
4. Set a wake time → **Arm alarm**.
5. Print the kitchen QR and put it where you have to walk.
6. Leave the iPad **plugged in** with Morning Wake **open** overnight.
7. When it rings, walk the iPad to the kitchen and scan the QR.
8. Keep listening while you get ready; tap **Done for today** when finished.

### Important iOS limit

Safari/PWAs do not reliably fire alarms if the app is fully quit. v1 depends on overnight open + charging.

### Test without waiting

Use **Test ring now** to exercise Daily playback + QR dismiss anytime.

## Develop

```bash
cd morning-wake
npm install
npm run dev
npm test
npm run build
```

## Later (not in v1)

- Philips Hue morning lights
- Sonos multi-room so the iPad can stay on the nightstand
- Drop QR once the routine is automatic
