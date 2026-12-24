import { useCallback, useEffect, useRef, useState } from 'react'
import { createBuildStore } from '../core/buildStore'
import type { BuildStore } from '../core/buildStore'
import { elapsedSeconds } from '../core/clock'
import type { PointerMode } from '../core/gesture'
import { createCuePlayer, createGhostLatch, meterView } from '../core/hud'
import type { CopyCraftCue } from '../core/hud'
import { mapKey } from '../core/keys'
import { buildSubmission } from '../core/submission'
import type { CopyCraftSubmission } from '../core/submission'
import { createCopyCraftScene } from '../three/scene'
import type { CopyCraftScene } from '../three/scene'
import { COPYCRAFT_BLOCK_TYPES, copycraftStars, copycraftTier } from '../shared'
import type { CopyCraftBlockType, CopyCraftLevel } from '../shared'
import { BottomBar, CheckSummary, Modal, Stars, SubmitButton, TopBar, checkAnnouncement } from './Hud'
import { ReferenceCard } from './ReferenceCard'
import { DEFAULT_TEXT } from './text'
import type { CopyCraftText } from './text'
import './copycraft.css'
export interface CopyCraftGameProps {
  level: CopyCraftLevel
  text?: Partial<CopyCraftText>
  soundEnabled?: boolean
  onSoundChange?: (on: boolean) => void
  reducedMotion?: boolean
  /** Host sound hook; when absent a Web Audio player is used. */
  playCue?: (cue: CopyCraftCue) => void
  onReady?: () => void
  /** The build only. The server computes the score. */
  onSubmit?: (s: CopyCraftSubmission) => void
  onExit?: () => void
  onFatalError?: (e: unknown) => void
  now?: () => number
}
type Dialog = null | 'check' | 'reset' | 'leave'
export function CopyCraftGame(props: CopyCraftGameProps) {
  const { level, reducedMotion = false, now = Date.now } = props
  const text: CopyCraftText = { ...DEFAULT_TEXT, ...props.text, blocks: { ...DEFAULT_TEXT.blocks, ...props.text?.blocks } }
  const hostRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<CopyCraftScene | null>(null)
  const storeRef = useRef<BuildStore | null>(null)
  const latch = useRef(createGhostLatch(level.ghost))
  const startRef = useRef(0)
  const soundRef = useRef(props.soundEnabled ?? true)
  const propsRef = useRef(props)
  propsRef.current = props
  soundRef.current = props.soundEnabled ?? true
  const [mode, setModeState] = useState<PointerMode>('place')
  const [selected, setSelectedState] = useState<CopyCraftBlockType>(COPYCRAFT_BLOCK_TYPES[0])
  const [, bump] = useState(0)
  const [meter, setMeter] = useState(() => meterView({ correct: 0, total: level.blocks.length, extra: 0, wrongType: 0, missing: level.blocks.length, accuracy: 0 }))
  const [seconds, setSeconds] = useState(0)
  const [dialog, setDialog] = useState<Dialog>(null)
  const dialogRef = useRef<Dialog>(null)
  dialogRef.current = dialog
  const [toast, setToast] = useState('')
  const [live, setLive] = useState('')
  const cueRef = useRef<(c: CopyCraftCue) => void>(() => {})
  cueRef.current = (c) => {
    if (!soundRef.current) return
    if (propsRef.current.playCue) propsRef.current.playCue(c)
    else defaultPlayer(c)
  }
  const defaultPlayer = useRef(
    createCuePlayer(
      () => soundRef.current,
      () => {
        const C = (window as any).AudioContext || (window as any).webkitAudioContext
        return C ? new C() : null
      }
    )
  ).current
  const showToast = useCallback((m: string) => {
    setToast(m); setLive(m)
    window.setTimeout(() => setToast(''), 2000)
  }, [])
  useEffect(() => {
    if (!hostRef.current) return
    let scene: CopyCraftScene | null = null
    let timer = 0
    let unsub = () => {}
    try {
      const store = createBuildStore(level)
      storeRef.current = store
      latch.current = createGhostLatch(level.ghost)
      scene = createCopyCraftScene(hostRef.current, {
        level, store, reducedMotion, ghostVisible: latch.current.isVisible(),
      })
      sceneRef.current = scene
      unsub = store.subscribe((c) => {
        setMeter(meterView(store.evaluation()))
        if (c.kind === 'place') cueRef.current('place')
        else if (c.kind === 'remove') cueRef.current('break')
      })
      startRef.current = now()
      timer = window.setInterval(() => setSeconds(elapsedSeconds(startRef.current, now())), 1000)
      propsRef.current.onReady?.()
    } catch (e) {
      propsRef.current.onFatalError?.(e)
    }
    return () => {
      window.clearInterval(timer); unsub()
      scene?.dispose(); sceneRef.current = null; storeRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, reducedMotion])
  const setMode = (m: PointerMode) => { sceneRef.current?.setMode(m); setModeState(m) }
  const setSelected = (t: CopyCraftBlockType) => { sceneRef.current?.setSelected(t); setSelectedState(t) }
  const toggleGhost = () => {
    if (!latch.current.available) return
    const v = latch.current.toggle()
    sceneRef.current?.setGhostVisible(v); bump((n) => n + 1)
  }
  const openCheck = () => {
    const e = storeRef.current?.evaluation()
    if (e && copycraftTier(e) === 'MASTER_BUILDER') cueRef.current('success')
    if (e) {
      const t = copycraftTier(e)
      const m = meterView(e)
      setLive(checkAnnouncement(t === 'MASTER_BUILDER' ? text.tierMaster : t === 'ALMOST_THERE' ? text.tierAlmost : text.tierKeep, m.percent, m.ratio))
    }
    setDialog('check')
  }
  const leave = () => ((storeRef.current?.size() ?? 0) > 0 ? setDialog('leave') : props.onExit?.())
  const doReset = () => {
    storeRef.current?.reset()
    if (level.ghost === 'ON_BY_DEFAULT' && !latch.current.isVisible()) toggleGhost()
    setDialog(null); showToast(text.toastReset)
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      const a = mapKey({
        key: e.key, ctrlKey: e.ctrlKey, metaKey: e.metaKey, altKey: e.altKey,
        inTextField: !!el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName), dialogOpen: dialogRef.current !== null,
      })
      if (!a) return
      const s = sceneRef.current
      if (a.type === 'escape') setDialog(null)
      else if (a.type === 'select') { const t = COPYCRAFT_BLOCK_TYPES[a.index]; if (t) setSelected(t) }
      else if (a.type === 'mode') setMode(a.mode)
      else if (a.type === 'ghost') toggleGhost()
      else if (a.type === 'orbit') s?.orbitKey(a.key)
      else if (a.type === 'zoom') s?.zoom(a.direction)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const ev = storeRef.current?.evaluation()
  const tier = ev ? copycraftTier(ev) : 'KEEP_BUILDING'
  const stars = ev ? copycraftStars(ev, seconds, level.targetTimeSeconds) : 0
  const tierText = tier === 'MASTER_BUILDER' ? text.tierMaster : tier === 'ALMOST_THERE' ? text.tierAlmost : text.tierKeep
  return (
    <div className={'cc-root' + (reducedMotion ? ' cc-reduced' : '')}>
      <div ref={hostRef} className="cc-canvas" data-testid="copycraft-canvas-host" />
      <TopBar
        text={text} levelName={text.blocks[level.id] ?? level.id} meter={meter} seconds={seconds}
        ghostAvailable={latch.current.available} ghostOn={latch.current.isVisible()} ghostUsed={latch.current.isUsed()}
        soundOn={soundRef.current} onGhost={toggleGhost} onSound={() => props.onSoundChange?.(!soundRef.current)}
        onCheck={openCheck} onReset={() => setDialog('reset')} onBack={leave}
      />
      <ReferenceCard level={level} text={text} />
      <BottomBar text={text} mode={mode} selected={selected} onMode={setMode} onSelect={setSelected} onZoom={(d) => sceneRef.current?.zoom(d)} />
      {toast && <div className="cc-toasts"><div className="mc-panel">{toast}</div></div>}
      <div className="cc-sr" role="status" aria-live="polite">{live}</div>
      {dialog === 'check' && ev && (
        <Modal label={text.check}>
          <h2 className="cc-title" style={{ fontSize: 14 }}>{tierText}</h2>
          <CheckSummary percent={meter.percent} ratio={meter.ratio} extra={ev.extra} text={text} />
          <Stars n={stars} label={text.stars} />
          <div className="cc-row">
            <SubmitButton label={text.submit} disabled={(storeRef.current?.size() ?? 0) === 0} onClick={() => { setDialog(null); propsRef.current.onSubmit?.(buildSubmission(storeRef.current!.entries(), latch.current.isUsed(), elapsedSeconds(startRef.current, now()))) }} />
            <button type="button" className="mc-btn" onClick={() => setDialog(null)}>{text.keepBuilding}</button>
          </div>
        </Modal>
      )}
      {(dialog === 'reset' || dialog === 'leave') && (
        <Modal label={dialog === 'reset' ? text.reset : text.back}>
          <p>{dialog === 'reset' ? text.resetConfirm : text.leaveConfirm}</p>
          <div className="cc-row">
            <button type="button" className="mc-btn mc-btn-green" onClick={dialog === 'reset' ? doReset : () => { setDialog(null); props.onExit?.() }}>{text.confirm}</button>
            <button type="button" className="mc-btn" onClick={() => setDialog(null)}>{text.cancel}</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
