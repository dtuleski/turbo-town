import { describe, it, expect } from 'vitest'
import { COURSES, DIFFICULTY_CONFIGS, PHYSICS, type Difficulty } from '../miniGolfData'
import { type BallState, type EnvironmentConditions, distance } from '../miniGolfPhysics'
import { type HillHole, hillTick, isCupFlat, terrainHeight } from '../miniGolfHills'
import { COURSES_3D, getCourse3d, maxStrokes3d } from '../miniGolf3dCourses'

const calm: EnvironmentConditions = { windSpeed: 0, windDirection: 0, temperature: 20, altitude: 0 }
const DIFFS: Difficulty[] = ['easy', 'medium', 'hard']
const MAX_TIME = { easy: 40, medium: 50, hard: 60 }
const TICK_LIMIT = 1500

// Fixed-step shot: returns the resting (or sunk, or drowned) ball.
function shoot(hole: HillHole, from: BallState, angleDeg: number, power: number): BallState {
  const a = (angleDeg * Math.PI) / 180
  let b: BallState = { ...from, vel: { x: Math.cos(a) * power, y: Math.sin(a) * power } }
  for (let i = 0; i < TICK_LIMIT; i++) {
    b = hillTick(b, hole, i * PHYSICS.TICK_RATE, calm)
    if (b.sunk || b.inWater || (b.vel.x === 0 && b.vel.y === 0)) break
  }
  return b
}

// Beam search over shots: at most `par` strokes. Windmills restart at time 0 for each shot.
function canSinkInPar(hole: HillHole): boolean {
  const start: BallState = { pos: hole.ball, vel: { x: 0, y: 0 }, inSand: false, inWater: false, sunk: false }
  const powers = [3, 5, 7, 9, 11, 14]
  let frontier: BallState[] = [start]
  for (let stroke = 1; stroke <= hole.par; stroke++) {
    const next: BallState[] = []
    const seen = new Set<string>()
    for (const s of frontier) {
      const toCup = (Math.atan2(hole.cup.y - s.pos.y, hole.cup.x - s.pos.x) * 180) / Math.PI
      const angles: number[] = []
      for (let a = 0; a < 360; a += stroke === hole.par ? 2 : 6) angles.push(a)
      for (let d = -6; d <= 6; d++) angles.push(toCup + d)
      for (const a of angles) {
        for (const p of powers) {
          const r = shoot(hole, s, a, p)
          if (r.sunk) return true
          if (r.inWater) continue
          const key = `${Math.round(r.pos.x / 12)},${Math.round(r.pos.y / 12)}`
          if (seen.has(key)) continue
          seen.add(key)
          next.push({ ...r, vel: { x: 0, y: 0 } })
        }
      }
    }
    next.sort((a, b) => distance(a.pos, hole.cup) - distance(b.pos, hole.cup))
    frontier = next.slice(0, 40)
  }
  return false
}

describe('miniGolf 3D courses: tables', () => {
  it('has one new 3D-only course per difficulty with fresh ids', () => {
    const ids2d = new Set(COURSES.map(c => c.id))
    expect(COURSES_3D.map(c => c.difficulty)).toEqual(DIFFS)
    for (const c of COURSES_3D) expect(ids2d.has(c.id)).toBe(false)
    expect(COURSES_3D.map(c => c.id)).toEqual(['meadow-hills', 'seaside-valleys', 'castle-heights'])
  })
  it('matches hole counts and total par of the 2D difficulties (3/4/3, 7/13/13)', () => {
    const counts = DIFFS.map(d => getCourse3d(d).holes.length)
    const pars = DIFFS.map(d => getCourse3d(d).holes.reduce((s, h) => s + h.par, 0))
    expect(counts).toEqual([3, 4, 3])
    expect(pars).toEqual([7, 13, 13])
    for (const d of DIFFS) {
      const c2 = COURSES.find(c => c.id === DIFFICULTY_CONFIGS[d].courses[0])!
      expect(getCourse3d(d).holes.length).toBe(c2.holes.length)
      expect(getCourse3d(d).holes.reduce((s, h) => s + h.par, 0)).toBe(c2.holes.reduce((s, h) => s + h.par, 0))
    }
  })
  it('keeps max strokes 8/7/6 and time limits 40/50/60 s unchanged', () => {
    expect(DIFFS.map(maxStrokes3d)).toEqual([8, 7, 6])
    expect(DIFFS.map(d => MAX_TIME[d])).toEqual([40, 50, 60])
  })
  it('has 10 holes with unique ids and par 2..5', () => {
    const holes = COURSES_3D.flatMap(c => c.holes)
    expect(holes).toHaveLength(10)
    expect(new Set(holes.map(h => h.id)).size).toBe(10)
    for (const h of holes) expect(h.par).toBeLessThanOrEqual(maxStrokes3d('hard'))
  })
  it('puts hills in every 3D hole and in no 2D hole', () => {
    for (const h of COURSES_3D.flatMap(c => c.holes)) expect(h.hills && h.hills.length).toBeGreaterThan(0)
    for (const h of COURSES.flatMap(c => c.holes)) expect((h as HillHole).hills).toBeUndefined()
  })
})

describe('miniGolf 3D courses: layout', () => {
  const holes = COURSES_3D.flatMap(c => c.holes)
  it.each(holes.map(h => [h.id, h] as const))('%s: ball and cup in bounds, cup on flat ground', (_id, h) => {
    const m = PHYSICS.BALL_RADIUS
    for (const p of [h.ball, h.cup]) {
      expect(p.x).toBeGreaterThan(m)
      expect(p.y).toBeGreaterThan(m)
      expect(p.x).toBeLessThan(h.width - m)
      expect(p.y).toBeLessThan(h.height - m)
    }
    expect(isCupFlat(h)).toBe(true)
    expect(terrainHeight(h, h.ball.x, h.ball.y)).toBeCloseTo(0, 6)
    for (const hill of h.hills!) {
      expect(hill.x).toBeGreaterThanOrEqual(0)
      expect(hill.x).toBeLessThanOrEqual(h.width)
      expect(hill.y).toBeGreaterThanOrEqual(0)
      expect(hill.y).toBeLessThanOrEqual(h.height)
    }
  })
})

describe('miniGolf 3D courses: solvable', () => {
  const holes = COURSES_3D.flatMap(c => c.holes)
  it.each(holes.map(h => [h.id, h] as const))('%s: a shot sequence sinks the ball within par', (_id, h) => {
    expect(canSinkInPar(h)).toBe(true)
  }, 120000)
})