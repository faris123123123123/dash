# Faris animation state machine

| State | Entry signal | Exit |
| --- | --- | --- |
| `idle` | Initial state, new session, or expired reaction | Next gameplay event |
| `thinking` | `piece:grabbed` | Reaction timeout |
| `cheering` | Placement without a clear | Reaction timeout |
| `attacking` | Placement clears one or more lines | Reaction timeout |
| `celebrating` | A clear occurs with a combo greater than one | Reaction timeout |
| `danger` | Board reaches the danger threshold | Board becomes safe or session restarts |
| `gameover` | `game:over` | Session restarts |

Danger takes priority over temporary placement reactions. The controller cancels pending timers on state changes and on disposal. CSS currently supplies the visible reaction; dedicated animation clips and finer-grained recovery/charge states are not implemented.
