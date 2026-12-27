import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ROUTES } from '@/config/constants'
import { startGame, completeGame } from '@/api/game'
import ScoreBreakdownModal from '@/components/game/ScoreBreakdownModal'
import { type Difficulty, difficultyToNumber } from '@/utils/miniGolfData'
import { type BallState, type EnvironmentConditions, generateEnvironment } from '@/utils/miniGolfPhysics'
import { type HillHole } from '@/utils/miniGolfHills'
import { stepRolling } from '@/utils/miniGolfRollGuard'
import { getCourse3d, maxStrokes3d } from '@/utils/miniGolf3dCourses'
import { addStroke, applyWaterPenalty, hasReachedMaxStrokes, computeAccuracy, encodeAccuracy } from '@/utils/miniGolfRound'
import { createFixedStepper } from '@/utils/miniGolfFixedStep'
import { createMiniGolfScene } from '@/games/minigolf3d/scene/buildScene'
import { ballWorldPosition } from '@/games/minigolf3d/scene/geometry'
import { createCameraRig, type CameraRig } from '@/games/minigolf3d/camera/cameraRig'
import { CameraToggle } from '@/games/minigolf3d/camera/CameraToggle'
import { createBurstEmitter, type BurstEmitter } from '@/games/minigolf3d/scene/particles'
import { chooseQuality, readDeviceHints } from '@/games/minigolf3d/scene/quality'
import { usePresentationPreferences } from '@/hooks/usePresentationPreferences'
import { useGameAudio } from '@/hooks/useGameAudio'
import { attachAimInput } from '@/games/minigolf3d/input/aimInput'
import { createAimOverlay } from '@/games/minigolf3d/input/aimOverlay'

type Phase = 'loading' | 'aiming' | 'rolling' | 'sunk' | 'water-reset' | 'next' | 'complete' | 'submitting'

