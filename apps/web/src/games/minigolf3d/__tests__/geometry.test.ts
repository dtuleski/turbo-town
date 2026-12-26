import { describe, it, expect } from 'vitest'
import { PHYSICS } from '../../../utils/miniGolfData'
import { getWindmillBladeWalls } from '../../../utils/miniGolfPhysics'
import { terrainHeight } from '../../../utils/miniGolfHills'
import { COURSES_3D } from '../../../utils/miniGolf3dCourses'
import {
  BALL_VISUAL_RADIUS, CUP_VISUAL_RADIUS, buildTerrainGrid, wallPlacement, windmillRotationY, ballWorldPosition,
} from '../scene/geometry'
import { surfacePixels, TEX_SIZE } from '../scene/textures'

const holes = COURSES_3D.flatMap((c) => c.holes)

describe('minigolf3d scene geometry', () => {
  it('visual radii equal the physics radii', () => {
    expect(BALL_VISUAL_RADIUS).toBe(PHYSICS.BALL_RADIUS)
    expect(CUP_VISUAL_RADIUS).toBe(PHYSICS.CUP_RADIUS)
  })

  it('terrain grid vertices follow the height field and indices are in range', () => {
    for (const hole of holes) {
      const g = buildTerrainGrid(hole)
      const verts = (g.cols + 1) * (g.rows + 1)
      expect(g.positions.length).toBe(verts * 3)
      for (let v = 0; v < verts; v += 7) {
        const x = g.positions[v * 3], y = g.positions[v * 3 + 1], z = g.positions[v * 3 + 2]
        expect(y).toBeCloseTo(terrainHeight(hole, x, z), 4)
      }
      expect(Math.max(...g.indices)).toBeLessThan(verts)
    }
  })

  it('terrain triangles face up', () => {
    const g = buildTerrainGrid(holes[0], 100)
    const [a, b, c] = [g.indices[0], g.indices[1], g.indices[2]].map((i) => [g.positions[i * 3], g.positions[i * 3 + 2]])
    const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    // x-z winding: positive cross here means the normal (z-x order) points to +y.
    expect(cross).toBeLessThan(0)
  })

  it('ball rests on the terrain', () => {
    const hole = holes.find((h) => h.hills?.length)!
    const p = ballWorldPosition(hole, hole.ball.x, hole.ball.y)
    expect(p.y).toBeCloseTo(terrainHeight(hole, hole.ball.x, hole.ball.y) + PHYSICS.BALL_RADIUS)
    expect(p.z).toBe(hole.ball.y)
  })

  it('wall placement matches wall length and midpoint', () => {
    const hole = holes[0]
    for (const w of hole.walls) {
      const p = wallPlacement(hole, w)
      expect(p.length).toBeCloseTo(Math.hypot(w.end.x - w.start.x, w.end.y - w.start.y))
      expect(p.x).toBeCloseTo((w.start.x + w.end.x) / 2)
      expect(p.z).toBeCloseTo((w.start.y + w.end.y) / 2)
    }
  })

  it('windmill blade rotation matches the physics blade direction', () => {
    const obs = { type: 'windmill' as const, x: 0, y: 0, radius: 40, speed: 2 }
    for (const t of [0, 500, 1234, 9000]) {
      const blade = getWindmillBladeWalls(obs, t)[0].end
      const rot = windmillRotationY(t, obs.speed)
      // three rotation.y maps local +x to (cos r, 0, -sin r)
      expect(Math.cos(rot) * 40).toBeCloseTo(blade.x)
      expect(-Math.sin(rot) * 40).toBeCloseTo(blade.y)
    }
  })

  it('procedural textures are deterministic RGBA buffers', () => {
    for (const k of ['grass', 'sand', 'water', 'brick'] as const) {
      const a = surfacePixels(k)
      expect(a.length).toBe(TEX_SIZE * TEX_SIZE * 4)
      expect(Array.from(a)).toEqual(Array.from(surfacePixels(k)))
    }
  })
})

