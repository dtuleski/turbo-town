import {
  copycraftBreakTarget,
  copycraftCellKey,
  copycraftParseCellKey,
  copycraftPlaceTarget,
  evaluateCopyCraftBuild,
} from '../shared'
import type {
  CopyCraftBlockType,
  CopyCraftCell,
  CopyCraftEvaluation,
  CopyCraftHit,
  CopyCraftLevel,
} from '../shared'

export type BuildChange =
  | { kind: 'place'; cell: CopyCraftCell; type: CopyCraftBlockType }
  | { kind: 'remove'; cell: CopyCraftCell }
  | { kind: 'reset' }

/** The player's build as Map<"x,y,z", type> with change events. Pure, no DOM or WebGL. */
export function createBuildStore(level: CopyCraftLevel) {
  const blocks = new Map<string, CopyCraftBlockType>()
  const listeners = new Set<(c: BuildChange) => void>()
  const emit = (c: BuildChange) => listeners.forEach((l) => l(c))
  const occupied = () => new Set(blocks.keys())

  return {
    /** Place a block for a pick. Returns the cell placed, or null when rejected. */
    place(hit: CopyCraftHit, type: CopyCraftBlockType): CopyCraftCell | null {
      const cell = copycraftPlaceTarget(hit, occupied())
      if (!cell) return null
      blocks.set(copycraftCellKey(cell), type)
      emit({ kind: 'place', cell, type })
      return cell
    },
    /** Remove the block under a pick. Returns the cell removed, or null. */
    remove(hit: CopyCraftHit): CopyCraftCell | null {
      const cell = copycraftBreakTarget(hit, occupied())
      if (!cell) return null
      blocks.delete(copycraftCellKey(cell))
      emit({ kind: 'remove', cell })
      return cell
    },
    reset(): void {
      blocks.clear()
      emit({ kind: 'reset' })
    },
    has: (cell: CopyCraftCell) => blocks.has(copycraftCellKey(cell)),
    size: () => blocks.size,
    entries(): { cell: CopyCraftCell; type: CopyCraftBlockType }[] {
      const out: { cell: CopyCraftCell; type: CopyCraftBlockType }[] = []
      blocks.forEach((type, key) => {
        const cell = copycraftParseCellKey(key)
        if (cell) out.push({ cell, type })
      })
      return out
    },
    evaluation(): CopyCraftEvaluation {
      return evaluateCopyCraftBuild(level, blocks)
    },
    subscribe(l: (c: BuildChange) => void): () => void {
      listeners.add(l)
      return () => listeners.delete(l)
    },
  }
}
export type BuildStore = ReturnType<typeof createBuildStore>
