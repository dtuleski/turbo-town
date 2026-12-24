import { describe, expect, it, vi } from 'vitest'
import { COPYCRAFT_LEVELS } from '../shared'
import { isometricFaces } from '../core/isometric'
import { layerGrids } from '../core/layers'
import { elapsedSeconds, formatClock } from '../core/clock'
import { buildSubmission } from '../core/submission'
import { createCuePlayer, createGhostLatch, meterView } from '../core/hud'
const [easy, medium, hard] = COPYCRAFT_LEVELS
describe('isometric reference', () => {
  it('draws three faces per block, far to near', () => {
    const d = isometricFaces(easy.blocks)
    expect(d.faces).toHaveLength(easy.blocks.length * 3)
    expect(d.viewBox.split(' ')).toHaveLength(4)
  })
  it('front and back views differ and an empty blueprint is safe', () => {
    const two = [{ x: 0, y: 0, z: 0, type: 'log' as const }, { x: 1, y: 0, z: 0, type: 'door' as const }]
    expect(isometricFaces(two, 'back').faces[0].type).not.toBe(isometricFaces(two, 'front').faces[0].type)
    expect(isometricFaces([]).faces).toEqual([])
  })
})
describe('layer grids', () => {
  it('holds every blueprint block exactly once', () => {
    for (const lvl of COPYCRAFT_LEVELS) {
      const n = layerGrids(lvl.blocks).reduce((s, g) => s + g.rows.flat().filter(Boolean).length, 0)
      expect(n).toBe(lvl.blocks.length)
    }
    expect(layerGrids([])).toEqual([])
  })
})
describe('clock and submission', () => {
  it('formats mm:ss and clamps', () => {
    expect(formatClock(0)).toBe('00:00')
    expect(formatClock(65.9)).toBe('01:05')
    expect(formatClock(-3)).toBe('00:00')
    expect(formatClock(6000)).toBe('100:00')
    expect(elapsedSeconds(1000, 4500)).toBe(3)
    expect(elapsedSeconds(5000, 1000)).toBe(0)
  })
  it('sorts blocks by key and carries no score', () => {
    const s = buildSubmission(
      [{ cell: { x: 1, y: 0, z: 0 }, type: 'log' }, { cell: { x: -1, y: 0, z: 0 }, type: 'planks' }],
      true, 12.7
    )
    expect(s.blocks.map((b) => b.x)).toEqual([-1, 1])
    expect(s).toEqual({ blocks: s.blocks, ghostUsed: true, seconds: 12 })
    expect(Object.keys(s)).not.toContain('score')
  })
})
describe('meter and ghost latch', () => {
  it('shows percent, ratio and extra', () => {
    expect(meterView({ correct: 3, total: 4, extra: 1, wrongType: 0, missing: 1, accuracy: 0.6 })).toEqual({ percent: 60, ratio: '3 / 4', extra: 1 })
  })
  it('Easy starts on and is never ghost-used; Hard has none', () => {
    const e = createGhostLatch(easy.ghost)
    expect(e.isVisible()).toBe(true)
    e.toggle(); e.toggle()
    expect(e.isUsed()).toBe(false)
    const h = createGhostLatch(hard.ghost)
    expect(h.available).toBe(false)
    expect(h.toggle()).toBe(false)
  })
  it('Medium starts off and latches ghost-used', () => {
    const m = createGhostLatch(medium.ghost)
    expect(m.isVisible()).toBe(false)
    expect(m.isUsed()).toBe(false)
    m.toggle(); m.toggle()
    expect(m.isVisible()).toBe(false)
    expect(m.isUsed()).toBe(true)
  })
})
describe('cue player', () => {
  const ctx = () => ({
    currentTime: 0, destination: {},
    createOscillator: () => ({ frequency: {}, connect() {}, start() {}, stop() {} }),
    createGain: () => ({ gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }),
  })
  it('creates no context while sound is off', () => {
    const make = vi.fn(ctx)
    createCuePlayer(() => false, make)('place')
    expect(make).not.toHaveBeenCalled()
  })
  it('creates the context lazily once, and survives a failing one', () => {
    const make = vi.fn(ctx)
    const play = createCuePlayer(() => true, make)
    play('place'); play('success')
    expect(make).toHaveBeenCalledTimes(1)
    const bad = vi.fn(() => { throw new Error('x') })
    const p2 = createCuePlayer(() => true, bad)
    expect(() => { p2('break'); p2('break') }).not.toThrow()
    expect(bad).toHaveBeenCalledTimes(1)
  })
})
