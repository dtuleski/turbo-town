import { copycraftCellKey } from '../shared'
import type { CopyCraftBlockType, CopyCraftCell } from '../shared'
export interface CopyCraftSubmission {
  blocks: { x: number; y: number; z: number; type: CopyCraftBlockType }[]
  ghostUsed: boolean
  seconds: number
}
/** The browser submits the build only; the server computes the score (server-authoritative). */
export function buildSubmission(
  entries: readonly { cell: CopyCraftCell; type: CopyCraftBlockType }[],
  ghostUsed: boolean,
  seconds: number
): CopyCraftSubmission {
  const blocks = [...entries]
    .sort((a, b) => {
      const ka = copycraftCellKey(a.cell), kb = copycraftCellKey(b.cell)
      return ka < kb ? -1 : ka > kb ? 1 : 0
    })
    .map(({ cell, type }) => ({ x: cell.x, y: cell.y, z: cell.z, type }))
  return { blocks, ghostUsed, seconds: Math.max(0, Math.floor(seconds)) }
}
