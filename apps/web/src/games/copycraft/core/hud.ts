import type { CopyCraftEvaluation, CopyCraftGhostPolicy } from '../shared'
export interface MeterView { percent: number; ratio: string; extra: number }
export function meterView(e: CopyCraftEvaluation): MeterView {
  return {
    percent: Math.max(0, Math.min(100, Math.floor(e.accuracy * 100))),
    ratio: e.correct + ' / ' + e.total,
    extra: e.extra,
  }
}
/** Ghost guide state. Medium marks the attempt ghost-used when the guide is first turned on; the mark is permanent. */
export function createGhostLatch(policy: CopyCraftGhostPolicy) {
  let visible = policy === 'ON_BY_DEFAULT'
  let used = false
  return {
    available: policy !== 'UNAVAILABLE',
    isVisible: () => visible,
    /** True once the guide was turned on in a level where that costs score. */
    isUsed: () => used,
    toggle(): boolean {
      if (policy === 'UNAVAILABLE') return false
      visible = !visible
      if (visible && policy === 'OFF_BY_DEFAULT') used = true
      return visible
    },
  }
}
export type CopyCraftCue = 'place' | 'break' | 'success'
export interface CueNote { freq: number; start: number; duration: number; type: 'square' | 'triangle' | 'sine'; gain: number }
export const CUE_NOTES: Readonly<Record<CopyCraftCue, readonly CueNote[]>> = Object.freeze({
  place: [{ freq: 330, start: 0, duration: 0.07, type: 'square', gain: 0.08 }],
  break: [{ freq: 160, start: 0, duration: 0.09, type: 'triangle', gain: 0.1 }],
  success: [
    { freq: 523, start: 0, duration: 0.12, type: 'sine', gain: 0.1 },
    { freq: 659, start: 0.12, duration: 0.12, type: 'sine', gain: 0.1 },
    { freq: 784, start: 0.24, duration: 0.2, type: 'sine', gain: 0.1 },
  ],
})
interface AudioCtxLike {
  currentTime: number
  destination: unknown
  createOscillator(): any
  createGain(): any
}
/** Web Audio cue player. No audio context exists until the first cue with sound on (AC31.1, AC31.2). */
export function createCuePlayer(isEnabled: () => boolean, makeContext: () => AudioCtxLike | null) {
  let ctx: AudioCtxLike | null = null
  let failed = false
  return (cue: CopyCraftCue): void => {
    if (!isEnabled() || failed) return
    try {
      ctx = ctx ?? makeContext()
      if (!ctx) { failed = true; return }
      const t0 = ctx.currentTime
      for (const n of CUE_NOTES[cue]) {
        const osc = ctx.createOscillator(), g = ctx.createGain()
        osc.type = n.type
        osc.frequency.value = n.freq
        g.gain.setValueAtTime(n.gain, t0 + n.start)
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + n.start + n.duration)
        osc.connect(g); g.connect(ctx.destination)
        osc.start(t0 + n.start); osc.stop(t0 + n.start + n.duration + 0.02)
      }
    } catch {
      failed = true
    }
  }
}
