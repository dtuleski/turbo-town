// In-scene aim visuals: an aim line from the ball and a power ring that fills with power. Drawn on top of terrain.
import {
  BufferGeometry, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry, RingGeometry, Scene,
} from 'three'
import { BALL_VISUAL_RADIUS } from '../scene/geometry'
import { AIM_LINE_PER_POWER, type AimResult } from './aimMath'

const RING_INNER = BALL_VISUAL_RADIUS * 2.2
const RING_OUTER = BALL_VISUAL_RADIUS * 2.8

export interface AimOverlay {
  /** Pass null to hide. ballWorld is the ball centre in world axes. */
  update(aim: AimResult | null, ballWorld: { x: number; y: number; z: number }): void
  dispose(): void
}

export function createAimOverlay(scene: Scene): AimOverlay {
  const mat = (color: number, opacity: number) =>
    new MeshBasicMaterial({ color, transparent: true, opacity, depthTest: false, depthWrite: false, side: DoubleSide })
  const lineMat = mat(0xffff50, 0.9)
  const trackMat = mat(0xffffff, 0.3)
  const fillMat = mat(0xffff50, 0.9)

  const lineGeo = new PlaneGeometry(1, 3)
  const line = new Mesh(lineGeo, lineMat)
  const track = new Mesh(new RingGeometry(RING_INNER, RING_OUTER, 48), trackMat)
  let fillGeo: BufferGeometry = new RingGeometry(RING_INNER, RING_OUTER, 2, 1, 0, 0.01)
  const fill = new Mesh(fillGeo, fillMat)
  const parts = [line, track, fill]
  for (const m of parts) { m.renderOrder = 10; m.visible = false; m.rotation.x = -Math.PI / 2; scene.add(m) }
  let lastFraction = -1

  return {
    update(aim, b) {
      const show = !!aim
      for (const m of parts) m.visible = show
      if (!aim) { lastFraction = -1; return }
      const y = b.y + 1
      track.position.set(b.x, y, b.z)
      fill.position.set(b.x, y + 0.01, b.z)
      if (Math.abs(aim.powerFraction - lastFraction) > 0.005) {
        lastFraction = aim.powerFraction
        fillGeo.dispose()
        fillGeo = new RingGeometry(RING_INNER, RING_OUTER, 48, 1, 0, Math.max(0.01, aim.powerFraction * Math.PI * 2))
        fill.geometry = fillGeo
      }
      fillMat.color.setHSL(0.17 - 0.17 * aim.powerFraction, 1, 0.6)
      lineMat.opacity = aim.valid ? 0.9 : 0.35
      const len = Math.max(0.01, aim.power * AIM_LINE_PER_POWER)
      // Laid flat by rotation.x, the plane's local y runs along world -z. Spin about world y (order YXZ) to point along dir.
      line.rotation.order = 'YXZ'
      line.rotation.set(-Math.PI / 2, Math.atan2(-aim.dir.x, -aim.dir.y), 0)
      line.scale.set(1, len / 3, 1)
      const start = RING_OUTER + len / 2
      line.position.set(b.x + aim.dir.x * start, y, b.z + aim.dir.y * start)
    },
    dispose() {
      for (const m of parts) { scene.remove(m); m.geometry.dispose() }
      lineMat.dispose(); trackMat.dispose(); fillMat.dispose()
    },
  }
}
