# Faris character system

`src/faris.ts` is a UI-independent behavior controller. It subscribes to gameplay events and publishes an immutable `{ state, dialogue }` snapshot. Temporary grab, placement, clear, and combo reactions return to idle after the configured reaction period. Danger and game-over reactions persist until a subsequent board/session event changes them.

`src/FarisCompanion.tsx` subscribes to the controller using React's external-store API, displays the existing GIF, and announces dialogue through a polite live region. It disposes the controller on unmount.

Current limitation: this is a reactive companion state and presentation, not a rigged or frame-based character animation system. Character pose transitions and an accurate hand anchor depend on new character artwork.
