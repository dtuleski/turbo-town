import type { CopyCraftBlock, CopyCraftBlockType } from '../shared'
export interface LayerGrid {
  y: number
  minX: number
  minZ: number
  /** rows[z - minZ][x - minX], null for an empty cell. Door side (max z) is the last row. */
  rows: (CopyCraftBlockType | null)[][]
}
/** One top-down grid per y layer over the blueprint's bounding box, lowest layer first. */
export function layerGrids(blocks: readonly CopyCraftBlock[]): LayerGrid[] {
  if (!blocks.length) return []
  const xs = blocks.map((b) => b.x), zs = blocks.map((b) => b.z), ys = blocks.map((b) => b.y)
  const minX = Math.min(...xs), maxX = Math.max(...xs)
  const minZ = Math.min(...zs), maxZ = Math.max(...zs)
  const out: LayerGrid[] = []
  for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
    const rows: (CopyCraftBlockType | null)[][] = []
    for (let z = minZ; z <= maxZ; z++) rows.push(new Array(maxX - minX + 1).fill(null))
    for (const b of blocks) if (b.y === y) rows[b.z - minZ][b.x - minX] = b.type
    out.push({ y, minX, minZ, rows })
  }
  return out
}
/** One-letter pattern mark so a block can be read without colour (AC17.1). */
export const BLOCK_MARK: Readonly<Record<CopyCraftBlockType, string>> = Object.freeze({
  planks: 'P', log: 'L', cobble: 'C', roof: 'R', glass: 'G', door: 'D',
})
