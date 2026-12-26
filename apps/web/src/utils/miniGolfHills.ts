// Mini-Golf hills: smooth height field plus a slope-force wrapper around physicsTick.
// The 2D core (miniGolfPhysics.ts, miniGolfData.ts) is not touched. Holes without hills
// go straight to physicsTick, so their output is identical. Pure and deterministic:
// results depend only on (state, hole, time, env). No Math.random, no Date.now.
import { type Vec2, type Hole, PHYSICS } from './miniGolfData'
import {
  type BallState,
  type EnvironmentConditions,
  physicsTick,
  length,
  normalize,
  scale,
} from './miniGolfPhysics'

/** Dome and valley: radial cosine falloff. `height` is the peak (dome) or depth (valley), in world units. */
export interface RadialHill {
  kind: 'dome' | 'valley'
  x: number
  y: number
  radius: number
  height: number
}

/**
 * Ramp: starts at (x, y) and climbs along `angle` (degrees, 0 = +x, 90 = +y/down) over
 * `length` with a smoothstep profile, then stays flat for `top`. `width` is the full
 * lateral width. Edges ease to zero over `edge` units (default twice the height) so the field has no cliffs.
 */
export interface RampHill {
  kind: 'ramp'
  x: number
  y: number
  angle: number
  length: number
  top: number
  width: number
  height: number
  edge?: number
}

export type Hill = RadialHill | RampHill

/** A hole that may carry hills (the new obstacle kind). Hill-free holes are plain Holes. */
export type HillHole = Hole & { hills?: Hill[] }

/** Downhill acceleration per tick = K * slope (slope = rise over run). */
export const HILL_SLOPE_K = 0.15
/** Below this slope magnitude the ground counts as flat: friction wins, the cup accepts the ball. */
export const HILL_FLAT_SLOPE = 0.04
/** Speed given to a ball that would rest on a slope steeper than HILL_FLAT_SLOPE. Above MIN_VELOCITY. */
export const HILL_CREEP_SPEED = PHYSICS.MIN_VELOCITY + 0.1
/**
 * Speed cap after the slope step. A wall is only noticed when the ball ends a tick within
 * BALL_RADIUS of it, so a step of 2 * BALL_RADIUS or more can skip a thin wall.
 */
export const HILL_MAX_SPEED = 2 * PHYSICS.BALL_RADIUS - 1
const GRAD_EPS = 0.5

function smoothstep(t: number): number {
  const c = t <= 0 ? 0 : t >= 1 ? 1 : t
  return c * c * (3 - 2 * c)
}

function hillHeight(h: Hill, x: number, y: number): number {
  if (h.kind === 'ramp') {
    const rad = (h.angle * Math.PI) / 180
    const ux = Math.cos(rad)
    const uy = Math.sin(rad)
    const dx = x - h.x
    const dy = y - h.y
    const along = dx * ux + dy * uy
    const lat = Math.abs(-dx * uy + dy * ux)
    const half = h.width / 2
    const total = h.length + h.top
    if (along <= 0 || along >= total || lat >= half) return 0
    const edge = Math.max(1e-6, Math.min(h.edge ?? 2 * Math.abs(h.height), half, total / 2))
    const rise = smoothstep(along / h.length)
    const endFade = 1 - smoothstep((along - (total - edge)) / edge)
    const sideFade = 1 - smoothstep((lat - (half - edge)) / edge)
    return h.height * rise * endFade * sideFade
  }
  const d = Math.hypot(x - h.x, y - h.y)
  if (d >= h.radius) return 0
  const bump = h.height * 0.5 * (1 + Math.cos((Math.PI * d) / h.radius))
  return h.kind === 'dome' ? bump : -bump
}

/** Terrain height at (x, y): the sum of all hills. 0 on plain ground. */
export function heightAt(hills: readonly Hill[] | undefined, x: number, y: number): number {
  if (!hills || hills.length === 0) return 0
  let sum = 0
  for (const h of hills) sum += hillHeight(h, x, y)
  return sum
}

