# Faris asset requirements

## Available

The repository currently contains only `public/faris.gif`. It is used in the lobby, intro, and companion presentation. No new or synthetic character art was added.

## Needed for a production character runtime

- Approved transparent character poses or a consistent sprite sheet for idle, thinking, cheering, attacking, celebrating, warning, and game-over reactions.
- Stable canvas dimensions, frame timing, and documented origin/pivot for each pose.
- A hand/beam origin per attack pose, plus separate horizontal, vertical, and dual-attack poses if those are desired.
- Mobile-sized optimized exports and a documented loading/error fallback.

Until those assets are supplied, the current GIF remains the visible character and the CSS effects must be treated as placeholder reactions, not final authored animation.