const freshBall = (hole: HillHole): BallState => ({
  pos: { x: hole.ball.x, y: hole.ball.y }, vel: { x: 0, y: 0 }, inSand: false, inWater: false, sunk: false,
})
const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`
const ARROWS = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗']
const windArrow = (deg: number) => ARROWS[Math.floor((((deg % 360) + 360) % 360 + 22.5) / 45) % 8]

/**
 * 3D Mini Golf. The ball, phase and stroke counts live in refs; React state changes only on phase,
 * stroke, hole and timer-second changes (never per frame). A WebGL failure on mount throws, and the
 * route boundary then shows the 2D page (before startGame, so no game is consumed).
 */
export default function MiniGolf3DPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { t } = useTranslation()
  const raw = searchParams.get('difficulty')
  const difficulty: Difficulty = raw === 'medium' || raw === 'hard' ? raw : 'easy'
  const course = getCourse3d(difficulty)
  const maxStrokes = maxStrokes3d(difficulty)
  const totalPar = course.holes.reduce((s, h) => s + h.par, 0)

  const [phase, setPhaseState] = useState<Phase>('loading')
  const [holeIdx, setHoleIdx] = useState(0)
  const [holeStrokes, setHoleStrokes] = useState(0)
  const [totalStrokes, setTotalStrokes] = useState(0)
  const [scorecard, setScorecard] = useState<number[]>([])
  const [timer, setTimer] = useState(0)
  const [env, setEnv] = useState<EnvironmentConditions>(() => generateEnvironment(difficulty))
  const [showHoleName, setShowHoleName] = useState(true)
  const [follow, setFollow] = useState(true)
  const [failed, setFailed] = useState(false)
  const [scoreBreakdown, setScoreBreakdown] = useState<any>(null)
  const [leaderboardRank, setLeaderboardRank] = useState<number | null>(null)
  const [showScoreModal, setShowScoreModal] = useState(false)

  const preferences = usePresentationPreferences()
  const { unlock: unlockAudio, play: playAudio } = useGameAudio({ isSoundEnabled: () => preferences.soundEnabled })
  const hostRef = useRef<HTMLDivElement>(null)
  const emitterRef = useRef<BurstEmitter | null>(null)
  const phaseRef = useRef<Phase>('loading')
  const ballRef = useRef<BallState>(freshBall(course.holes[0]))
  const envRef = useRef(env)
  const holeRef = useRef(0)
  const restRef = useRef({ x: 0, y: 0 })
  const rollTicksRef = useRef(0)
  const holeStrokesRef = useRef(0)
  const totalStrokesRef = useRef(0)
  const listRef = useRef<number[]>([])
  const secondsRef = useRef(0)
  const gameIdRef = useRef('')
  const rigRef = useRef<CameraRig | null>(null)
  const followRef = useRef(true)
  const failedRef = useRef(false)
  const stepperRef = useRef(createFixedStepper())
  const timeoutsRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set())

  const setPhase = (p: Phase) => { phaseRef.current = p; setPhaseState(p) }
  const later = (ms: number, fn: () => void) => {
    const id = setTimeout(() => { timeoutsRef.current.delete(id); fn() }, ms)
    timeoutsRef.current.add(id)
  }
  const flashHoleName = () => { setShowHoleName(true); later(2000, () => setShowHoleName(false)) }
  const setStrokes = (hole: number, total: number) => {
    holeStrokesRef.current = hole; totalStrokesRef.current = total
    setHoleStrokes(hole); setTotalStrokes(total)
  }

  async function completeRound() {
    setPhase('submitting')
    const { correctAnswers, totalQuestions } = encodeAccuracy(computeAccuracy({
      totalStrokes: totalStrokesRef.current, totalPar, holes: course.holes.length, maxStrokesPerHole: maxStrokes,
    }))
    try {
      const result = await completeGame({
        gameId: gameIdRef.current, completionTime: secondsRef.current, attempts: totalStrokesRef.current,
        correctAnswers, totalQuestions,
      })
      setScoreBreakdown(result.scoreBreakdown)
      setLeaderboardRank(result.leaderboardRank)
    } catch { /* modal still opens, as in 2D */ }
    setPhase('complete'); setShowScoreModal(true)
  }

  function advanceHole() {
    const next = holeRef.current + 1
    if (next >= course.holes.length) { void completeRound(); return }
    holeRef.current = next
    const e = generateEnvironment(difficulty)
    envRef.current = e; setEnv(e)
    setStrokes(0, totalStrokesRef.current)
    setHoleIdx(next)
    flashHoleName()
    setPhase('aiming')
  }

  function endHole(afterMs: number) {
    listRef.current = [...listRef.current, holeStrokesRef.current]
    setScorecard(listRef.current)
    later(afterMs, advanceHole)
  }

  function onBallStopped(b: BallState) {
    const hole = course.holes[holeRef.current]
    if (b.sunk) {
      const w = ballWorldPosition(hole, hole.cup.x, hole.cup.y)
      emitterRef.current?.burst(w.x, w.y + 5, w.z, 0xffd600)
      playAudio('celebration')
      setPhase('sunk'); endHole(2200); return
    }
    if (b.inWater) {
      const w = ballWorldPosition(hole, b.pos.x, b.pos.y)
      emitterRef.current?.burst(w.x, w.y + 5, w.z, 0x4fc3f7)
      playAudio('fusePop')
      setPhase('water-reset')
      setStrokes(applyWaterPenalty(holeStrokesRef.current), applyWaterPenalty(totalStrokesRef.current))
      later(1500, () => {
        ballRef.current = freshBall(course.holes[holeRef.current])
        if (hasReachedMaxStrokes(holeStrokesRef.current, maxStrokes)) { setPhase('next'); endHole(0) } else setPhase('aiming')
      })
      return
    }
    if (hasReachedMaxStrokes(holeStrokesRef.current, maxStrokes)) { setPhase('next'); endHole(0) } else setPhase('aiming')
  }

  // Start the scored game after the scene exists, so a WebGL failure falls back to 2D without using a game.
  useEffect(() => {
    if (failedRef.current) return
    startGame({ themeId: 'MINI_GOLF', difficulty: difficultyToNumber(difficulty) })
      .then(result => {
        if (!result.canPlay) { navigate(ROUTES.SUBSCRIPTION, { state: { premiumRequired: true }, replace: true }); return }
        gameIdRef.current = result.id
        setPhase('aiming'); flashHoleName()
      })
      .catch(() => navigate(ROUTES.MINI_GOLF_SETUP, { replace: true }))
    const pending = timeoutsRef.current
    return () => { pending.forEach(clearTimeout); pending.clear() }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Timer counts whole seconds only while aiming or rolling
  useEffect(() => {
    if (phase !== 'aiming' && phase !== 'rolling') return
    const id = setInterval(() => { secondsRef.current += 1; setTimer(secondsRef.current) }, 1000)
    return () => clearInterval(id)
  }, [phase])

  // One scene per hole; the frame loop touches refs and three.js only
  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const hole = course.holes[holeIdx]
    let sc: ReturnType<typeof createMiniGolfScene>
    const reduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const quality = chooseQuality(readDeviceHints(reduced))
    try { sc = createMiniGolfScene(host, hole, { shadows: quality.shadows, pixelRatioCap: quality.pixelRatioCap }) } catch (e) {
      console.error('Mini Golf 3D scene failed', e)
      failedRef.current = true; setFailed(true); return
    }
    ballRef.current = freshBall(hole)
    restRef.current = { x: hole.ball.x, y: hole.ball.y }
    rollTicksRef.current = 0
    stepperRef.current.reset()
    emitterRef.current = quality.particles ? createBurstEmitter(sc.scene) : null
    const rig = createCameraRig(sc.camera, hole, { reducedMotion: reduced })
    rig.setFollow(followRef.current)
    rigRef.current = rig
    const overlay = createAimOverlay(sc.scene)
    const worldOf = () => ballWorldPosition(hole, ballRef.current.pos.x, ballRef.current.pos.y)
    const detach = attachAimInput({
      canvas: sc.renderer.domElement, camera: sc.camera, rig,
      getBall: () => ({ pos: ballRef.current.pos, worldY: worldOf().y }),
      canAim: () => phaseRef.current === 'aiming',
      onAim: aim => overlay.update(aim, worldOf()),
      onShoot: vel => {
        if (phaseRef.current !== 'aiming') return
        overlay.update(null, worldOf())
        unlockAudio(); playAudio('place')
        rig.resetInspect()
        restRef.current = { x: ballRef.current.pos.x, y: ballRef.current.pos.y }
        rollTicksRef.current = 0
        ballRef.current = { ...ballRef.current, vel }
        setStrokes(addStroke(holeStrokesRef.current), addStroke(totalStrokesRef.current))
        setPhase('rolling')
      },
    })
    const fit = () => {
      const w = host.clientWidth || 1, h = host.clientHeight || 1
      sc.resize(w, h); rig.setAspect(w / h)
    }
    fit()
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null
    ro?.observe(host)

    let running = true
    let raf = 0
    let last = performance.now()
    const frame = () => {
      if (!running) return
      const now = performance.now()
      const dt = now - last
      last = now
      const rolling = phaseRef.current === 'rolling'
      let finished = false
      stepperRef.current.advance(dt, simTime => {
        if (!rolling || finished) return false
        // Watchdog: after 15 s of simulated rolling the ball is forced to rest (see miniGolfRollGuard)
        const r = stepRolling(ballRef.current, hole, simTime, envRef.current, rollTicksRef.current++, restRef.current)
        ballRef.current = r.ball
        finished = r.finished
        return !finished
      })
      const b = ballRef.current
      sc.setBall(b.pos.x, b.pos.y)
      sc.ball.visible = !b.sunk
      sc.update(stepperRef.current.time)
      emitterRef.current?.update(dt)
      const w = worldOf()
      rig.update(dt, w, b.vel, rolling && !finished)
      sc.render()
      if (finished) onBallStopped(b)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      running = false
      cancelAnimationFrame(raf)
      ro?.disconnect()
      detach()
      overlay.dispose()
      emitterRef.current?.dispose()
      emitterRef.current = null
      sc.dispose()
      rigRef.current = null
    }
  }, [holeIdx]) // eslint-disable-line react-hooks/exhaustive-deps

  if (failed) throw new Error('Mini Golf 3D needs WebGL 2')

  const hole = course.holes[holeIdx]
  const toggleFollow = (on: boolean) => { followRef.current = on; rigRef.current?.setFollow(on); setFollow(on) }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-900 via-green-950 to-slate-900 flex flex-col">
      {phase === 'loading' && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-green-950">
          <div className="text-center">
            <div className="text-7xl mb-4 animate-bounce">⛳</div>
            <div className="text-green-200 text-xl font-bold animate-pulse">{t('miniGolf.loading')}</div>
          </div>
        </div>
      )}
      {phase === 'sunk' && (
        <div className="absolute inset-0 flex items-center justify-center z-40 pointer-events-none">
          <div className="text-center animate-bounce">
            <div className="text-7xl mb-2">🎉</div>
            <div className="text-green-300 text-lg font-bold">
              {t(holeStrokes === 1 ? 'miniGolf.game.strokeOne' : 'miniGolf.game.strokeMany', { count: holeStrokes, par: hole.par })}
            </div>
          </div>
        </div>
      )}
      {phase === 'water-reset' && (
        <div className="absolute inset-0 flex items-center justify-center z-40 pointer-events-none">
          <div className="text-center"><div className="text-6xl mb-2">💦</div>
          <div className="text-blue-200 text-xl font-bold">{t('miniGolf.game.waterHazard')}</div></div>
        </div>
      )}

      <div className="px-4 pt-3 pb-2 flex items-center justify-between">
        <span className="font-mono font-bold text-sm text-green-100">⏱ {formatTime(timer)}</span>
        <span className="text-green-300 font-bold text-lg">
          {t('miniGolf.game.hole', { current: holeIdx + 1, total: course.holes.length })}
        </span>
        <span className="text-sm text-green-100">
          {t('miniGolf.game.total')} <span className="font-bold text-white">{totalStrokes}</span>
          <span className="text-green-400/70 text-xs ml-1">({t('miniGolf.game.par', { par: totalPar })})</span>
        </span>
      </div>

      {showHoleName && phase !== 'loading' && (
        <div className="absolute top-16 left-0 right-0 text-center z-30 pointer-events-none">
          <div className="inline-block bg-green-900/90 rounded-xl px-6 py-3 border border-green-500/40">
            <div className="text-green-300 text-xl font-bold">{hole.name}</div>
            <div className="text-green-100/80 text-sm">{t('miniGolf.game.par', { par: hole.par })}</div>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col items-center justify-center gap-3 px-3 py-2 min-h-0">
        <div className="relative w-full max-w-[min(95vw,900px)]">
          <div ref={hostRef} className="w-full aspect-[4/3] max-h-[68vh] rounded-2xl border-4 border-green-800 shadow-2xl overflow-hidden touch-none" />
          <div className="absolute top-3 left-3 bg-green-900/80 rounded-lg px-3 py-1 border border-green-600/40">
            <span className="text-green-100 text-sm font-bold">{holeStrokes}/{maxStrokes}</span>
          </div>
          <button type="button" aria-pressed={preferences.soundEnabled}
            onClick={() => { unlockAudio(); preferences.setSoundEnabled(!preferences.soundEnabled) }}
            className="absolute bottom-3 right-3 rounded-lg px-3 py-1 text-sm font-bold border border-green-600/40 bg-green-900/80 text-green-100 aria-pressed:bg-green-600">
            {t(preferences.soundEnabled ? 'circuitBuilder.audio.soundOn' : 'circuitBuilder.audio.soundOff')}
          </button>
          <CameraToggle follow={follow} onToggle={toggleFollow} label={t('miniGolf.game.chaseCam')} />
        </div>
        <div className="text-green-100 text-xs flex gap-4 bg-green-900/60 rounded-xl px-4 py-2 border border-green-700/40">
          <span>💨 {env.windSpeed} km/h {windArrow(env.windDirection)}</span>
          <span>🌡️ {env.temperature}°C</span>
          <span>⛰️ {env.altitude}m</span>
        </div>
        {phase === 'aiming' && <p className="text-green-400/80 text-xs text-center">{t('miniGolf.game.hint3d')}</p>}
        {scorecard.length > 0 && (
          <div className="flex gap-1.5 justify-center flex-wrap">
            {scorecard.map((s, i) => {
              const diff = s - course.holes[i].par
              return (
                <div key={i} className="bg-green-900/60 rounded-lg px-2.5 py-1 text-center min-w-[36px] border border-green-800/40">
                  <div className="text-[9px] text-green-400/60">{t('miniGolf.game.holeShort', { n: i + 1 })}</div>
                  <div className={`text-xs font-bold ${diff < 0 ? 'text-green-400' : diff === 0 ? 'text-white' : 'text-red-400'}`}>{s}</div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <ScoreBreakdownModal
        isOpen={showScoreModal}
        onClose={() => navigate(ROUTES.HUB)}
        scoreBreakdown={scoreBreakdown}
        leaderboardRank={leaderboardRank}
        onPlayAgain={() => navigate(ROUTES.MINI_GOLF_SETUP)}
        gameType="MINI_GOLF"
      />
    </div>
  )
}
