import { afterEach, expect, test, vi } from 'vitest'
import { FarisBehaviorController } from './faris'
import { GameEventBus, type GameEvents } from './game-events'

const createController = () => {
  const events = new GameEventBus<GameEvents>()
  const controller = new FarisBehaviorController(events, 1000)
  return { events, controller }
}

afterEach(() => vi.useRealTimers())

test('Faris reacts to a clear, celebrates combos, then returns to idle', () => {
  vi.useFakeTimers()
  const { events, controller } = createController()

  events.emit('piece:placed', { rows: 1, columns: 0, combo: 1, score: 100 })
  expect(controller.getSnapshot().state).toBe('attacking')

  events.emit('piece:placed', { rows: 1, columns: 1, combo: 2, score: 200 })
  expect(controller.getSnapshot().state).toBe('celebrating')

  vi.advanceTimersByTime(1000)
  expect(controller.getSnapshot().state).toBe('idle')
  controller.dispose()
})

test('danger and game over take priority over temporary reactions', () => {
  const { events, controller } = createController()

  events.emit('board:danger', { active: true })
  events.emit('piece:placed', { rows: 1, columns: 0, combo: 1, score: 100 })
  expect(controller.getSnapshot().state).toBe('danger')

  events.emit('game:over', { score: 100 })
  expect(controller.getSnapshot().state).toBe('gameover')
  events.emit('session:started', {})
  expect(controller.getSnapshot().state).toBe('idle')
  controller.dispose()
})

test('disposing the controller unsubscribes from game events', () => {
  const { events, controller } = createController()
  controller.dispose()
  events.emit('piece:grabbed', {})
  expect(controller.getSnapshot().state).toBe('idle')
})
