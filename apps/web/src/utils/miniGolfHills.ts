// Mini-Golf hills: smooth height field plus a slope-force wrapper around physicsTick.
// The 2D core (miniGolfPhysics.ts, miniGolfData.ts) is not touched. Holes without hills
// go straight to physicsTick, so their output is identical. Pure and deterministic:
// results depend only on (state, hole, time, env). No Math.random, no Date.now.
import { type Vec2, type Hole, PHYSICS } from './miniGolfData'
import {
  type BallState,
  type EnvironmentConditions,
  physicsTick,
  checkWallCollision,
  getTemperatureFrictionMultiplier,
  getAltitudeDragMultiplier,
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
/**
 * Static-friction limit as a downhill acceleration per tick. A ball slower than MIN_VELOCITY stops
 * only where K * slope is below this limit (flat ground), or where a wall or bumper blocks the way down.
 */
export const HILL_STATIC_LIMIT = HILL_SLOPE_K * HILL_FLAT_SLOPE

/** How far ahead (world units) the pinned-by-obstacle check looks. Covers the 1 unit push-out of physicsTick. */
const BLOCK_PROBE = 1.5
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

/**
 * physicsTick adds wind every tick while the ball is faster than 0.5. In cold, thin air (friction
 * multiplier above 1) a strong wind gives a steady speed above 0.5, so the ball never stops. In
 * hill holes the wind is capped so that steady speed stays under 0.45. Normal conditions are unchanged.
 */
const WIND_PER_KMH = 0.0006
function stoppableEnv(env: EnvironmentConditions): EnvironmentConditions {
  const f = Math.min(0.999, PHYSICS.FRICTION * getTemperatureFrictionMultiplier(env.temperature) * getAltitudeDragMultiplier(env.altitude))
  const maxWind = (0.45 * (1 - f)) / WIND_PER_KMH
  return env.windSpeed > maxWind ? { ...env, windSpeed: maxWind } : env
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
 * True when the ball cannot move downhill because a wall or bumper is right there (it is held
 * against it, as a real ball would be). Windmill blades are not counted: they move away.
 */
function isPinned(hole: Hole, pos: Vec2, downhill: Vec2): boolean {
  const probe: BallState = {
    pos: { x: pos.x + downhill.x * BLOCK_PROBE, y: pos.y + downhill.y * BLOCK_PROBE },
    vel: { x: 0, y: 0 }, inSand: false, inWater: false, sunk: false,
  }
  for (const wall of hole.walls) {
    const r = checkWallCollision(probe, wall)
    if (r.hit && downhill.x * r.normal.x + downhill.y * r.normal.y < 0) return true
  }
  for (const obs of hole.obstacles) {
    if (obs.type !== 'bumper') continue
    const d = Math.hypot(probe.pos.x - obs.x, probe.pos.y - obs.y)
    if (d <= PHYSICS.BALL_RADIUS + (obs.radius || 14)) {
      const nx = (pos.x - obs.x) / (d || 1), ny = (pos.y - obs.y) / (d || 1)
      if (downhill.x * nx + downhill.y * ny < 0) return true
    }
  }
  return false
}

/**
 * True while the ball is rolling. In hill holes a ball on a slope keeps a speed below MIN_VELOCITY,
 * so the 2D test (speed >= MIN_VELOCITY) would end the stroke too early. hillTick returns an exactly
 * zero velocity for a ball at rest, so any non-zero velocity means it is still moving.
 */
export function isHillBallMoving(ball: BallState): boolean {
  return !ball.sunk && (ball.vel.x !== 0 || ball.vel.y !== 0)
}

/**
 * One tick with hills. Hole without hills: exactly physicsTick. Otherwise (semi-implicit order):
 * 1. the downhill acceleration at the current position changes the velocity,
 * 2. physicsTick moves the ball, applies friction, walls, windmill, bumpers and the cup,
 * 3. the speed is capped.
 * Rest rule: a ball slower than MIN_VELOCITY stops only where the slope force is below
 * HILL_STATIC_LIMIT (flat ground) or a wall or bumper pins it. On a steeper free slope it keeps its
 * small speed and keeps rolling downhill (the caller uses isHillBallMoving). Nothing adds speed
 * except the slope, and friction removes a fixed share every tick, so a valley settles.
 * A ball at rest on a slope starts rolling when ticked, so callers only tick while a stroke is in progress.
 */
export function hillTick(ball: BallState, hole: HillHole, time: number, env: EnvironmentConditions): BallState {
  const hills = hole.hills
  if (!hills || hills.length === 0) return physicsTick(ball, hole, time, env)
  if (ball.sunk) return ball
  const g0 = slopeAt(hills, ball.pos.x, ball.pos.y)
  let vel = ball.vel
  if (length(vel) > 0 || length(g0) >= HILL_FLAT_SLOPE) {
    vel = { x: vel.x - HILL_SLOPE_K * g0.x, y: vel.y - HILL_SLOPE_K * g0.y }
  }
  const pre = length(vel)
  if (pre > HILL_MAX_SPEED) vel = scale(vel, HILL_MAX_SPEED / pre)
  const cupFlat = isFlatAt(hills, hole.cup.x, hole.cup.y)
  const next = physicsTick({ ...ball, vel }, cupFlat ? hole : withoutCup(hole), time, stoppableEnv(env))
  if (next.sunk) return next
  if (next.vel.x !== 0 || next.vel.y !== 0) {
    const speed = length(next.vel)
    return speed > HILL_MAX_SPEED ? { ...next, vel: scale(next.vel, HILL_MAX_SPEED / speed) } : next
  }
  // physicsTick zeroed a slow ball. Decide whether it may rest here.
  const g = slopeAt(hills, next.pos.x, next.pos.y)
  if (HILL_SLOPE_K * length(g) < HILL_STATIC_LIMIT) return next
  const downhill = normalize({ x: -g.x, y: -g.y })
  if (isPinned(hole, next.pos, downhill)) return next
  // Steep and free: keep the speed physicsTick would have left (friction applied to the moved ball).
  const friction = next.inSand ? PHYSICS.SAND_FRICTION : PHYSICS.FRICTION
  const slow = scale(vel, friction)
  if (slow.x === 0 && slow.y === 0) return { ...next, vel: scale(downhill, 1e-6) }
  return { ...next, vel: slow }
}