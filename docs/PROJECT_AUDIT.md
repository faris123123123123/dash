# DASH project audit

## Current implementation

- Vite, React, and TypeScript application; Vercel can serve the generated `dist/` output.
- `src/logic.ts` is a React-free board/piece engine. `src/logic.test.ts` covers invalid placements and multi-line scoring.
- `src/App.tsx` owns the session, score, drag interaction, canvas drawing, and sound effects.
- `src/intro.tsx` renders the fullscreen intro on a canvas and uses the existing `public/faris.gif`.
- `src/audio.ts` loads the existing sound effects from `public/sfx/`.
- `src/style.css` provides the game layout, drag visuals, intro, and responsive landscape rules.
- The only Faris character art currently available is `public/faris.gif`; there are no separate poses or hand-anchor metadata.

## Changes in this iteration

- Added a typed event bus and routed piece-grab, placement, danger, session-start, and game-over events to a Faris behavior controller.
- Added a companion presentation that reacts to those events and releases its listeners and timers when unmounted.
- Added focused tests for reaction priority, recovery, and event cleanup.

## Remaining gaps

- Session, score, and board rendering still live in `App.tsx`; the full engine/module split is not complete.
- The board laser is a canvas effect based on cleared rows/columns. It is not anchored to a character hand and does not control puzzle outcomes.
- The GIF does not provide authored poses, expressions, or reliable skeletal/hand animation.
- Browser-based visual, mobile-device, and performance profiling have not been performed as part of this change.
