export type GameEvents = {
  'session:started': Record<string, never>
  'piece:grabbed': Record<string, never>
  'piece:placed': {
    rows: number
    columns: number
    combo: number
    score: number
  }
  'board:danger': { active: boolean }
  'game:over': { score: number }
}

type Handler<T> = (payload: T) => void

export class GameEventBus<Events extends object> {
  private readonly listeners = new Map<
    keyof Events,
    Set<Handler<Events[keyof Events]>>
  >()

  subscribe<K extends keyof Events>(event: K, handler: Handler<Events[K]>) {
    let listeners = this.listeners.get(event)
    if (!listeners) {
      listeners = new Set()
      this.listeners.set(event, listeners)
    }

    const storedHandler = handler as Handler<Events[keyof Events]>
    listeners.add(storedHandler)

    return () => {
      listeners?.delete(storedHandler)
      if (listeners?.size === 0) this.listeners.delete(event)
    }
  }

  emit<K extends keyof Events>(event: K, payload: Events[K]) {
    this.listeners.get(event)?.forEach(handler => handler(payload))
  }
}

export const gameEvents = new GameEventBus<GameEvents>()
