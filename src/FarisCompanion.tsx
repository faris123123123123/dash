import { useEffect, useState, useSyncExternalStore } from 'react'
import { FarisBehaviorController } from './faris'
import { POSES, type Pose } from './poses'
import type { GameEventBus, GameEvents } from './game-events'

type Props = { events: GameEventBus<GameEvents>; shooting: boolean }

const POSE: Record<string, Pose> = { cheering: 'cheer', attacking: 'shoot', celebrating: 'win', danger: 'warn' }

export default function FarisCompanion({ events, shooting }: Props) {
  const [controller] = useState(() => new FarisBehaviorController(events))
  useEffect(() => () => controller.dispose(), [controller])
  const current = useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
    controller.getSnapshot,
  )

  const pose: Pose = shooting ? 'shoot' : POSE[current.state] ?? 'idle'

  return (
    <div className="lane">
      <img
        key={pose}
        className={`faris ${shooting ? 'shooting' : current.state}`}
        src={POSES[pose].src}
        style={{ height: POSES[pose].h * 0.23 }}
        alt={`Faris: ${current.state}`}
      />
      <em aria-live="polite">{current.dialogue}</em>
    </div>
  )
}
