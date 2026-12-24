import type { GameEventBus, GameEvents } from './game-events'

export type FarisState =
  | 'idle'
  | 'thinking'
  | 'cheering'
  | 'attacking'
  | 'celebrating'
  | 'danger'
  | 'gameover'

export type FarisSnapshot = { state: FarisState; dialogue: string }

const dialogue: Record<FarisState, string> = {
  idle: 'Pikir dulu...',
  thinking: 'Faris sedang memperhatikan...',
  cheering: 'Bagus! Lanjutkan!',
  attacking: 'Faris menembakkan laser!',
  celebrating: 'WAAAH, keren sekali!',
  danger: 'Hati-hati, pelan-pelan!',
  gameover: 'Yah, permainan selesai.',
}

const snapshot = (state: FarisState): FarisSnapshot => ({
  state,
  dialogue: dialogue[state],
})

export class FarisBehaviorController {
  private current = snapshot('idle')
  private readonly listeners = new Set<() => void>()
  private readonly unsubscribe: Array<() => void>
  private timeout: ReturnType<typeof setTimeout> | undefined
  private dangerous = false

  constructor(
    private readonly events: GameEventBus<GameEvents>,
    private readonly reactionDuration = 1100,
  ) {
    this.unsubscribe = [
      events.subscribe('session:started', () => this.reset()),
      events.subscribe('piece:grabbed', () => this.react('thinking')),
      events.subscribe('piece:placed', result => {
        const cleared = result.rows + result.columns
        this.react(
          cleared === 0
            ? 'cheering'
            : result.combo > 1
              ? 'celebrating'
              : 'attacking',
        )
      }),
      events.subscribe('board:danger', ({ active }) => {
        this.dangerous = active
        if (active) this.setState('danger')
        else if (this.current.state === 'danger') this.setState('idle')
      }),
      events.subscribe('game:over', () => this.setState('gameover')),
    ]
  }

  getSnapshot = () => this.current

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  dispose() {
    this.unsubscribe.forEach(unsubscribe => unsubscribe())
    this.clearTimeout()
    this.listeners.clear()
  }

  private reset() {
    this.dangerous = false
    this.setState('idle')
  }

  private react(state: FarisState) {
    if (this.dangerous) {
      this.setState('danger')
      return
    }
    this.setState(state)
    this.timeout = setTimeout(() => this.setState('idle'), this.reactionDuration)
  }

  private setState(state: FarisState) {
    this.clearTimeout()
    this.current = snapshot(state)
    this.listeners.forEach(listener => listener())
  }

  private clearTimeout() {
    if (this.timeout !== undefined) clearTimeout(this.timeout)
    this.timeout = undefined
  }
}
