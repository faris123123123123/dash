# Gameplay event system

`src/game-events.ts` defines the typed `GameEvents` contract and a small publish/subscribe bus. The shared `gameEvents` instance currently carries:

| Event | Producer | Purpose |
| --- | --- | --- |
| `session:started` | Restart/start action | Reset companion state |
| `piece:grabbed` | Tray pointer-down | Show a thinking reaction |
| `board:danger` | Successful placement | Notify the companion when occupancy reaches 40 cells |
| `piece:placed` | Successful placement | Trigger cheer, attack, or combo celebration |
| `game:over` | Game-over effect | Hold the game-over reaction |

Subscribers receive an unsubscribe callback. Event payload types are checked at the producer and subscriber call sites. Event delivery is synchronous; the bus is not a queue or persistent event store.

Tests: `npm test` includes controller tests for event-to-state mapping and listener cleanup.
