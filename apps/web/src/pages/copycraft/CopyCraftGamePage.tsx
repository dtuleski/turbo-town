import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ROUTES } from '@/config/constants'
import { createBuildStore } from '@/games/copycraft/core/buildStore'
import { mapKey } from '@/games/copycraft/core/keys'
import type { PointerMode } from '@/games/copycraft/core/gesture'
import { canCreateWebGL2 } from '@/games/copycraft/core/webgl'
import { createCopyCraftScene } from '@/games/copycraft/three/scene'
import type { CopyCraftScene } from '@/games/copycraft/three/scene'
import { COPYCRAFT_BLOCK_TYPES, getCopyCraftLevel } from '@/games/copycraft/shared'

/**
 * Stub game page: mounts the scene so the chunk split can be verified.
 * The only importer of three.js; replaced by the real game page in U4b.
 */
export default function CopyCraftGamePage() {
  const [params] = useSearchParams()
  const levelNumber = Number(params.get('level'))
  const level = useMemo(() => getCopyCraftLevel(levelNumber), [levelNumber])
  const hostRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<CopyCraftScene | null>(null)
  const [mode, setModeState] = useState<PointerMode>('place')
  const [supported] = useState(() => canCreateWebGL2(() => document.createElement('canvas')))
  const [ghost, setGhost] = useState(level?.ghost === 'ON_BY_DEFAULT')

  useEffect(() => {
    if (!level || !supported || !hostRef.current) return
    const scene = createCopyCraftScene(hostRef.current, {
      level,
      store: createBuildStore(level),
      ghostVisible: level.ghost === 'ON_BY_DEFAULT',
    })
    sceneRef.current = scene
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      const a = mapKey({
        key: e.key,
        ctrlKey: e.ctrlKey,
        metaKey: e.metaKey,
        altKey: e.altKey,
        inTextField: !!el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName),
      })
      if (!a) return
      if (a.type === 'select') { const t = COPYCRAFT_BLOCK_TYPES[a.index]; if (t) scene.setSelected(t) }
      else if (a.type === 'mode') { scene.setMode(a.mode); setModeState(a.mode) }
      else if (a.type === 'orbit') scene.orbitKey(a.key)
      else if (a.type === 'zoom') scene.zoom(a.direction)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      scene.dispose()
      sceneRef.current = null
    }
  }, [level, supported])

  if (!level) {
    return <main className="p-6"><p>This CopyCraft level is not available.</p><Link to={ROUTES.COPYCRAFT_SETUP}>Back</Link></main>
  }
  if (!supported) {
    return <main className="p-6"><p>CopyCraft needs WebGL 2, which this browser does not provide.</p><Link to={ROUTES.COPYCRAFT_SETUP}>Back</Link></main>
  }
  const btn = 'min-h-[44px] min-w-[44px] rounded bg-gray-800 px-3 text-white'
  return (
    <div className="relative h-[calc(100vh-4rem)] w-full">
      <div ref={hostRef} className="h-full w-full" data-testid="copycraft-canvas-host" />
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
        {(['place', 'break', 'rotate'] as const).map((m) => (
          <button key={m} type="button" className={btn} aria-pressed={mode === m}
            onClick={() => { sceneRef.current?.setMode(m); setModeState(m) }}>{m}</button>
        ))}
        <button type="button" className={btn} aria-label="Zoom in" onClick={() => sceneRef.current?.zoom(-1)}>+</button>
        <button type="button" className={btn} aria-label="Zoom out" onClick={() => sceneRef.current?.zoom(1)}>-</button>
        {level.ghost !== 'UNAVAILABLE' && (
          <button type="button" className={btn} aria-pressed={ghost}
            onClick={() => { const v = !ghost; setGhost(v); sceneRef.current?.setGhostVisible(v) }}>ghost</button>
        )}
      </div>
    </div>
  )
}
