import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ROUTES } from '@/config/constants'
import { completeGame, isRateLimitError, startGame } from '@/api/game'
import ScoreBreakdownModal from '@/components/game/ScoreBreakdownModal'
import { createCopyCraftSession } from '@/services/copycraftSession'
import type { CopyCraftSession } from '@/services/copycraftSession'
import { CopyCraftGame } from '@/games/copycraft'
import type { CopyCraftSubmission, CopyCraftText } from '@/games/copycraft'
import { canCreateWebGL2 } from '@/games/copycraft/core/webgl'
import { getCopyCraftLevel } from '@/games/copycraft/shared'
import { buildGameText } from './copycraftText'
import { recordStars } from './progress'

const BOX = 'mx-auto max-w-md p-6 text-center text-white'
const BTN = 'inline-flex min-h-[44px] items-center justify-center rounded-md bg-green-600 px-4 font-bold text-white'

function CopyCraftSessionView({ difficulty, levelId }: { difficulty: number; levelId: 'easy' | 'medium' | 'hard' }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const level = useMemo(() => getCopyCraftLevel(difficulty)!, [difficulty])
  const cell = useRef<CopyCraftSession | null>(null)
  if (!cell.current) {
    cell.current = createCopyCraftSession({
      api: {
        startGame: async (i) => {
          const g = await startGame(i)
          return { id: g.id, canPlay: g.canPlay !== false }
        },
        completeGame,
      },
      difficulty,
      isRateLimit: isRateLimitError,
    })
  }
  const session = cell.current
  const state = useSyncExternalStore(session.subscribe, session.getState, session.getState)
  const [modalOpen, setModalOpen] = useState(true)
  const [sound, setSound] = useState(true)
  const reduced = useMemo(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false, [])
  const text = useMemo(() => buildGameText(t) as unknown as Partial<CopyCraftText>, [t])

  useEffect(() => {
    void session.start()
  }, [session])

  const result = state.result
  const cc = result?.copycraft ?? null
  useEffect(() => {
    if (cc) recordStars(levelId, cc.stars)
  }, [cc, levelId])

  const exit = () => navigate(ROUTES.COPYCRAFT_SETUP)

  if (state.phase === 'starting' || state.phase === 'idle') {
    return <main className={BOX} aria-busy="true"><p>{t('copycraft.session.starting')}</p></main>
  }
  if (state.phase === 'startFailed') {
    return (
      <main className={BOX}>
        <p role="alert">{state.startFailure === 'limit' ? t('copycraft.session.limit') : t('copycraft.session.startFailed')}</p>
        <Link className={`${BTN} mt-4`} to={ROUTES.COPYCRAFT_SETUP}>{t('copycraft.session.backToSetup')}</Link>
      </main>
    )
  }

  const breakdown = result?.scoreBreakdown
    ? { ...result.scoreBreakdown, difficulty: t(`copycraft.levels.${levelId}.name`) }
    : null
  return (
    <div className="relative h-[calc(100dvh-8rem)] w-full">
      <CopyCraftGame
        level={level}
        text={text}
        soundEnabled={sound}
        onSoundChange={setSound}
        reducedMotion={reduced}
        onSubmit={(s: CopyCraftSubmission) => { setModalOpen(true); void session.submit(s) }}
        onExit={exit}
      />
      {state.phase === 'submitting' && (
        <div role="status" className="absolute inset-x-0 top-16 mx-auto w-fit rounded bg-slate-900/90 px-4 py-2 text-white">{t('copycraft.session.submitting')}</div>
      )}
      {state.phase === 'submitFailed' && (
        <div role="alert" className="absolute inset-x-0 top-16 mx-auto flex w-fit items-center gap-3 rounded bg-red-900/95 px-4 py-2 text-white">
          <span>{t('copycraft.session.submitFailed')}</span>
          <button type="button" className={BTN} onClick={() => void session.retry()}>{t('copycraft.session.retry')}</button>
        </div>
      )}
      <ScoreBreakdownModal
        isOpen={state.phase === 'submitted' && modalOpen}
        onClose={() => setModalOpen(false)}
        scoreBreakdown={breakdown}
        leaderboardRank={result?.leaderboardRank ?? null}
        onPlayAgain={exit}
        gameType="COPYCRAFT"
        extraSection={cc ? (
          <section className="rounded-lg bg-card px-3 py-2 text-center text-sm" aria-label={t('copycraft.result.heading')}>
            <p className="text-2xl text-amber-400" aria-label={t('copycraft.result.stars', { count: cc.stars })}>
              <span aria-hidden="true">{'\u2605'.repeat(cc.stars) + '\u2606'.repeat(3 - cc.stars)}</span>
            </p>
            <p>{t('copycraft.result.blocks', { correct: cc.correct, total: cc.total })}</p>
            {cc.extra > 0 && <p>{t('copycraft.result.extra', { count: cc.extra })}</p>}
            {cc.ghostUsed && <p>{t('copycraft.result.ghostUsed')}</p>}
          </section>
        ) : null}
      />
    </div>
  )
}

export default function CopyCraftGamePage() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const supported = useMemo(() => canCreateWebGL2(() => document.createElement('canvas')), [])
  const difficulty = Number(params.get('level'))
  const level = useMemo(() => getCopyCraftLevel(difficulty), [difficulty])
  if (!level) {
    return <main className={BOX}><p>{t('copycraft.session.badLevel')}</p><Link className={`${BTN} mt-4`} to={ROUTES.COPYCRAFT_SETUP}>{t('copycraft.session.backToSetup')}</Link></main>
  }
  if (!supported) {
    return <main className={BOX}><p>{t('copycraft.session.noWebgl')}</p><Link className={`${BTN} mt-4`} to={ROUTES.COPYCRAFT_SETUP}>{t('copycraft.session.backToSetup')}</Link></main>
  }
  return <CopyCraftSessionView key={level.id} difficulty={level.difficulty} levelId={level.id} />
}
