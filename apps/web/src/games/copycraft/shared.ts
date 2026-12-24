// CopyCraft shared funnel. The ONLY web module that names packages/shared/src/copycraft.
// Per-file relative imports (same pattern as utils/questShared.ts). Imported only by lazy chunks.
export type {
  CopyCraftBlockType,
  CopyCraftCell,
  CopyCraftBlock,
  CopyCraftLevel,
  CopyCraftHit,
  CopyCraftEvaluation,
  CopyCraftGhostPolicy,
  CopyCraftReferenceView,
  CopyCraftStars,
} from '../../../../../packages/shared/src/copycraft/types'
export {
  COPYCRAFT_BLOCK_TYPES,
  COPYCRAFT_BOUNDS,
} from '../../../../../packages/shared/src/copycraft/constants'
export {
  COPYCRAFT_LEVELS,
  getCopyCraftLevel,
} from '../../../../../packages/shared/src/copycraft/blueprints'
export {
  copycraftCellKey,
  copycraftParseCellKey,
  copycraftInBounds,
} from '../../../../../packages/shared/src/copycraft/cells'
export {
  copycraftPlaceTarget,
  copycraftBreakTarget,
} from '../../../../../packages/shared/src/copycraft/placement'
export { evaluateCopyCraftBuild } from '../../../../../packages/shared/src/copycraft/evaluate'
export { copycraftStars, copycraftTier } from '../../../../../packages/shared/src/copycraft/evaluate'