/** Terrain height for a hole. This is the height function the 3D scene reads. */
export function terrainHeight(hole: HillHole, x: number, y: number): number {
  return heightAt(hole.hills, x, y)
}

/** Height of the ball centre: terrain plus the ball radius, so the ball sits on the ground. */
export function ballHeightAt(hole: HillHole, x: number, y: number): number {
  return terrainHeight(hole, x, y) + PHYSICS.BALL_RADIUS
}

/** Uphill gradient of the height field (central difference). Points toward rising ground. */
export function slopeAt(hills: readonly Hill[] | undefined, x: number, y: number): Vec2 {
  if (!hills || hills.length === 0) return { x: 0, y: 0 }
  return {
    x: (heightAt(hills, x + GRAD_EPS, y) - heightAt(hills, x - GRAD_EPS, y)) / (2 * GRAD_EPS),
    y: (heightAt(hills, x, y + GRAD_EPS) - heightAt(hills, x, y - GRAD_EPS)) / (2 * GRAD_EPS),
  }
}

/** True when the slope at the point is below HILL_FLAT_SLOPE. */
export function isFlatAt(hills: readonly Hill[] | undefined, x: number, y: number): boolean {
  return length(slopeAt(hills, x, y)) < HILL_FLAT_SLOPE
}

/** True when the hole's cup sits on flat ground (hole validation). */
export function isCupFlat(hole: HillHole): boolean {
  return isFlatAt(hole.hills, hole.cup.x, hole.cup.y)
}

// Cup moved out of reach, used so physicsTick cannot sink the ball on a slope.
const NO_CUP: Vec2 = { x: -1e9, y: -1e9 }
const noCupHoles = new WeakMap<Hole, Hole>()
function withoutCup(hole: Hole): Hole {
  let h = noCupHoles.get(hole)
  if (!h) {
    h = { ...hole, cup: NO_CUP }
    noCupHoles.set(hole, h)
  }
  return h
}

/**
 * One tick with hills. Hole without hills: exactly physicsTick. Otherwise physicsTick runs
 * unchanged, then the slope at the new position adds a downhill acceleration.
 * A ball that would stop on ground steeper than HILL_FLAT_SLOPE creeps downhill instead;
 * on flat ground it stops as usual. A ball already at rest on a slope starts rolling when
 * ticked, so callers only tick while a stroke is in progress.
 */
export function hillTick(ball: BallState, hole: HillHole, time: number, env: EnvironmentConditions): BallState {
  const hills = hole.hills
  if (!hills || hills.length === 0) return physicsTick(ball, hole, time, env)
  if (ball.sunk) return ball

  const cupFlat = isFlatAt(hills, hole.cup.x, hole.cup.y)
  const next = physicsTick(ball, cupFlat ? hole : withoutCup(hole), time, env)
  if (next.sunk) return next

  const g = slopeAt(hills, next.pos.x, next.pos.y)
  const steep = length(g) >= HILL_FLAT_SLOPE
  let vel = next.vel
  let pos = next.pos
  if (length(vel) > 0 || steep) {
    vel = { x: vel.x - HILL_SLOPE_K * g.x, y: vel.y - HILL_SLOPE_K * g.y }
  }
  const speed = length(vel)
  if (speed < PHYSICS.MIN_VELOCITY) {
    if (steep) {
      // Would rest on a slope: keep rolling downhill. If one creep step reaches flat ground
      // (the bottom of a valley), take that step and stop there instead of overshooting.
      const dir = normalize({ x: -g.x, y: -g.y })
      const step = scale(dir, HILL_CREEP_SPEED)
      const ahead = { x: pos.x + step.x, y: pos.y + step.y }
      if (isFlatAt(hills, ahead.x, ahead.y)) {
        pos = ahead
        vel = { x: 0, y: 0 }
      } else {
        vel = step
      }
    } else {
      vel = { x: 0, y: 0 }
    }
  } else if (speed > HILL_MAX_SPEED) {
    vel = scale(vel, HILL_MAX_SPEED / speed)
  }
  return { ...next, pos, vel }
}
