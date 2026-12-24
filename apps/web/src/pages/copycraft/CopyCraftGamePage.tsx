import { useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ROUTES } from '@/config/constants'
import { CopyCraftGame } from '@/games/copycraft'
import { canCreateWebGL2 } from '@/games/copycraft/core/webgl'
import { getCopyCraftLevel } from '@/games/copycraft/shared'
/**
 * Stub game page: renders the root component so the chunk split can be verified.
 * The only importer of the CopyCraft core; replaced by the real game page in U4b.
 */
export default function CopyCraftGamePage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const level = useMemo(() => getCopyCraftLevel(Number(params.get('level'))), [params])
  const supported = useMemo(() => canCreateWebGL2(() => document.createElement('canvas')), [])
  if (!level) {
    return <main className="p-6"><p>This CopyCraft level is not available.</p><Link to={ROUTES.COPYCRAFT_SETUP}>Back</Link></main>
  }
  if (!supported) {
    return <main className="p-6"><p>CopyCraft needs WebGL 2, which this browser does not provide.</p><Link to={ROUTES.COPYCRAFT_SETUP}>Back</Link></main>
  }
  return (
    <div className="h-[calc(100vh-4rem)] w-full">
      <CopyCraftGame level={level} reducedMotion={window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false} onExit={() => navigate(ROUTES.COPYCRAFT_SETUP)} />
    </div>
  )
}
