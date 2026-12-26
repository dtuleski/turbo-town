// Pure aiming math for Mini-Golf 3D. Same slingshot rules as the 2D page: grab radius 80, minimum drag 12,
// power = calculatePower(dragDistance), shot direction opposite to the drag.
import { calculatePower } from '../../../utils/miniGolfPhysics'
import { PHYSICS } from '../../../utils/miniGolfData'
import type { V3 } from '../camera/cameraMath'

export const GRAB_RADIUS = 80
export const MIN_DRAG = 12
/** Aim line length per unit of power, in hole units. */
export const AIM_LINE_PER_POWER = 12

export interface Vec2 { x: number; y: number }

/** Intersect a ray with the horizontal plane y = planeY. Returns null when parallel or behind the origin. */
export function rayToPlane(origin: V3, dir: V3, planeY: number): V3 | null {
  if (Math.abs(dir.y) < 1e-9) return null
  const t = (planeY - origin.y) / dir.y
  if (!Number.isFinite(t) || t < 0) return null
  return { x: origin.x + dir.x * t, y: planeY, z: origin.z + dir.z * t }
}

/** Plane hit to 2D physics coordinates (physics y is world z). */
export const planeToHole = (p: V3): Vec2 => ({ x: p.x, y: p.z })

export const withinGrab = (p: Vec2, ball: Vec2, radius = GRAB_RADIUS): boolean =>
  Math.hypot(p.x - ball.x, p.y - ball.y) < radius

export interface AimResult {
  /** True once the drag exceeds MIN_DRAG; releasing then fires. */
  valid: boolean
  dragDistance: number
  power: number
  /** power / MAX_POWER, 0..1. */
  powerFraction: number
  /** Unit shot direction (ball minus pointer). Zero vector when the pointer sits on the ball. */
  dir: Vec2
  /** Velocity to hand to physics: dir scaled by power. */
  velocity: Vec2
}

export function computeAim(ball: Vec2, start: Vec2, cur: Vec2): AimResult {
  const dragDistance = Math.hypot(cur.x - start.x, cur.y - start.y)
  const power = calculatePower(dragDistance)
  const dx = ball.x - cur.x, dy = ball.y - cur.y
  const len = Math.hypot(dx, dy)
  const dir = len > 0 ? { x: dx / len, y: dy / len } : { x: 0, y: 0 }
  return {
    valid: dragDistance > MIN_DRAG, dragDistance, power, powerFraction: power / PHYSICS.MAX_POWER,
    dir, velocity: { x: dir.x * power, y: dir.y * power },
  }
}
