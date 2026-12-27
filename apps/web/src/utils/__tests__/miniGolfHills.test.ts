import { describe, it, expect } from 'vitest'
import { type Hole, PHYSICS, COURSES } from '../miniGolfData'
import { type BallState, type EnvironmentConditions, physicsTick, length } from '../miniGolfPhysics'
import {
  type Hill,
  type HillHole,
  HILL_FLAT_SLOPE,
  HILL_MAX_SPEED,
  heightAt,
  slopeAt,
  terrainHeight,
  ballHeightAt,
  isCupFlat,
  hillTick,
  isHillBallMoving,
} from '../miniGolfHills'

const calm: EnvironmentConditions = { windSpeed: 0, windDirection: 0, temperature: 20, altitude: 0 }
const ball = (px: number, py: number, vx = 0, vy = 0): BallState => ({
  pos: { x: px, y: py }, vel: { x: vx, y: vy }, inSand: false, inWater: false, sunk: false,
})
const dome: Hill = { kind: 'dome', x: 300, y: 300, radius: 80, height: 30 }
const valley: Hill = { kind: 'valley', x: 300, y: 300, radius: 80, height: 30 }
const ramp: Hill = { kind: 'ramp', x: 100, y: 300, angle: 0, length: 100, top: 60, width: 100, height: 40, edge: 20 }

function room(hills: Hill[], cup = { x: 560, y: 560 }): HillHole {
  const w = (x1: number, y1: number, x2: number, y2: number) => ({ start: { x: x1, y: y1 }, end: { x: x2, y: y2 } })
  return {
    id: 't', name: 't', par: 3, ball: { x: 50, y: 50 }, cup,
    walls: [w(20, 20, 580, 20), w(20, 580, 580, 580), w(20, 20, 20, 580), w(580, 20, 580, 580)],
    obstacles: [], width: 600, height: 600, theme: '#000', hills,
  }
}
function run(b: BallState, hole: HillHole, ticks: number): BallState {
  let s = b
  for (let i = 1; i <= ticks; i++) s = hillTick(s, hole, i * PHYSICS.TICK_RATE, calm)
  return s
}

describe('height field', () => {
  it('dome peaks at its height, valley mirrors it, both are 0 outside the radius', () => {
    expect(heightAt([dome], 300, 300)).toBeCloseTo(30)
    expect(heightAt([valley], 300, 300)).toBeCloseTo(-30)
    expect(heightAt([dome], 380, 300)).toBeCloseTo(0)
    expect(heightAt([dome], 500, 500)).toBe(0)
  })
  it('ramp is 0 before, rises, then holds a flat top, then fades out', () => {
    expect(heightAt([ramp], 90, 300)).toBe(0)
    let prev = 0
    for (let x = 101; x <= 200; x += 3) {
      const h = heightAt([ramp], x, 300)
      expect(h).toBeGreaterThanOrEqual(prev - 1e-9)
      prev = h
    }
    expect(heightAt([ramp], 200, 300)).toBeCloseTo(40, 0)
    expect(heightAt([ramp], 230, 300)).toBeCloseTo(40, 0)
    expect(heightAt([ramp], 300, 300)).toBe(0)
  })
  it('is continuous (no cliffs) for every hill kind', () => {
    for (const h of [dome, valley, ramp]) {
      for (let x = 60; x < 420; x += 0.5) {
        for (const y of [260, 300, 340]) {
          expect(Math.abs(heightAt([h], x + 0.5, y) - heightAt([h], x, y))).toBeLessThan(2)
        }
      }
    }
  })
  it('slope points uphill, 0 on plain ground and at the dome apex', () => {
    expect(slopeAt([dome], 340, 300).x).toBeLessThan(0)
    expect(slopeAt([valley], 340, 300).x).toBeGreaterThan(0)
    expect(slopeAt([ramp], 150, 300).x).toBeGreaterThan(0)
    expect(slopeAt([], 340, 300)).toEqual({ x: 0, y: 0 })
    expect(length(slopeAt([dome], 300, 300))).toBeLessThan(1e-6)
  })
  it('exports terrain and ball height; ball centre sits one radius above ground', () => {
    const hole = room([dome])
    expect(terrainHeight(hole, 300, 300)).toBeCloseTo(30)
    expect(ballHeightAt(hole, 300, 300)).toBeCloseTo(30 + PHYSICS.BALL_RADIUS)
    expect(ballHeightAt(room([]), 10, 10)).toBe(PHYSICS.BALL_RADIUS)
  })
})

describe('slope force', () => {
  it('accelerates a ball downhill off a dome', () => {
    const s1 = hillTick(ball(340, 300, 1, 0), room([dome]), 0, calm)
    const plain = physicsTick(ball(340, 300, 1, 0), room([]), 0, calm)
    expect(s1.vel.x).toBeGreaterThan(plain.vel.x)
  })
  it('pulls a ball toward the valley centre and slows it going up', () => {
    const s = hillTick(ball(340, 300, 1, 0), room([valley]), 0, calm)
    const plain = physicsTick(ball(340, 300, 1, 0), room([]), 0, calm)
    expect(s.vel.x).toBeLessThan(plain.vel.x)
  })
})

