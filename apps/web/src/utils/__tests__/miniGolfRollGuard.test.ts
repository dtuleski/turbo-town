import { describe, it, expect } from 'vitest'
import { type BallState, type EnvironmentConditions } from '../miniGolfPhysics'
import { COURSES_3D } from '../miniGolf3dCourses'
import { slopeAt, HILL_FLAT_SLOPE } from '../miniGolfHills'
import { FIXED_STEP_MS } from '../miniGolfFixedStep'
import { ROLLING_WATCHDOG_TICKS, forceRest, stepRolling, type TickFn } from '../miniGolfRollGuard'

const calm: EnvironmentConditions = { windSpeed: 0, windDirection: 0, temperature: 20, altitude: 0 }
const hole = COURSES_3D[0].holes[0] // little dome: centre (190, 210), radius 70, height 14
const at = (x: number, y: number, vx = 0, vy = 0): BallState => ({
  pos: { x, y }, vel: { x: vx, y: vy }, inSand: false, inWater: false, sunk: false,
})
const prev = { x: 80, y: 200 }
/** A tick that never lets the ball stop, standing in for any future physics bug. */
const perpetual: TickFn = b => ({ ...b, pos: { x: b.pos.x + 0.01, y: b.pos.y }, vel: { x: 0.2, y: 0 } })

describe('forceRest', () => {
  it('stops a ball on flat ground where it is', () => {
    const s = forceRest(at(80, 200, 0.2, 0), hole, prev)
    expect(s.pos).toEqual({ x: 80, y: 200 })
    expect(s.vel).toEqual({ x: 0, y: 0 })
  })
  it('puts a ball on a slope back at the previous resting spot', () => {
    expect(Math.hypot(slopeAt(hole.hills, 230, 210).x, slopeAt(hole.hills, 230, 210).y)).toBeGreaterThan(HILL_FLAT_SLOPE)
    const s = forceRest(at(230, 210, 0.2, 0), hole, prev)
    expect(s.pos).toEqual(prev)
    expect(s.vel).toEqual({ x: 0, y: 0 })
    expect(s.sunk).toBe(false)
  })
  it('keeps a ball in water in the water so the water rule applies', () => {
    const s = forceRest({ ...at(230, 210), inWater: true }, hole, prev)
    expect(s.pos).toEqual({ x: 230, y: 210 })
    expect(s.inWater).toBe(true)
  })
})

describe('stepRolling watchdog', () => {
  it('is 15 s of 60 Hz steps', () => {
    expect(ROLLING_WATCHDOG_TICKS).toBe(900)
  })
  it('forces a ball that never stops to rest after 15 s, with no stroke change', () => {
    let ball = at(230, 210, 0.2, 0)
    let ticks = 0
    let result = stepRolling(ball, hole, 0, calm, ticks, prev, perpetual)
    while (!result.finished && ticks < 5000) {
      ticks++
      ball = result.ball
      result = stepRolling(ball, hole, ticks * FIXED_STEP_MS, calm, ticks, prev, perpetual)
    }
    expect(result.forced).toBe(true)
    expect(result.finished).toBe(true)
    expect(ticks + 1).toBe(ROLLING_WATCHDOG_TICKS)
    expect(result.ball.vel).toEqual({ x: 0, y: 0 })
    expect(result.ball.pos).toEqual(prev)
  })
  it('does not fire for a normal stroke that stops on its own', () => {
    let ball = at(80, 200, 4, 0)
    let result = stepRolling(ball, hole, 0, calm, 0, prev)
    for (let n = 1; !result.finished && n < ROLLING_WATCHDOG_TICKS; n++) {
      ball = result.ball
      result = stepRolling(ball, hole, n * FIXED_STEP_MS, calm, n, prev)
    }
    expect(result.finished).toBe(true)
    expect(result.forced).toBe(false)
  })
})
