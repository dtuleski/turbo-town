import { describe, it, expect } from 'vitest'
import {
  createFixedStepper, sandSpeckles, FIXED_STEP_MS, MAX_FRAME_MS,
} from '../miniGolfFixedStep'
import { physicsTick, getWindmillBladeWalls, type BallState, type EnvironmentConditions } from '../miniGolfPhysics'
import type { Hole } from '../miniGolfData'

describe('fixed stepper accumulator', () => {
  it('runs one step per 1/60 s frame', () => {
    const s = createFixedStepper()
    expect(s.advance(FIXED_STEP_MS, () => {})).toBe(1)
  })

  it('carries leftover time to the next frame', () => {
    const s = createFixedStepper()
    expect(s.advance(FIXED_STEP_MS * 0.6, () => {})).toBe(0)
    expect(s.advance(FIXED_STEP_MS * 0.6, () => {})).toBe(1)
    expect(s.accumulator).toBeLessThan(FIXED_STEP_MS)
  })

  it('runs several steps for a long frame and ignores bad deltas', () => {
    const s = createFixedStepper()
    expect(s.advance(FIXED_STEP_MS * 3, () => {})).toBe(3)
    expect(s.advance(0, () => {})).toBe(0)
    expect(s.advance(-5, () => {})).toBe(0)
    expect(s.advance(NaN, () => {})).toBe(0)
  })

  it('clamps huge frame gaps', () => {
    const s = createFixedStepper()
    const n = s.advance(60_000, () => {})
    expect(n).toBeLessThanOrEqual(Math.ceil(MAX_FRAME_MS / FIXED_STEP_MS))
  })

  it('stops early when the step returns false', () => {
    const s = createFixedStepper()
    let calls = 0
    const n = s.advance(FIXED_STEP_MS * 5, () => { calls++; return calls < 2 })
    expect(n).toBe(2)
  })
  it('does not build a backlog when the step always returns false (30 fps)', () => {
    const s = createFixedStepper()
    let calls = 0
    for (let i = 0; i < 300; i++) s.advance(1000 / 30, () => { calls++; return false })
    expect(s.accumulator).toBeLessThan(FIXED_STEP_MS)
    expect(calls).toBeLessThanOrEqual(300)
    expect(s.time).toBeGreaterThan(9000)
    let steps = 0
    s.advance(1000 / 30, () => { steps++ })
    expect(steps).toBeLessThanOrEqual(3)
  })
})

describe('simulation clock', () => {
  it('advances only by whole steps and is passed to the step', () => {
    const s = createFixedStepper()
    const seen: number[] = []
    s.advance(FIXED_STEP_MS * 2.5, t => { seen.push(t) })
    expect(seen).toHaveLength(2)
    expect(seen[0]).toBeCloseTo(FIXED_STEP_MS)
    expect(s.time).toBeCloseTo(FIXED_STEP_MS * 2)
  })

  it('reset zeroes clock and accumulator', () => {
    const s = createFixedStepper()
    s.advance(FIXED_STEP_MS * 1.5, () => {})
    s.reset()
    expect(s.time).toBe(0)
    expect(s.accumulator).toBe(0)
  })
})

describe('60 Hz vs 120 Hz equivalence', () => {
  const env: EnvironmentConditions = { windSpeed: 4, windDirection: 30, temperature: 20, altitude: 100 }
  const hole = {
    id: 1, name: 't', par: 3, width: 600, height: 600,
    ball: { x: 100, y: 300 }, cup: { x: 500, y: 300 },
    walls: [
      { start: { x: 20, y: 20 }, end: { x: 580, y: 20 } },
      { start: { x: 580, y: 20 }, end: { x: 580, y: 580 } },
      { start: { x: 580, y: 580 }, end: { x: 20, y: 580 } },
      { start: { x: 20, y: 580 }, end: { x: 20, y: 20 } },
    ],
    obstacles: [{ type: 'windmill', x: 300, y: 300, radius: 60, speed: 2 }],
  } as unknown as Hole

  function run(hz: number, seconds: number) {
    const s = createFixedStepper()
    let ball: BallState = { pos: { x: 100, y: 300 }, vel: { x: 6, y: 1 }, inSand: false, inWater: false, sunk: false }
    const frames = Math.round(hz * seconds)
    for (let f = 0; f < frames; f++) {
      s.advance(1000 / hz, t => { ball = physicsTick(ball, hole, t, env) })
    }
    return { ball, clock: s.time }
  }

  it('gives the same ball position and clock at both rates', () => {
    const a = run(60, 3)
    const b = run(120, 3)
    expect(b.clock).toBeCloseTo(a.clock, 3)
    expect(Math.abs(b.ball.pos.x - a.ball.pos.x)).toBeLessThan(1e-6)
    expect(Math.abs(b.ball.pos.y - a.ball.pos.y)).toBeLessThan(1e-6)
  })

  it('moves windmill blades by the same angle at both rates', () => {
    const obs = (hole as any).obstacles[0]
    const a = getWindmillBladeWalls(obs, run(60, 2).clock)
    const b = getWindmillBladeWalls(obs, run(120, 2).clock)
    expect(b[0].end.x).toBeCloseTo(a[0].end.x, 3)
    expect(b[0].end.y).toBeCloseTo(a[0].end.y, 3)
  })
})

describe('sandSpeckles', () => {
  it('is deterministic and stays inside the rectangle', () => {
    const a = sandSpeckles(100, 200, 60, 40)
    const b = sandSpeckles(100, 200, 60, 40)
    expect(a).toEqual(b)
    expect(a).toHaveLength(12)
    for (const p of a) {
      expect(p.x).toBeGreaterThanOrEqual(100); expect(p.x).toBeLessThanOrEqual(160)
      expect(p.y).toBeGreaterThanOrEqual(200); expect(p.y).toBeLessThanOrEqual(240)
    }
  })

  it('differs between patches', () => {
    expect(sandSpeckles(10, 10, 60, 60)).not.toEqual(sandSpeckles(300, 50, 60, 60))
  })
})
