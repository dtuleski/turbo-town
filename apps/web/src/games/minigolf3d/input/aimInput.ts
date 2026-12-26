// Pointer-event input for the 3D canvas (no duplicate mouse/touch handlers).
// One finger starting within the grab radius of the ball aims (slingshot). Two fingers orbit and pinch.
// Right button or Shift+drag orbit with a mouse; the wheel zooms.
import { PerspectiveCamera, Raycaster, Vector2 } from 'three'
import { pinchRatio } from '../../copycraft/core/gesture'
import type { CameraRig } from '../camera/cameraRig'
import { computeAim, planeToHole, rayToPlane, withinGrab, type AimResult, type Vec2 } from './aimMath'

export interface AimInputOptions {
  canvas: HTMLElement
  camera: PerspectiveCamera
  rig: CameraRig
  /** Ball position in 2D physics coordinates and its world height (flat reference plane for the ray cast). */
  getBall(): { pos: Vec2; worldY: number }
  /** True while the player may start a shot. */
  canAim(): boolean
  onAim(aim: AimResult | null): void
  /** Called once on release with a valid drag. */
  onShoot(velocity: Vec2): void
}

export function attachAimInput(o: AimInputOptions): () => void {
  const { canvas } = o
  const ray = new Raycaster()
  const ndc = new Vector2()
  const pointers = new Map<number, Vec2>()
  let aim: { id: number; start: Vec2; planeY: number } | null = null
  let orbitId: number | null = null
  let pinchDist = 0
  let mid: Vec2 = { x: 0, y: 0 }

  const toGround = (e: PointerEvent, planeY: number): Vec2 | null => {
    const r = canvas.getBoundingClientRect()
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1))
    o.camera.updateMatrixWorld()
    ray.setFromCamera(ndc, o.camera)
    const hit = rayToPlane(ray.ray.origin, ray.ray.direction, planeY)
    return hit ? planeToHole(hit) : null
  }
  const two = () => { const [a, b] = [...pointers.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), m: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } } }
  const cancelAim = () => { if (aim) { aim = null; o.onAim(null) } }

  const down = (e: PointerEvent) => {
    e.preventDefault()
    canvas.setPointerCapture?.(e.pointerId)
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.size >= 2) {
      cancelAim(); orbitId = null
      const t = two(); pinchDist = t.d; mid = t.m
      return
    }
    if (e.button === 2 || e.shiftKey) { orbitId = e.pointerId; return }
    if (!o.canAim()) return
    const ball = o.getBall()
    const p = toGround(e, ball.worldY)
    if (p && withinGrab(p, ball.pos)) { aim = { id: e.pointerId, start: p, planeY: ball.worldY }; o.onAim(computeAim(ball.pos, p, p)) }
  }
  const move = (e: PointerEvent) => {
    const prev = pointers.get(e.pointerId)
    if (!prev) return
    const cur = { x: e.clientX, y: e.clientY }
    pointers.set(e.pointerId, cur)
    if (pointers.size >= 2) {
      const t = two()
      o.rig.orbitBy(t.m.x - mid.x, t.m.y - mid.y)
      o.rig.pinchBy(pinchRatio(pinchDist, t.d))
      pinchDist = t.d; mid = t.m
    } else if (orbitId === e.pointerId) {
      o.rig.orbitBy(cur.x - prev.x, cur.y - prev.y)
    } else if (aim && aim.id === e.pointerId) {
      const p = toGround(e, aim.planeY)
      if (p) o.onAim(computeAim(o.getBall().pos, aim.start, p))
    }
  }
  const end = (e: PointerEvent) => {
    if (!pointers.delete(e.pointerId)) return
    if (aim && aim.id === e.pointerId) {
      const p = e.type === 'pointerup' ? toGround(e, aim.planeY) : null
      const result = p ? computeAim(o.getBall().pos, aim.start, p) : null
      cancelAim()
      if (result?.valid) o.onShoot(result.velocity)
    }
    if (orbitId === e.pointerId) orbitId = null
    if (pointers.size === 1) { const [only] = pointers.values(); mid = only }
  }
  const wheel = (e: WheelEvent) => { e.preventDefault(); o.rig.wheelBy(e.deltaY) }
  const menu = (e: Event) => e.preventDefault()

  canvas.style.touchAction = 'none'
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', end)
  canvas.addEventListener('pointercancel', end)
  canvas.addEventListener('wheel', wheel, { passive: false })
  canvas.addEventListener('contextmenu', menu)
  return () => {
    canvas.removeEventListener('pointerdown', down)
    canvas.removeEventListener('pointermove', move)
    canvas.removeEventListener('pointerup', end)
    canvas.removeEventListener('pointercancel', end)
    canvas.removeEventListener('wheel', wheel)
    canvas.removeEventListener('contextmenu', menu)
  }
}
