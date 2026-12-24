import { describe, expect, it } from 'vitest'
import { createBuildStore } from '../core/buildStore'
import { clampOrbit, orbitDrag, orbitPinch, orbitPosition, orbitWheel, ORBIT_DEFAULT } from '../core/orbit'
import { dragAction, isTap, tapAction } from '../core/gesture'
import { mapKey } from '../core/keys'
import { blockPixels, TEXTURE_SIZE } from '../core/texturePatterns'
import { canCreateWebGL2 } from '../core/webgl'
import { COPYCRAFT_BLOCK_TYPES, COPYCRAFT_LEVELS } from '../shared'

const easy = COPYCRAFT_LEVELS[0]

describe('buildStore', () => {
  it('places, rejects occupied/out of bounds, breaks, resets', () => {
    const s = createBuildStore(easy)
    const events: string[] = []
    s.subscribe((c) => events.push(c.kind))
    expect(s.place({ kind: 'ground', x: 0, z: 0 }, 'planks')).toEqual({ x: 0, y: 0, z: 0 })
    expect(s.place({ kind: 'ground', x: 0, z: 0 }, 'log')).toBeNull()
    expect(s.place({ kind: 'ground', x: 6, z: 0 }, 'log')).toBeNull()
    expect(s.place({ kind: 'block', cell: { x: 0, y: 0, z: 0 }, normal: { x: 0, y: 1, z: 0 } }, 'glass')).toEqual({ x: 0, y: 1, z: 0 })
    expect(s.size()).toBe(2)
    expect(s.remove({ kind: 'ground', x: 0, z: 0 })).toBeNull()
    expect(s.remove({ kind: 'block', cell: { x: 0, y: 1, z: 0 }, normal: { x: 0, y: 1, z: 0 } })).toEqual({ x: 0, y: 1, z: 0 })
    s.reset()
    expect(s.size()).toBe(0)
    expect(events).toEqual(['place', 'place', 'remove', 'reset'])
  })
  it('evaluates against the blueprint', () => {
    const s = createBuildStore(easy)
    expect(s.evaluation().accuracy).toBe(0)
    easy.blocks.forEach((b) => {
      s.place({ kind: 'block', cell: { x: b.x, y: b.y - 1, z: b.z }, normal: { x: 0, y: 1, z: 0 } }, b.type)
    })
    // y=0 blocks cannot be reached via a block below; place them on the ground
    easy.blocks.filter((b) => b.y === 0).forEach((b) => s.place({ kind: 'ground', x: b.x, z: b.z }, b.type))
    expect(s.evaluation().accuracy).toBe(1)
  })
})

describe('orbit', () => {
  it('clamps phi and radius', () => {
    const lo = orbitDrag(ORBIT_DEFAULT, 0, 10000)
    const hi = orbitDrag(ORBIT_DEFAULT, 0, -10000)
    expect(lo.phi).toBe(0.2)
    expect(hi.phi).toBe(1.4)
    expect(orbitWheel({ ...ORBIT_DEFAULT, radius: 24 }, 100).radius).toBe(24)
    expect(orbitWheel({ ...ORBIT_DEFAULT, radius: 6 }, -100).radius).toBe(6)
    expect(orbitPinch(ORBIT_DEFAULT, 100).radius).toBe(6)
    expect(orbitPinch(ORBIT_DEFAULT, 0)).toBe(ORBIT_DEFAULT)
    expect(clampOrbit({ theta: 0, phi: 5, radius: 99 })).toEqual({ theta: 0, phi: 1.4, radius: 24 })
  })
  it('keeps the camera above the ground and at the radius', () => {
    const p = orbitPosition(ORBIT_DEFAULT, { x: 0, y: 1, z: 0 })
    expect(p.y).toBeGreaterThan(1)
    expect(Math.hypot(p.x, p.y - 1, p.z)).toBeCloseTo(ORBIT_DEFAULT.radius)
  })
})

describe('gesture', () => {
  it('routes buttons and modifiers', () => {
    expect(tapAction({ button: 0, shiftKey: false, mode: 'place' })).toBe('place')
    expect(tapAction({ button: 0, shiftKey: false, mode: 'break' })).toBe('break')
    expect(tapAction({ button: 0, shiftKey: true, mode: 'place' })).toBeNull()
    expect(tapAction({ button: 0, shiftKey: false, mode: 'rotate' })).toBeNull()
    expect(dragAction({ button: 2, shiftKey: false, mode: 'place' })).toBe('orbit')
    expect(dragAction({ button: 0, shiftKey: true, mode: 'place' })).toBe('orbit')
    expect(dragAction({ button: 0, shiftKey: false, mode: 'rotate' })).toBe('orbit')
    expect(dragAction({ button: 0, shiftKey: false, mode: 'place' })).toBe('none')
  })
  it('uses a 6 px tap slop', () => {
    expect(isTap(6, 0)).toBe(true)
    expect(isTap(5, 5)).toBe(false)
  })
})

describe('keys', () => {
  it('maps keys', () => {
    expect(mapKey({ key: '3' })).toEqual({ type: 'select', index: 2 })
    expect(mapKey({ key: 'x' })).toEqual({ type: 'mode', mode: 'break' })
    expect(mapKey({ key: 'g' })).toEqual({ type: 'ghost' })
    expect(mapKey({ key: '+' })).toEqual({ type: 'zoom', direction: -1 })
    expect(mapKey({ key: '7' })).toBeNull()
  })
  it('ignores modifiers, text fields and dialogs except Escape', () => {
    expect(mapKey({ key: '1', ctrlKey: true })).toBeNull()
    expect(mapKey({ key: '1', inTextField: true })).toBeNull()
    expect(mapKey({ key: '1', dialogOpen: true })).toBeNull()
    expect(mapKey({ key: 'Escape', dialogOpen: true })).toEqual({ type: 'escape' })
  })
})

describe('texturePatterns', () => {
  it('is deterministic, 64x64, and only glass is translucent', () => {
    for (const t of COPYCRAFT_BLOCK_TYPES) {
      const a = blockPixels(t)
      expect(a.length).toBe(TEXTURE_SIZE * TEXTURE_SIZE * 4)
      expect(Array.from(blockPixels(t).slice(0, 64))).toEqual(Array.from(a.slice(0, 64)))
      expect(a[3]).toBe(t === 'glass' ? 184 : 255)
    }
  })
  it('gives each type a different look', () => {
    const sums = COPYCRAFT_BLOCK_TYPES.map((t) => blockPixels(t).reduce((s, v) => s + v, 0))
    expect(new Set(sums).size).toBe(6)
  })
})

describe('webgl check', () => {
  it('releases the probe context', () => {
    let lost = 0
    const ok = canCreateWebGL2(() => ({
      getContext: () => ({ getExtension: () => ({ loseContext: () => { lost++ } }) }),
    }))
    expect(ok).toBe(true)
    expect(lost).toBe(1)
    expect(canCreateWebGL2(() => ({ getContext: () => null }))).toBe(false)
    expect(canCreateWebGL2(() => { throw new Error('x') })).toBe(false)
  })
})
