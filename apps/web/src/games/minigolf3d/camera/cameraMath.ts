// Pure camera math for Mini-Golf 3D: framing, aim/chase poses, easing. No Three.js, no DOM.
// World axes match the scene: x = 2D x, z = 2D y, y = up.
export interface V3 { x: number; y: number; z: number }

export const CAMERA_FOV_DEG = 50
/** Overhead aim camera pitch below the horizon. Inside the requested 55-65 degree band. */
export const AIM_TILT_DEG = 60
export const FRAME_PADDING = 1.08
export const CHASE_DISTANCE = 130
export const CHASE_HEIGHT = 85
export const EASE_RATE = 8

const DEG = Math.PI / 180
const sub = (a: V3, b: V3): V3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z })
const dot = (a: V3, b: V3) => a.x * b.x + a.y * b.y + a.z * b.z
const cross = (a: V3, b: V3): V3 => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x })
const norm = (a: V3): V3 => { const l = Math.hypot(a.x, a.y, a.z) || 1; return { x: a.x / l, y: a.y / l, z: a.z / l } }

/** Unit vector from the look-at target toward the camera. phi is measured from straight up (CopyCraft orbit convention). */
export function viewDirection(theta: number, phi: number): V3 {
  return { x: Math.sin(phi) * Math.sin(theta), y: Math.cos(phi), z: Math.sin(phi) * Math.cos(theta) }
}

/** Orbit phi (from vertical) for a pitch below the horizon. */
export const phiForTilt = (tiltDeg: number) => (90 - tiltDeg) * DEG

/** Smallest camera distance from `target` along `dir` so the whole hole box (floor to maxHeight) is on screen. */
export function frameDistance(
  width: number, height: number, maxHeight: number, dir: V3, fovDeg: number, aspect: number, pad = FRAME_PADDING
): number {
  const tanV = Math.tan((fovDeg * DEG) / 2)
  const tanH = tanV * Math.max(0.1, aspect)
  const target: V3 = { x: width / 2, y: 0, z: height / 2 }
  const f = norm({ x: -dir.x, y: -dir.y, z: -dir.z })
  const right = norm(cross(f, { x: 0, y: 1, z: 0 }))
  const up = cross(right, f)
  let d = 0
  for (const x of [0, width]) for (const y of [0, Math.max(0, maxHeight)]) for (const z of [0, height]) {
    const p = sub({ x, y, z }, target)
    // Corner depth in front of the camera is d + f.p; it must satisfy |right.p| <= depth*tanH and |up.p| <= depth*tanV.
    d = Math.max(d, Math.abs(dot(right, p)) / tanH - dot(f, p), Math.abs(dot(up, p)) / tanV - dot(f, p))
  }
  return d * pad
}

export interface CameraPose { position: V3; target: V3 }

/** Orbiting aim/inspect pose around the hole centre. zoom > 1 moves closer (pinch out). */
export function aimPose(
  width: number, height: number, maxHeight: number, theta: number, phi: number, zoom: number, aspect: number,
  fovDeg = CAMERA_FOV_DEG
): CameraPose {
  const target: V3 = { x: width / 2, y: 0, z: height / 2 }
  const dir = viewDirection(theta, phi)
  const d = frameDistance(width, height, maxHeight, dir, fovDeg, aspect) / Math.max(0.05, zoom)
  return { target, position: { x: target.x + dir.x * d, y: target.y + dir.y * d, z: target.z + dir.z * d } }
}

/** Heading (radians, direction of travel in the x/z plane). Keeps `prev` when the ball is almost still. */
export function headingFromVelocity(vx: number, vy: number, prev: number, minSpeed = 0.2): number {
  return Math.hypot(vx, vy) < minSpeed ? prev : Math.atan2(vy, vx)
}

/** Chase pose: behind the ball along its heading, raised, looking slightly ahead of it. */
export function chasePose(ball: V3, heading: number, distance = CHASE_DISTANCE, height = CHASE_HEIGHT): CameraPose {
  const hx = Math.cos(heading), hz = Math.sin(heading)
  return {
    position: { x: ball.x - hx * distance, y: ball.y + height, z: ball.z - hz * distance },
    target: { x: ball.x + hx * 30, y: ball.y, z: ball.z + hz * 30 },
  }
}

/** Per-frame blend factor in (0, 1]. Reduced motion returns 1 so the camera snaps with no easing. */
export function easeFactor(dtMs: number, reducedMotion: boolean, rate = EASE_RATE): number {
  if (reducedMotion) return 1
  return 1 - Math.exp(-rate * Math.max(0, dtMs) / 1000)
}

/** Move `cur` toward `target` along the shortest arc. */
export function approachAngle(cur: number, target: number, f: number): number {
  let d = (target - cur) % (2 * Math.PI)
  if (d > Math.PI) d -= 2 * Math.PI
  if (d < -Math.PI) d += 2 * Math.PI
  return cur + d * f
}

export const lerpV3 = (a: V3, b: V3, f: number): V3 => ({
  x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f,
})
