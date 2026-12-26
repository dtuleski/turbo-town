import { describe, it, expect } from 'vitest'
import { type Hole, type Obstacle, PHYSICS, COURSES, getCourse } from '../miniGolfData'
import {
  type BallState,
  type EnvironmentConditions,
  physicsTick,
  isBallMoving,
  calculatePower,
  calculateDirection,
  getWindForce,
  getTemperatureFrictionMultiplier,
  getAltitudeDragMultiplier,
  getWindmillBladeWalls,
} from '../miniGolfPhysics'

const calm: EnvironmentConditions = { windSpeed: 0, windDirection: 0, temperature: 20, altitude: 0 }
const zero = { x: 0, y: 0 }

const ball = (px: number, py: number, vx = 0, vy = 0): BallState => ({
  pos: { x: px, y: py }, vel: { x: vx, y: vy }, inSand: false, inWater: false, sunk: false,
})

const box = (obstacles: Obstacle[] = []): Hole => ({
  id: 't', name: 't', par: 2,
  ball: { x: 100, y: 300 }, cup: { x: 500, y: 300 },
  walls: [
    { start: { x: 40, y: 200 }, end: { x: 560, y: 200 } },
    { start: { x: 40, y: 400 }, end: { x: 560, y: 400 } },
    { start: { x: 40, y: 200 }, end: { x: 40, y: 400 } },
    { start: { x: 560, y: 200 }, end: { x: 560, y: 400 } },
  ],
  obstacles, width: 600, height: 600, theme: '',
})

function run(b: BallState, hole: Hole, ticks: number, env = calm): BallState {
  let s = b
  for (let i = 0; i < ticks; i++) s = physicsTick(s, hole, i * PHYSICS.TICK_RATE, env)
  return s
}

describe('miniGolfPhysics', () => {
  it('the same shot always gives the same ball', () => {
    const hole = getCourse('medium').holes[1]
    const start = ball(hole.ball.x, hole.ball.y, 7, 3)
    expect(run(start, hole, 400)).toEqual(run(start, hole, 400))
  })

  it('friction slows a free ball to a stop', () => {
    const end = run(ball(100, 300, 6, 0), box(), 600)
    expect(isBallMoving(end)).toBe(false)
    expect(end.vel).toEqual(zero)
    expect(end.pos.x).toBeGreaterThan(100)
    expect(end.sunk).toBe(false)
  })

  it('a ball bounces off a wall and loses speed', () => {
    const hole = box()
    let b = ball(80, 300, -8, 0)
    for (let i = 0; i < 30 && b.vel.x <= 0; i++) b = physicsTick(b, hole, 0, calm)
    expect(b.vel.x).toBeGreaterThan(0)
    expect(b.vel.x).toBeLessThan(8 * PHYSICS.WALL_BOUNCE + 0.01)
  })

  it('sand slows the ball more than grass', () => {
    const grass = run(ball(100, 300, 6, 0), box(), 60)
    const sandy = run(ball(100, 300, 6, 0), box([{ type: 'sand', x: 60, y: 240, width: 400, height: 120 }]), 60)
    expect(sandy.pos.x).toBeLessThan(grass.pos.x)
    expect(sandy.inSand).toBe(true)
  })

  it('a ball that stops in water is flagged', () => {
    const hole = box([{ type: 'water', x: 300, y: 240, width: 100, height: 120 }])
    const end = run(ball(100, 300, 7, 0), hole, 600)
    expect(end.inWater).toBe(true)
    expect(isBallMoving(end)).toBe(false)
  })

  it('a bumper throws the ball back faster (1.3x bounce)', () => {
    const hole = box([{ type: 'bumper', x: 300, y: 300, radius: 20 }])
    let b = ball(230, 300, 6, 0)
    let bounced = false
    for (let i = 0; i < 60 && !bounced; i++) {
      b = physicsTick(b, hole, 0, calm)
      bounced = b.vel.x < 0
    }
    expect(bounced).toBe(true)
    expect(Math.abs(b.vel.x)).toBeGreaterThan(6 * 0.975 * 0.9)
  })

  it('a slow ball over the cup sinks, a fast one rolls past', () => {
    const hole = box()
    const slow = physicsTick(ball(495, 300, 2, 0), hole, 0, calm)
    expect(slow.sunk).toBe(true)
    expect(slow.pos).toEqual(hole.cup)
    expect(slow.vel).toEqual(zero)
    expect(physicsTick(ball(495, 300, 9, 0), hole, 0, calm).sunk).toBe(false)
    expect(physicsTick(slow, hole, 0, calm)).toBe(slow)
  })

  it('wind pushes a moving ball but never a resting one', () => {
    const gale: EnvironmentConditions = { windSpeed: 20, windDirection: 90, temperature: 20, altitude: 0 }
    const hole = box()
    expect(physicsTick(ball(100, 300), hole, 0, gale).pos).toEqual({ x: 100, y: 300 })
    expect(physicsTick(ball(100, 300, 2, 0), hole, 0, gale).vel.y).toBeGreaterThan(0)
    const f = getWindForce(gale)
    expect(f.y).toBeCloseTo(20 * 0.0006, 12)
    expect(f.x).toBeCloseTo(0, 12)
  })

  it('cold rolls farther than hot; thin air rolls farther than sea level', () => {
    expect(getTemperatureFrictionMultiplier(-5)).toBeGreaterThan(getTemperatureFrictionMultiplier(20))
    expect(getTemperatureFrictionMultiplier(40)).toBeLessThan(getTemperatureFrictionMultiplier(20))
    expect(getTemperatureFrictionMultiplier(20)).toBe(1.0)
    expect(getAltitudeDragMultiplier(3000)).toBeGreaterThan(getAltitudeDragMultiplier(0))
    expect(getAltitudeDragMultiplier(0)).toBe(1.0)
  })

  it('windmill blades turn with time and keep four arms', () => {
    const mill: Obstacle = { type: 'windmill', x: 300, y: 300, radius: 50, speed: 2 }
    const a = getWindmillBladeWalls(mill, 0)
    const b = getWindmillBladeWalls(mill, 300)
    expect(a).toHaveLength(4)
    expect(a[0].end).not.toEqual(b[0].end)
    expect(a[0].end.x).toBeCloseTo(350, 9)
    expect(a[0].end.y).toBeCloseTo(300, 9)
  })

  it('shot power and direction', () => {
    expect(calculatePower(50)).toBe(5)
    expect(calculatePower(5000)).toBe(PHYSICS.MAX_POWER)
    const dir = calculateDirection({ x: 100, y: 100 }, { x: 100, y: 160 })
    expect(dir.x).toBe(0)
    expect(dir.y).toBe(-1)
    expect(calculateDirection({ x: 1, y: 1 }, { x: 1, y: 1 })).toEqual(zero)
  })

  it('every course hole stays finite over a long shot', () => {
    for (const h of COURSES.flatMap(c => c.holes)) {
      const end = run(ball(h.ball.x, h.ball.y, 5, 4), h, 300)
      expect(Number.isFinite(end.pos.x) && Number.isFinite(end.pos.y)).toBe(true)
    }
  })
})
