// Rolling watchdog for the 3D Mini Golf page: pure, no React or three.js.
// If a stroke is still rolling after ROLLING_WATCHDOG_MS of simulated time, the ball is forced to rest
// so the player can aim again. No stroke is added or removed here.
import { type Vec2 } from './miniGolfData'
import { type BallState, type EnvironmentConditions } from './miniGolfPhysics'
import { FIXED_STEP_MS } from './miniGolfFixedStep'
import { type HillHole, hillTick, isFlatAt, isHillBallMoving } from './miniGolfHills'

/** Longest simulated roll. The settle test bound is 20 s; real shots settle far sooner. */
export const ROLLING_WATCHDOG_MS = 15000
export const ROLLING_WATCHDOG_TICKS = Math.round(ROLLING_WATCHDOG_MS / FIXED_STEP_MS)

/**
 * Force a ball to rest. On flat ground (or in water, so the water rule still applies) it stops where
 * it is. On a slope it goes back to `previousRest`, the spot it was shot from, which is the only
 * position known to be a legal resting place.
 */
export function forceRest(ball: BallState, hole: HillHole, previousRest: Vec2): BallState {
  const stay = ball.inWater || isFlatAt(hole.hills, ball.pos.x, ball.pos.y)
  return {
    pos: stay ? ball.pos : { x: previousRest.x, y: previousRest.y },
    vel: { x: 0, y: 0 },
    inSand: stay ? ball.inSand : false,
    inWater: stay ? ball.inWater : false,
    sunk: false,
  }
}

export type TickFn = (ball: BallState, hole: HillHole, time: number, env: EnvironmentConditions) => BallState

export interface RollStep {
  ball: BallState
  /** The stroke is over: the ball sank, stopped, or the watchdog forced it to rest. */
  finished: boolean
  /** The watchdog fired. */
  forced: boolean
}

/**
 * One simulation step of a stroke. `ticksSoFar` counts steps already taken in this stroke (0 on the first).
 * `tick` is injectable for tests; the page uses hillTick.
 */
export function stepRolling(
  ball: BallState, hole: HillHole, time: number, env: EnvironmentConditions,
  ticksSoFar: number, previousRest: Vec2, tick: TickFn = hillTick,
): RollStep {
  const next = tick(ball, hole, time, env)
  if (next.sunk || !isHillBallMoving(next)) return { ball: next, finished: true, forced: false }
  if (ticksSoFar + 1 >= ROLLING_WATCHDOG_TICKS) {
    return { ball: forceRest(next, hole, previousRest), finished: true, forced: true }
  }
  return { ball: next, finished: false, forced: false }
}
