import { useState } from 'react'
import { BLOCK_BASE_COLOR } from '../core/texturePatterns'
import { isometricFaces } from '../core/isometric'
import { BLOCK_MARK, layerGrids } from '../core/layers'
import { COPYCRAFT_BLOCK_TYPES } from '../shared'
import type { CopyCraftLevel } from '../shared'
import type { CopyCraftText } from './text'
const SHADE = { top: 1, left: 0.78, right: 0.6 } as const
function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16)
  const c = (v: number) => Math.round(v * f)
  return 'rgb(' + c((n >> 16) & 255) + ',' + c((n >> 8) & 255) + ',' + c(n & 255) + ')'
}
export function ReferenceCard({ level, text }: { level: CopyCraftLevel; text: CopyCraftText }) {
  const [open, setOpen] = useState(() => !window.matchMedia?.('(max-width: 640px)').matches)
  const [tab, setTab] = useState<'picture' | 'layers'>('picture')
  const [view, setView] = useState<'front' | 'back'>('front')
  const tabBtn = (id: 'picture' | 'layers', label: string) => (
    <button type="button" className="mc-btn" aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>
  )
  return (
    <aside className="cc-ref mc-panel" aria-label={text.reference}>
      <button type="button" className="mc-btn" aria-expanded={open} onClick={() => setOpen(!open)}>{text.reference} {open ? '\u25BE' : '\u25B8'}</button>
      {open && (
        <div>
          <div className="cc-row" style={{ margin: '6px 0' }}>
            {tabBtn('picture', text.picture)}{tabBtn('layers', text.layers)}
            {tab === 'picture' && level.referenceViews.length > 1 && (
              <button type="button" className="mc-btn" onClick={() => setView(view === 'front' ? 'back' : 'front')}>
                {view === 'front' ? text.front : text.backView}
              </button>
            )}
          </div>
          {tab === 'picture' ? (
            <svg viewBox={isometricFaces(level.blocks, view).viewBox} role="img" aria-label={text.reference}>
              {isometricFaces(level.blocks, view).faces.map((f, i) => (
                <polygon key={i} points={f.points} fill={shade(BLOCK_BASE_COLOR[f.type], SHADE[f.shade])} stroke="#000" strokeWidth={0.5} />
              ))}
            </svg>
          ) : (
            <div style={{ maxHeight: 220, overflow: 'auto' }}>
              {layerGrids(level.blocks).map((g) => (
                <div key={g.y} className="cc-layer" style={{ gridTemplateColumns: 'repeat(' + g.rows[0].length + ', 14px)' }} aria-label={'y ' + g.y}>
                  {g.rows.flat().map((t, i) => (
                    <div key={i} className="cc-cell" style={t ? { background: BLOCK_BASE_COLOR[t] } : undefined}>{t ? BLOCK_MARK[t] : ''}</div>
                  ))}
                </div>
              ))}
              <ul style={{ fontSize: 11, margin: '4px 0 0', paddingLeft: 0, listStyle: 'none' }}>
                {COPYCRAFT_BLOCK_TYPES.map((t) => <li key={t}>{BLOCK_MARK[t]} {text.blocks[t] ?? t}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </aside>
  )
}
