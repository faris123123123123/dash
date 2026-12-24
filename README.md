# DASH — FARISHADMADE
`npm install` · `npm run dev` · `npm test` · `npm run build` (output `dist`, preset Vite).

## Cinematic opening

The lobby is introduced by a 5.2-second fullscreen sequence featuring the existing `public/faris.gif`
asset, responsive energy particles, charging rings, and a laser-driven lobby transition. A touch-friendly
**SKIP INTRO** control completes the same transition immediately. The introduction plays once per browser
session and is reduced to a shorter version for `prefers-reduced-motion`.

Belum ada: BGM, pose sprite Faris, volume slider, PRD/DESIGN/TECHNICAL_SPEC.

## Gameplay companion

Faris responds to piece pickup, placement, line clears, combos, dangerous board occupancy, and game over
through a typed event bus and a small behavior controller. The current reactions use the existing GIF and
CSS; hand-anchored lasers and authored character poses require additional approved art. See
[`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) and [`docs/PROJECT_AUDIT.md`](./docs/PROJECT_AUDIT.md).
