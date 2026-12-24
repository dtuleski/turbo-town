/**
 * B2 helper - CopyCraft re-evaluation.
 *
 * Recomputes accuracy against the blueprint of the game record's difficulty with the shared
 * rules. Pure and stateless; a client-sent accuracy, stars or score is never read.
 */
import { copycraftStars, copycraftTier, evaluateCopyCraftBuild, getCopyCraftLevel } from '@memory-game/shared';
import type {
  CopyCraftBlock,
  CopyCraftEvaluation,
  CopyCraftLevel,
  CopyCraftStars,
  CopyCraftTier,
} from '@memory-game/shared';
export interface CopyCraftReevaluation {
  level: CopyCraftLevel;
  evaluation: CopyCraftEvaluation;
  stars: CopyCraftStars;
  tier: CopyCraftTier;
}
export function resolveCopyCraftLevel(difficulty: number): CopyCraftLevel | null {
  return getCopyCraftLevel(difficulty);
}
export function reevaluateCopyCraftBuild(
  level: CopyCraftLevel,
  build: readonly CopyCraftBlock[],
  completionSeconds: number
): CopyCraftReevaluation {
  const evaluation = evaluateCopyCraftBuild(level, build);
  return {
    level,
    evaluation,
    stars: copycraftStars(evaluation, completionSeconds, level.targetTimeSeconds),
    tier: copycraftTier(evaluation),
  };
}
