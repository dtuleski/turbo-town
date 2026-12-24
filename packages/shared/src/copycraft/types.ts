/** CopyCraft shared types. Pure data, no DOM or three.js. */
export type CopyCraftBlockType = 'planks' | 'log' | 'cobble' | 'roof' | 'glass' | 'door';
export type CopyCraftDifficulty = 1 | 2 | 3;
export type CopyCraftGhostPolicy = 'ON_BY_DEFAULT' | 'OFF_BY_DEFAULT' | 'UNAVAILABLE';
export type CopyCraftReferenceView = 'front' | 'back';
export type CopyCraftTier = 'MASTER_BUILDER' | 'ALMOST_THERE' | 'KEEP_BUILDING';
export type CopyCraftStars = 0 | 1 | 2 | 3;

export interface CopyCraftCell {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface CopyCraftBlock extends CopyCraftCell {
  readonly type: CopyCraftBlockType;
}

export interface CopyCraftLevel {
  readonly id: 'easy' | 'medium' | 'hard';
  readonly difficulty: CopyCraftDifficulty;
  readonly nameKey: string;
  readonly blocks: readonly CopyCraftBlock[];
  readonly targetTimeSeconds: number;
  readonly ghost: CopyCraftGhostPolicy;
  /** 1 on Easy and Hard, 0.85 on Medium. */
  readonly ghostScoreFactor: number;
  readonly referenceViews: readonly CopyCraftReferenceView[];
  /** Orbit target height for this build. */
  readonly cameraTargetY: number;
}

export type CopyCraftHit =
  | { readonly kind: 'ground'; readonly x: number; readonly z: number }
  | { readonly kind: 'block'; readonly cell: CopyCraftCell; readonly normal: CopyCraftCell };

export interface CopyCraftEvaluation {
  /** Positions with matching type. */
  readonly correct: number;
  /** Blueprint blocks. */
  readonly total: number;
  /** Placed blocks at positions outside the blueprint. */
  readonly extra: number;
  /** Blueprint positions holding another type. */
  readonly wrongType: number;
  /** Blueprint positions with no block. */
  readonly missing: number;
  /** correct / (total + extra), 0 when the denominator is 0. */
  readonly accuracy: number;
}