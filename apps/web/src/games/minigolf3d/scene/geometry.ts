// Pure scene geometry helpers (no WebGL). World mapping: 2D (x, y) -> three (x, z); height -> y.
// One world unit equals one 2D physics unit, so visual radii are the physics radii.
import { PHYSICS, type Wall } from '../../../utils/miniGolfData'
import { terrainHeight, type HillHole } from '../../../utils/miniGolfHills'

export const BALL_VISUAL_RADIUS = PHYSICS.BALL_RADIUS
export const CUP_VISUAL_RADIUS = PHYSICS.CUP_RADIUS
export const WALL_HEIGHT = 12
export const WALL_THICKNESS = 4
export const TERRAIN_CELL = 10

export interface TerrainGrid {
  cols: number
  rows: number
  /** x, y(height), z per vertex, row-major. */
  positions: Float32Array
  uvs: Float32Array
  indices: Uint32Array
}

/** Height-field grid over the whole hole rectangle, vertices every TERRAIN_CELL units (at most). */
export function buildTerrainGrid(hole: HillHole, cell: number = TERRAIN_CELL): TerrainGrid {
  const cols = Math.max(1, Math.ceil(hole.width / cell))
  const rows = Math.max(1, Math.ceil(hole.height / cell))
  const positions = new Float32Array((cols + 1) * (rows + 1) * 3)
  const uvs = new Float32Array((cols + 1) * (rows + 1) * 2)
  let p = 0
  let t = 0
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      const x = (c / cols) * hole.width
      const z = (r / rows) * hole.height
      positions[p++] = x
      positions[p++] = terrainHeight(hole, x, z)
      positions[p++] = z
      uvs[t++] = (c / cols) * (hole.width / 40)
      uvs[t++] = (r / rows) * (hole.height / 40)
    }
  }
  const indices = new Uint32Array(cols * rows * 6)
  let i = 0
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c
      const b = a + 1
      const d = a + cols + 1
      const e = d + 1
      // Counter-clockwise seen from +y so normals point up.
      indices[i++] = a; indices[i++] = d; indices[i++] = b
      indices[i++] = b; indices[i++] = d; indices[i++] = e
    }
  }
  return { cols, rows, positions, uvs, indices }
}

export interface WallPlacement {
  x: number
  /** Centre height (base sits on the highest terrain under the wall). */
  y: number
  z: number
  length: number
  /** Rotation about the y axis. */
  rotY: number
}

/** Box placement for a wall segment: length along local x, thickness along local z. */
export function wallPlacement(hole: HillHole, wall: Wall): WallPlacement {
  const dx = wall.end.x - wall.start.x
  const dy = wall.end.y - wall.start.y
  const len = Math.hypot(dx, dy)
  let base = 0
  for (let s = 0; s <= 8; s++) {
    const f = s / 8
    base = Math.max(base, terrainHeight(hole, wall.start.x + dx * f, wall.start.y + dy * f))
  }
  return {
    x: wall.start.x + dx / 2,
    y: base + WALL_HEIGHT / 2,
    z: wall.start.y + dy / 2,
    length: len,
    rotY: -Math.atan2(dy, dx),
  }
}

/** Windmill blade angle (radians), the same formula as getWindmillBladeWalls in the physics. */
export function windmillAngle(simTimeMs: number, speed: number | undefined): number {
  return (simTimeMs * (speed || 2) * 0.001) % (Math.PI * 2)
}

/** Rotation.y for a group whose blade points along local +x, so it lines up with the physics blade. */
export function windmillRotationY(simTimeMs: number, speed: number | undefined): number {
  return -windmillAngle(simTimeMs, speed)
}

/** Ball centre in world coordinates: resting on the terrain. */
export function ballWorldPosition(hole: HillHole, x: number, y: number): { x: number; y: number; z: number } {
  return { x, y: terrainHeight(hole, x, y) + BALL_VISUAL_RADIUS, z: y }
}
