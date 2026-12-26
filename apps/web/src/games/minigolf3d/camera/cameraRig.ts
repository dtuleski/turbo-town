// Drives the scene camera: overhead aim view (default), chase view while the ball rolls, and two-finger
// orbit/pinch inspect using the CopyCraft orbit math. Pure poses live in cameraMath.ts.
import type { PerspectiveCamera } from 'three'
import { terrainHeight, type HillHole } from '../../../utils/miniGolfHills'
import {
  ORBIT_DEFAULT, orbitDrag, orbitPinch, orbitWheel, type OrbitState,
} from '../../copycraft/core/orbit'
import {
  AIM_TILT_DEG, CAMERA_FOV_DEG, aimPose, approachAngle, chasePose, easeFactor, headingFromVelocity, lerpV3,
  phiForTilt, type CameraPose, type V3,
} from './cameraMath'

export interface CameraRigOptions { reducedMotion?: boolean }

export interface CameraRig {
  /** Chase view while rolling. Default on; the on-screen toggle flips it. */
  setFollow(on: boolean): void
  readonly follow: boolean
  setReducedMotion(on: boolean): void
  /** Two-finger / right-button drag in CSS pixels. */
  orbitBy(dx: number, dy: number): void
  /** Ratio of current to previous finger distance. */
  pinchBy(ratio: number): void
  wheelBy(deltaY: number): void
  /** Back to the default overhead view (called when a shot starts). */
  resetInspect(): void
  setAspect(aspect: number): void
  /** ballWorld: ball position in world axes; vel: 2D physics velocity. */
  update(dtMs: number, ballWorld: V3, vel: { x: number; y: number }, rolling: boolean): void
}

export function maxTerrainHeight(hole: HillHole, step = 20): number {
  let m = 0
  for (let x = 0; x <= hole.width; x += step) for (let y = 0; y <= hole.height; y += step) m = Math.max(m, terrainHeight(hole, x, y))
  return m
}

export function createCameraRig(camera: PerspectiveCamera, hole: HillHole, options: CameraRigOptions = {}): CameraRig {
  const maxH = maxTerrainHeight(hole)
  const home: OrbitState = { theta: 0, phi: phiForTilt(AIM_TILT_DEG), radius: ORBIT_DEFAULT.radius }
  let orbit = home
  let follow = true
  let reduced = !!options.reducedMotion
  let aspect = camera.aspect || 1
  let heading = Math.PI / 2
  let current: CameraPose | null = null

  const aim = () => aimPose(hole.width, hole.height, maxH, orbit.theta, orbit.phi, ORBIT_DEFAULT.radius / orbit.radius, aspect, CAMERA_FOV_DEG)
  const apply = (p: CameraPose) => {
    camera.position.set(p.position.x, p.position.y, p.position.z)
    camera.lookAt(p.target.x, p.target.y, p.target.z)
  }
  return {
    get follow() { return follow },
    setFollow(on) { follow = on },
    setReducedMotion(on) { reduced = on },
    orbitBy(dx, dy) { orbit = orbitDrag(orbit, dx, dy) },
    pinchBy(ratio) { orbit = orbitPinch(orbit, ratio) },
    wheelBy(deltaY) { orbit = orbitWheel(orbit, deltaY) },
    resetInspect() { orbit = home },
    setAspect(a) { aspect = Math.max(0.1, a) },
    update(dtMs, ballWorld, vel, rolling) {
      let want: CameraPose
      if (follow && rolling) {
        heading = reduced ? headingFromVelocity(vel.x, vel.y, heading) : approachAngle(heading, headingFromVelocity(vel.x, vel.y, heading), easeFactor(dtMs, false))
        want = chasePose(ballWorld, heading)
      } else {
        want = aim()
      }
      const f = easeFactor(dtMs, reduced)
      current = current && f < 1
        ? { position: lerpV3(current.position, want.position, f), target: lerpV3(current.target, want.target, f) }
        : want
      apply(current)
    },
  }
}
