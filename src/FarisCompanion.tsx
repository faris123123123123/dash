import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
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

  const img = useRef<HTMLImageElement>(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const frames = pose === 'shoot'
      ? ['translateX(-10px) scale(.94,1.05)', 'translateX(4px) scale(1.08,.94)', 'none']
      : ['scale(1.12,.86)', 'translateY(-6px) scale(.95,1.06)', 'none']
    img.current?.animate(frames.map((transform) => ({ transform })), { duration: 260, easing: 'ease-out' })
  }, [pose])

  return (
    <div className="lane">
      <img
        ref={img}
        className={`faris ${shooting ? 'shooting' : current.state}`}
        src={POSES[pose].src}
        style={{ height: POSES[pose].h * 0.23 }}
        alt={`Faris: ${current.state}`}
      />
      <em aria-live="polite">{current.dialogue}</em>
    </div>
  )
}
