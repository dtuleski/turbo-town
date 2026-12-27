// Settle test: on every real 3D hole, any shot or drop must come to rest (or sink) within a bound.
// Bound: 1200 ticks = 20 s at 60 Hz. Friction 0.975 takes a power-14 shot below MIN_VELOCITY in about
// 150 ticks on flat ground, and a valley needs a few hundred more to settle, so 20 s is generous
// while still catching a ball that never stops. The page watchdog (15 s) fires before a real player waits 20 s.
import { describe, it, expect } from 'vitest'
import { PHYSICS } from '../miniGolfData'
import { type BallState, type EnvironmentConditions, distance } from '../miniGolfPhysics'
import { hillTick, isHillBallMoving, type HillHole } from '../miniGolfHills'
import { COURSES_3D } from '../miniGolf3dCourses'
import { FIXED_STEP_MS } from '../miniGolfFixedStep'

const MAX_TICKS = 1200
const calm: EnvironmentConditions = { windSpeed: 0, windDirection: 0, temperature: 20, altitude: 0 }
const windy: EnvironmentConditions = { windSpeed: 20, windDirection: 135, temperature: 0, altitude: 3000 }
const POWERS = [2, 6, 10, 14]
const DIRECTIONS = 16
const GRID = 30

const holes: HillHole[] = COURSES_3D.flatMap(c => c.holes)

interface Start { label: string; ball: BallState }

const at = (x: number, y: number, vx = 0, vy = 0): BallState => ({
  pos: { x, y }, vel: { x: vx, y: vy }, inSand: false, inWater: false, sunk: false,
})

function bounds(hole: HillHole) {
  const xs = hole.walls.flatMap(w => [w.start.x, w.end.x])
  const ys = hole.walls.flatMap(w => [w.start.y, w.end.y])
  return { x1: Math.min(...xs), x2: Math.max(...xs), y1: Math.min(...ys), y2: Math.max(...ys) }
}

/** True if a drop point is clear of walls, bumpers and the windmill hub. */
function clear(hole: HillHole, x: number, y: number): boolean {
  const r = PHYSICS.BALL_RADIUS + 4
  for (const w of hole.walls) {
    const dx = w.end.x - w.start.x, dy = w.end.y - w.start.y
    const t = Math.max(0, Math.min(1, ((x - w.start.x) * dx + (y - w.start.y) * dy) / (dx * dx + dy * dy)))
    if (Math.hypot(x - (w.start.x + t * dx), y - (w.start.y + t * dy)) < r) return false
  }
  for (const o of hole.obstacles) {
    if ((o.type === 'bumper' || o.type === 'windmill') && Math.hypot(x - o.x, y - o.y) < (o.radius || 14) + r) return false
  }
  return true
}

function starts(hole: HillHole): Start[] {
  const out: Start[] = []
  for (const power of POWERS) {
    for (let i = 0; i < DIRECTIONS; i++) {
      const a = (i / DIRECTIONS) * Math.PI * 2
      out.push({ label: `tee power ${power} dir ${i * 22.5}`, ball: at(hole.ball.x, hole.ball.y, Math.cos(a) * power, Math.sin(a) * power) })
    }
  }
  // Drops at rest: the bottom of every valley, the top of every dome, then a grid over the hole.
  for (const h of hole.hills ?? []) {
    if (h.kind !== 'ramp') out.push({ label: `drop at ${h.kind} centre`, ball: at(h.x, h.y) })
  }
  const b = bounds(hole)
  for (let x = b.x1 + GRID / 2; x < b.x2; x += GRID) {
    for (let y = b.y1 + GRID / 2; y < b.y2; y += GRID) {
      if (clear(hole, x, y)) out.push({ label: `drop at ${x},${y}`, ball: at(x, y) })
    }
  }
  return out
}

/** Ticks until the ball stops or sinks, or null if it is still rolling after MAX_TICKS. */
function settleTicks(ball: BallState, hole: HillHole, env: EnvironmentConditions): number | null {
  let b = ball
  for (let n = 1; n <= MAX_TICKS; n++) {
    b = hillTick(b, hole, n * FIXED_STEP_MS, env)
    if (b.sunk || !isHillBallMoving(b)) return n
  }
  return null
}

describe('3D courses: every ball comes to rest', () => {
  it('covers all 10 hill holes', () => {
    expect(holes.length).toBe(10)
  })

  for (const hole of holes) {
    it(`${hole.id}: all shots and drops settle within ${MAX_TICKS} ticks`, () => {
      const failures: string[] = []
      let total = 0
      for (const env of [calm, windy]) {
        const list = env === calm ? starts(hole) : starts(hole).filter(s => s.label.startsWith('tee'))
        for (const s of list) {
          total++
          if (settleTicks(s.ball, hole, env) === null) failures.push(`${s.label} (${env === calm ? 'calm' : 'windy'})`)
        }
      }
      expect(failures.length, `${hole.id}: ${failures.length}/${total} never settled, e.g. ${failures[0]}`).toBe(0)
    })
  }

  it('a ball dropped at a valley bottom stays within the flat zone', () => {
    const hole = holes.find(h => h.id === 'valleys-twin')!
    const v = hole.hills![0]
    let b = at(v.x + 20, v.y)
    for (let n = 1; n <= MAX_TICKS && (n === 1 || isHillBallMoving(b)); n++) b = hillTick(b, hole, n * FIXED_STEP_MS, calm)
    expect(isHillBallMoving(b)).toBe(false)
    expect(distance(b.pos, { x: v.x, y: v.y })).toBeLessThan(5)
  })
})
