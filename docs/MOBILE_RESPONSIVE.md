# Mobile and responsive behavior

- The game uses a viewport-sized layout with safe-area padding and a separate landscape layout for short screens.
- Tray interaction uses pointer events and pointer capture; touch dragging lifts the piece and suppresses native touch gestures over the board.
- The cinematic intro resizes its canvas for the viewport and caps device-pixel ratio at 2.
- The intro respects `prefers-reduced-motion`; the skip control remains available.

This iteration did not run device/browser visual testing. Validate narrow portrait, short landscape, safe-area devices, fullscreen entry/exit, and reduced-motion behavior before release.
