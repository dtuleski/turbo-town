import { COPYCRAFT_ONE_STAR_ACCURACY } from './constants';
import { copycraftCellKey } from './cells';
import {
  CopyCraftBlock,
  CopyCraftBlockType,
  CopyCraftEvaluation,
  CopyCraftLevel,
  CopyCraftStars,
  CopyCraftTier,
} from './types';

type Counts = Pick<CopyCraftEvaluation, 'correct' | 'total' | 'extra'>;

export function evaluateCopyCraftBuild(
  level: CopyCraftLevel,
  build: ReadonlyMap<string, CopyCraftBlockType> | readonly CopyCraftBlock[]
): CopyCraftEvaluation {
  const placed = new Map<string, CopyCraftBlockType>();
  if (build instanceof Map) {
    build.forEach((t, k) => placed.set(k, t));
  } else {
    (build as readonly CopyCraftBlock[]).forEach((b) => placed.set(copycraftCellKey(b), b.type));
  }
  let correct = 0;
  let wrongType = 0;
  let missing = 0;
  const blueprintKeys = new Set<string>();
  for (const b of level.blocks) {
    const key = copycraftCellKey(b);
    blueprintKeys.add(key);
    const got = placed.get(key);
    if (got === undefined) missing++;
    else if (got === b.type) correct++;
    else wrongType++;
  }
  let extra = 0;
  placed.forEach((_t, k) => {
    if (!blueprintKeys.has(k)) extra++;
  });
  const total = level.blocks.length;
  const denom = total + extra;
  return { correct, total, extra, wrongType, missing, accuracy: denom > 0 ? correct / denom : 0 };
}

const isPerfect = (e: Counts): boolean => e.total > 0 && e.correct === e.total && e.extra === 0;

/** Integer comparison avoids float error at the 60% boundary. */
const reachesOneStar = (e: Counts): boolean => {
  const denom = e.total + e.extra;
  return denom > 0 && e.correct / denom >= COPYCRAFT_ONE_STAR_ACCURACY;
};

export function copycraftStars(
  e: Counts,
  completionSeconds: number,
  targetTimeSeconds: number
): CopyCraftStars {
  if (isPerfect(e)) return completionSeconds <= targetTimeSeconds ? 3 : 2;
  return reachesOneStar(e) ? 1 : 0;
}

export function copycraftStarsFromAccuracy(
  accuracy: number,
  completionSeconds: number,
  targetTimeSeconds: number
): CopyCraftStars {
  if (!Number.isFinite(accuracy)) return 0;
  if (accuracy >= 1) return completionSeconds <= targetTimeSeconds ? 3 : 2;
  return accuracy >= COPYCRAFT_ONE_STAR_ACCURACY ? 1 : 0;
}

export function copycraftTier(e: Counts): CopyCraftTier {
  if (isPerfect(e)) return 'MASTER_BUILDER';
  return reachesOneStar(e) ? 'ALMOST_THERE' : 'KEEP_BUILDING';
}