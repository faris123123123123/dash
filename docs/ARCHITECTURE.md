# DASH architecture

## Implemented flow

`src/logic.ts` calculates placements, clears, score deltas, and combos without depending on React. When at least one shape can be placed, each new tray includes at least two playable pieces. `src/App.tsx` applies those results to the session and emits typed gameplay events through `src/game-events.ts`. `src/faris.ts` maps those events to temporary or persistent character states; `src/FarisCompanion.tsx` renders the current state and dialogue.

The board canvas remains a presentation layer inside `App.tsx`. It draws the committed board and the visual clear effect from the placement result. It does not decide whether a placement or clear is valid.

## Ownership

| Concern | Current owner |
| --- | --- |
| Placement validity, row/column clears, points, combo | `src/logic.ts` |
| Session state, drag/drop, best score, canvas | `src/App.tsx` |
| Gameplay event contracts and subscriptions | `src/game-events.ts` |
| Faris response mapping and reaction lifecycle | `src/faris.ts` |
| Faris DOM and accessible dialogue | `src/FarisCompanion.tsx` |
| Audio playback | `src/audio.ts` |
| Cinematic canvas | `src/intro.tsx` |

## Boundaries and next steps

Character reactions only consume gameplay events; they do not own puzzle rules. Canvas laser effects are visual and do not mutate the board. A future extraction of session orchestration, canvas rendering, and an asset-backed animation/laser runtime should happen independently and preserve the current `logic.ts` API.

The current character uses CSS reactions around the available GIF. True hand-origin lasers, independent character poses, and the complete rendering/animation architecture require new, authored character assets and are not represented as completed features here.
