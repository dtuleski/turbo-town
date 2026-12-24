import type { CopyCraftBlock, CopyCraftBlockType, CopyCraftReferenceView } from '../shared'
export type IsoShade = 'top' | 'left' | 'right'
export interface IsoFace { points: string; type: CopyCraftBlockType; shade: IsoShade }
export interface IsoDrawing { faces: IsoFace[]; viewBox: string }
const HW = 16
const HH = 8
const H = 16
/** Isometric faces of a blueprint in painter's order (far to near, low to high). Pure, no DOM. */
export function isometricFaces(
  blocks: readonly CopyCraftBlock[],
  view: CopyCraftReferenceView = 'front'
): IsoDrawing {
  const sign = view === 'front' ? 1 : -1
  const items = blocks.map((b) => ({ a: sign * b.x, b: sign * b.z, y: b.y, type: b.type }))
  items.sort((p, q) => p.a + p.b - (q.a + q.b) || p.y - q.y || p.a - q.a)
  const faces: IsoFace[] = []
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const it of items) {
    const ox = (it.a - it.b) * HW
    const oy = (it.a + it.b) * HH - it.y * H
    const shapes: [IsoShade, number[][]][] = [
      ['top', [[0, -H], [HW, HH - H], [0, 2 * HH - H], [-HW, HH - H]]],
      ['left', [[-HW, HH - H], [0, 2 * HH - H], [0, 2 * HH], [-HW, HH]]],
      ['right', [[HW, HH - H], [0, 2 * HH - H], [0, 2 * HH], [HW, HH]]],
    ]
    for (const [shade, pts] of shapes) {
      const abs = pts.map(([x, y]) => [ox + x, oy + y])
      for (const [x, y] of abs) {
        minX = Math.min(minX, x); maxX = Math.max(maxX, x)
        minY = Math.min(minY, y); maxY = Math.max(maxY, y)
      }
      faces.push({ points: abs.map(([x, y]) => x + ',' + y).join(' '), type: it.type, shade })
    }
  }
  if (!faces.length) return { faces, viewBox: '0 0 1 1' }
  return { faces, viewBox: [minX - 2, minY - 2, maxX - minX + 4, maxY - minY + 4].join(' ') }
}
