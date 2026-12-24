# Laser effects

The existing board canvas in `src/App.tsx` draws a timed beam across cleared rows and columns, followed by a hit effect. Its data comes from the successful return value of `place()` in `src/logic.ts`; the visual effect cannot modify board state or score.

This is not yet a standalone laser engine. The beam is not positioned from Faris's hand, has no asset-backed charge/attack/recovery animation, and does not perform target resolution. Those features require the approved character pose and anchor assets described in `FARIS_ASSET_SPEC.md`.
