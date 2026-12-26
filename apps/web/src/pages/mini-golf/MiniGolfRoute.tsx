import { lazy, Suspense, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import CopyCraftRouteBoundary from '../copycraft/CopyCraftRouteBoundary'
import MiniGolfGamePage from './MiniGolfGamePage'
import { shouldUse3d } from './miniGolfRollout'

// Lazy so three.js stays out of the entry chunk
const MiniGolf3DPage = lazy(() => import('./MiniGolf3DPage'))

/** Game route: 2D unless the launch asked for 3D and WebGL 2 works. A failed 3D chunk or render falls back to 2D. */
export default function MiniGolfRoute() {
  const [search] = useSearchParams()
  const [use3d] = useState(() => shouldUse3d(search))
  if (!use3d) return <MiniGolfGamePage />
  return (
    <CopyCraftRouteBoundary fallback={<MiniGolfGamePage />}>
      <Suspense fallback={null}><MiniGolf3DPage /></Suspense>
    </CopyCraftRouteBoundary>
  )
}