describe('no rest on a slope', () => {
  it('a ball at rest on a steep slope starts creeping downhill', () => {
    const s = hillTick(ball(340, 300), room([dome]), 0, calm)
    expect(s.vel.x).toBeGreaterThan(0)
    expect(length(s.vel)).toBeLessThan(PHYSICS.MIN_VELOCITY)
    expect(isHillBallMoving(s)).toBe(true)
  })
  it('a ball rolling off a dome only stops on flat ground', () => {
    const hole = room([dome])
    const s = run(ball(330, 310, 0.5, 0.2), hole, 1500)
    expect(isHillBallMoving(s)).toBe(false)
    expect(length(slopeAt(hole.hills, s.pos.x, s.pos.y))).toBeLessThan(HILL_FLAT_SLOPE)
  })
  it('a ball in a valley settles near the bottom', () => {
    const hole = room([valley])
    const s = run(ball(350, 300, 0, 1), hole, 3000)
    expect(isHillBallMoving(s)).toBe(false)
    expect(length(slopeAt(hole.hills, s.pos.x, s.pos.y))).toBeLessThan(HILL_FLAT_SLOPE)
    expect(Math.hypot(s.pos.x - 300, s.pos.y - 300)).toBeLessThan(40)
  })
  it('friction wins on a gentle slope: a stopped ball stays stopped', () => {
    const gentle: Hill = { kind: 'dome', x: 300, y: 300, radius: 200, height: 4 }
    expect(length(slopeAt([gentle], 380, 300))).toBeLessThan(HILL_FLAT_SLOPE)
    const s = run(ball(380, 300), room([gentle]), 50)
    expect(s.vel).toEqual({ x: 0, y: 0 })
    expect(s.pos).toEqual({ x: 380, y: 300 })
  })
})

describe('speed cap', () => {
  const steep: Hill[] = [
    { kind: 'dome', x: 300, y: 300, radius: 60, height: 120 },
    { kind: 'valley', x: 450, y: 450, radius: 50, height: 120 },
  ]
  it('cap is under the thin-wall tunnelling bound', () => {
    expect(HILL_MAX_SPEED).toBeLessThan(2 * PHYSICS.BALL_RADIUS)
  })
  it('never exceeds the cap and never tunnels the outer walls, for 72 launch angles', () => {
    const hole = room(steep)
    let maxSpeed = 0
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
    for (let a = 0; a < 360; a += 5) {
      const r = (a * Math.PI) / 180
      let s = ball(300, 300, Math.cos(r) * PHYSICS.MAX_POWER, Math.sin(r) * PHYSICS.MAX_POWER)
      for (let i = 1; i <= 800; i++) {
        s = hillTick(s, hole, i * PHYSICS.TICK_RATE, calm)
        maxSpeed = Math.max(maxSpeed, length(s.vel))
        minX = Math.min(minX, s.pos.x); maxX = Math.max(maxX, s.pos.x)
        minY = Math.min(minY, s.pos.y); maxY = Math.max(maxY, s.pos.y)
      }
    }
    expect(maxSpeed).toBeLessThanOrEqual(HILL_MAX_SPEED + 1e-9)
    expect(minX).toBeGreaterThan(20)
    expect(maxX).toBeLessThan(580)
    expect(minY).toBeGreaterThan(20)
    expect(maxY).toBeLessThan(580)
  })
})
describe('cup on flat ground only', () => {
  it('sinks a slow ball when the cup is flat', () => {
    const hole = room([dome], { x: 500, y: 500 })
    expect(isCupFlat(hole)).toBe(true)
    expect(hillTick(ball(500, 500, 1, 0), hole, 0, calm).sunk).toBe(true)
  })
  it('does not sink the ball when the cup is on a slope, though physicsTick would', () => {
    const hole = room([dome], { x: 340, y: 300 })
    expect(isCupFlat(hole)).toBe(false)
    expect(physicsTick(ball(340, 300, 1, 0), hole, 0, calm).sunk).toBe(true)
    const s = hillTick(ball(340, 300, 1, 0), hole, 0, calm)
    expect(s.sunk).toBe(false)
    expect(s.pos).not.toEqual(hole.cup)
  })
  it('a valley centre counts as flat', () => {
    expect(isCupFlat(room([valley], { x: 300, y: 300 }))).toBe(true)
  })
})

describe('determinism', () => {
  it('same inputs give identical trajectories, including a windmill hole', () => {
    const hole: HillHole = { ...room([dome, valley, ramp]), obstacles: [{ type: 'windmill', x: 450, y: 150, radius: 50, speed: 2 }] }
    const a = JSON.stringify(run(ball(100, 100, 6, 5), hole, 600))
    const b = JSON.stringify(run(ball(100, 100, 6, 5), hole, 600))
    expect(a).toBe(b)
  })
  it('does not read Math.random or Date.now', () => {
    const rnd = Math.random
    const now = Date.now
    Math.random = () => { throw new Error('random') }
    Date.now = () => { throw new Error('now') }
    try {
      expect(() => run(ball(340, 300, 2, 1), room([dome]), 50)).not.toThrow()
    } finally {
      Math.random = rnd
      Date.now = now
    }
  })
})

describe('hill-free holes are identical through the wrapper and physicsTick', () => {
  function lcg(seed: number) {
    let s = seed
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
  }
  const envs: EnvironmentConditions[] = [calm, { windSpeed: 12, windDirection: 40, temperature: -3, altitude: 2000 }]
  it('every course hole, with hills undefined or empty, over 300 ticks from several shots', () => {
    const rnd = lcg(7)
    for (const course of COURSES) {
      for (const base of course.holes) {
        for (const hole of [base as HillHole, { ...base, hills: [] } as HillHole]) {
          for (const env of envs) {
            const ang = rnd() * Math.PI * 2
            const p = 3 + rnd() * 11
            let a = ball(base.ball.x, base.ball.y, Math.cos(ang) * p, Math.sin(ang) * p)
            let b = a
            for (let i = 1; i <= 300; i++) {
              const t = i * PHYSICS.TICK_RATE
              a = physicsTick(a, base as Hole, t, env)
              b = hillTick(b, hole, t, env)
              expect(JSON.stringify(b)).toBe(JSON.stringify(a))
            }
          }
        }
      }
    }
  })
})
