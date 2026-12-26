import { describe, it, expect } from 'vitest'
import { PHYSICS } from '../../../utils/miniGolfData'
import { calculatePower } from '../../../utils/miniGolfPhysics'
import { COURSES_3D } from '../../../utils/miniGolf3dCourses'
import {
  AIM_TILT_DEG, CAMERA_FOV_DEG, aimPose, approachAngle, chasePose, easeFactor, frameDistance, headingFromVelocity,
  phiForTilt, viewDirection,
} from '../camera/cameraMath'
import { GRAB_RADIUS, MIN_DRAG, computeAim, rayToPlane, withinGrab } from '../input/aimMath'

describe('rayToPlane', () => {
  it('hits y=0 from above', () => {
    const p = rayToPlane({ x: 0, y: 10, z: 0 }, { x: 1, y: -1, z: 0 }, 0)
    expect(p).toEqual({ x: 10, y: 0, z: 0 })
  })
  it('hits an offset reference plane', () => {
    expect(rayToPlane({ x: 0, y: 10, z: 0 }, { x: 0, y: -1, z: 1 }, 4)?.z).toBeCloseTo(6)
  })
  it('returns null for parallel rays and planes behind the origin', () => {
    expect(rayToPlane({ x: 0, y: 5, z: 0 }, { x: 1, y: 0, z: 0 }, 0)).toBeNull()
    expect(rayToPlane({ x: 0, y: 5, z: 0 }, { x: 0, y: 1, z: 0 }, 0)).toBeNull()
  })
})

describe('computeAim', () => {
  const ball = { x: 100, y: 100 }
  it('matches the 2D power formula and slingshot direction', () => {
    const cur = { x: 100, y: 200 }
    const a = computeAim(ball, ball, cur)
    expect(a.power).toBe(calculatePower(100))
    expect(a.dir.x).toBeCloseTo(0)
    expect(a.dir.y).toBeCloseTo(-1)
    expect(a.velocity.y).toBeCloseTo(-a.power)
  })
  it('caps power at MAX_POWER', () => {
    const a = computeAim(ball, ball, { x: 100 + 5000, y: 100 })
    expect(a.power).toBe(PHYSICS.MAX_POWER)
    expect(a.powerFraction).toBe(1)
  })
  it('needs more than the 12-unit minimum drag', () => {
    expect(MIN_DRAG).toBe(12)
    expect(computeAim(ball, ball, { x: 112, y: 100 }).valid).toBe(false)
    expect(computeAim(ball, ball, { x: 112.5, y: 100 }).valid).toBe(true)
  })
  it('grab radius is 80, exclusive', () => {
    expect(GRAB_RADIUS).toBe(80)
    expect(withinGrab({ x: 179.9, y: 100 }, ball)).toBe(true)
    expect(withinGrab({ x: 180, y: 100 }, ball)).toBe(false)
  })
})

describe('framing', () => {
  const tanV = Math.tan((CAMERA_FOV_DEG * Math.PI) / 360)
  it('tilt is inside the 55-65 degree band', () => {
    expect(AIM_TILT_DEG).toBeGreaterThanOrEqual(55)
    expect(AIM_TILT_DEG).toBeLessThanOrEqual(65)
    expect(viewDirection(0, phiForTilt(AIM_TILT_DEG)).y).toBeCloseTo(Math.sin((AIM_TILT_DEG * Math.PI) / 180))
  })
  it('every hole corner projects inside the view on portrait and landscape', () => {
    for (const aspect of [0.5, 1, 1.8]) {
      for (const hole of COURSES_3D.flatMap((c) => c.holes)) {
        const dir = viewDirection(0, phiForTilt(AIM_TILT_DEG))
        const d = frameDistance(hole.width, hole.height, 60, dir, CAMERA_FOV_DEG, aspect)
        const f = { x: -dir.x, y: -dir.y, z: -dir.z }
        const right = { x: 1, y: 0, z: 0 }
        const up = { x: 0, y: -f.z, z: f.y } // cross(right, f)
        for (const x of [0, hole.width]) for (const y of [0, 60]) for (const z of [0, hole.height]) {
          const p = { x: x - hole.width / 2, y, z: z - hole.height / 2 }
          const depth = d + f.x * p.x + f.y * p.y + f.z * p.z
          expect(Math.abs(right.x * p.x)).toBeLessThanOrEqual(depth * tanV * aspect + 1e-6)
          expect(Math.abs(up.y * p.y + up.z * p.z)).toBeLessThanOrEqual(depth * tanV + 1e-6)
        }
      }
    }
  })
  it('zooming in moves the camera closer', () => {
    const far = aimPose(800, 600, 40, 0, phiForTilt(60), 1, 1.5)
    const near = aimPose(800, 600, 40, 0, phiForTilt(60), 2, 1.5)
    expect(near.position.y).toBeLessThan(far.position.y)
    expect(far.target).toEqual({ x: 400, y: 0, z: 300 })
  })
})

describe('chase and easing', () => {
  it('chase camera sits behind the ball, raised', () => {
    const p = chasePose({ x: 100, y: 5, z: 100 }, 0)
    expect(p.position.x).toBeLessThan(100)
    expect(p.position.y).toBeGreaterThan(5)
    expect(p.target.x).toBeGreaterThan(100)
  })
  it('heading holds when the ball is nearly still', () => {
    expect(headingFromVelocity(0.01, 0.01, 1.2)).toBe(1.2)
    expect(headingFromVelocity(0, 3, 0)).toBeCloseTo(Math.PI / 2)
  })
  it('reduced motion snaps (factor 1); normal easing is partial and grows with dt', () => {
    expect(easeFactor(16, true)).toBe(1)
    const a = easeFactor(16, false), b = easeFactor(100, false)
    expect(a).toBeGreaterThan(0)
    expect(b).toBeGreaterThan(a)
    expect(b).toBeLessThan(1)
  })
  it('angle approach takes the short way round', () => {
    expect(approachAngle(3, -3, 0.5)).toBeGreaterThan(3)
  })
})
