import { BLOCK_BASE_COLOR } from '../core/texturePatterns'
import { BLOCK_MARK } from '../core/layers'
import { formatClock } from '../core/clock'
import type { PointerMode } from '../core/gesture'
import type { MeterView } from '../core/hud'
import { COPYCRAFT_BLOCK_TYPES } from '../shared'
import type { CopyCraftBlockType, CopyCraftStars } from '../shared'
import type { CopyCraftText } from './text'
export function TopBar(p: {
  text: CopyCraftText; levelName: string; meter: MeterView; seconds: number
  ghostAvailable: boolean; ghostOn: boolean; ghostUsed: boolean; soundOn: boolean
  onGhost(): void; onSound(): void; onCheck(): void; onReset(): void; onBack(): void
}) {
  const { text: t } = p
  return (
    <header className="cc-top">
      <div className="mc-panel"><span className="cc-title">{t.title}</span> <small>{p.levelName}</small></div>
      <div className="mc-panel cc-meter" role="group" aria-label={t.accuracy}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
          <span>{p.meter.percent}%</span><span>{p.meter.ratio}{p.meter.extra > 0 ? ' \u00B7 ' + t.extra + ': ' + p.meter.extra : ''}</span>
        </div>
        <div className="cc-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={p.meter.percent} aria-label={t.accuracy}>
          <div style={{ width: p.meter.percent + '%' }} />
        </div>
      </div>
      <div className="mc-panel" aria-label={t.timer}>{'\u23F1'} {formatClock(p.seconds)}</div>
      {p.ghostAvailable && (
        <button type="button" className="mc-btn" aria-pressed={p.ghostOn} onClick={p.onGhost}>
          {'\u25A6'} {t.ghost}{p.ghostUsed ? ' \u00B7 ' + t.ghostUsed : ''}
        </button>
      )}
      <button type="button" className="mc-btn" aria-pressed={p.soundOn} aria-label={t.sound} onClick={p.onSound}>{'\u266A '}{p.soundOn ? t.soundOn : t.soundOff}</button>
      <button type="button" className="mc-btn mc-btn-green" onClick={p.onCheck}>{t.check}</button>
      <button type="button" className="mc-btn" onClick={p.onReset}>{t.reset}</button>
      <button type="button" className="mc-btn" onClick={p.onBack}>{t.back}</button>
    </header>
  )
}
export function BottomBar(p: {
  text: CopyCraftText; mode: PointerMode; selected: CopyCraftBlockType
  onMode(m: PointerMode): void; onSelect(t: CopyCraftBlockType): void; onZoom(d: 1 | -1): void
}) {
  const { text: t } = p
  const modes: [PointerMode, string][] = [['place', t.build], ['break', t.breakMode], ['rotate', t.rotate]]
  return (
    <footer className="cc-bottom">
      <div className="cc-row mc-panel">
        {modes.map(([m, label]) => (
          <button key={m} type="button" className="mc-btn" aria-pressed={p.mode === m} onClick={() => p.onMode(m)}>{label}</button>
        ))}
        <button type="button" className="mc-btn" aria-label={t.zoomIn} onClick={() => p.onZoom(-1)}>+</button>
        <button type="button" className="mc-btn" aria-label={t.zoomOut} onClick={() => p.onZoom(1)}>-</button>
      </div>
      <div className="cc-row mc-panel" role="toolbar">
        {COPYCRAFT_BLOCK_TYPES.map((b, i) => (
          <button key={b} type="button" className="mc-btn cc-slot" aria-pressed={p.selected === b} aria-label={t.blocks[b] ?? b} onClick={() => p.onSelect(b)}>
            <span className="cc-key">{i + 1}</span>
            <span className="cc-swatch" style={{ background: BLOCK_BASE_COLOR[b] }}>{BLOCK_MARK[b]}</span>
          </button>
        ))}
      </div>
    </footer>
  )
}
export function Modal(p: { children: React.ReactNode; label: string }) {
  return (
    <div className="cc-modal-back">
      <div className="cc-modal mc-panel" role="dialog" aria-modal="true" aria-label={p.label}>{p.children}</div>
    </div>
  )
}
export function CheckSummary({ percent, ratio, extra, text }: { percent: number; ratio: string; extra: number; text: CopyCraftText }) {
  return <p>{percent}% {'\u00B7'} {ratio}{extra > 0 ? ' \u00B7 ' + text.extra + ': ' + extra : ''}</p>
}
export function checkAnnouncement(tierText: string, percent: number, ratio: string): string {
  return tierText + ' ' + percent + '% ' + ratio
}
export function SubmitButton({ disabled, onClick, label }: { disabled: boolean; onClick: () => void; label: string }) {
  return <button type="button" className="mc-btn mc-btn-green" disabled={disabled} onClick={onClick}>{label}</button>
}
export function Stars({ n, label }: { n: CopyCraftStars; label: string }) {
  return <p aria-label={label + ': ' + n + '/3'} style={{ fontSize: 24, margin: '4px 0' }}>{[1, 2, 3].map((i) => (i <= n ? '\u2605' : '\u2606'))}</p>
}
