import { useEffect, useState, useSyncExternalStore } from 'react'
import { FarisBehaviorController } from './faris'
import type { GameEventBus, GameEvents } from './game-events'

type Props = { events: GameEventBus<GameEvents> }

export default function FarisCompanion({ events }: Props) {
  const [controller] = useState(() => new FarisBehaviorController(events))
  useEffect(() => () => controller.dispose(), [controller])
  const current = useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
    controller.getSnapshot,
  )

  return (
    <div className="lane">
      <div
        className={`faris ${current.state}`}
        role="img"
        aria-label={`Faris: ${current.state}`}
      />
      <em aria-live="polite">{current.dialogue}</em>
    </div>
  )
}
