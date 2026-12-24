import { COPYCRAFT_BLOCK_TYPES, COPYCRAFT_BOUNDS as B, COPYCRAFT_MAX_BUILD_BLOCKS } from './constants';
import { copycraftCellKey, copycraftInBounds } from './cells';
import { CopyCraftBlock, CopyCraftBlockType, CopyCraftLevel } from './types';

export type CopyCraftBuildParse =
  | { ok: true; build: CopyCraftBlock[] }
  | {
      ok: false;
      reason:
        | 'NOT_ARRAY'
        | 'EMPTY'
        | 'TOO_MANY'
        | 'BAD_ENTRY'
        | 'OUT_OF_BOUNDS'
        | 'BAD_TYPE'
        | 'DUPLICATE';
    };

/** Strict parse of an untrusted build. Unknown keys are stripped; -0 is normalised. */
export function parseCopyCraftBuild(value: unknown): CopyCraftBuildParse {
  if (!Array.isArray(value)) return { ok: false, reason: 'NOT_ARRAY' };
  if (value.length === 0) return { ok: false, reason: 'EMPTY' };
  if (value.length > COPYCRAFT_MAX_BUILD_BLOCKS) return { ok: false, reason: 'TOO_MANY' };
  const seen = new Set<string>();
  const build: CopyCraftBlock[] = [];
  for (const entry of value as unknown[]) {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
      return { ok: false, reason: 'BAD_ENTRY' };
    }
    const e = entry as Record<string, unknown>;
    if (!Number.isInteger(e.x) || !Number.isInteger(e.y) || !Number.isInteger(e.z)) {
      return { ok: false, reason: 'BAD_ENTRY' };
    }
    if (typeof e.type !== 'string' || !(COPYCRAFT_BLOCK_TYPES as readonly string[]).includes(e.type)) {
      return { ok: false, reason: 'BAD_TYPE' };
    }
    const cell = { x: (e.x as number) + 0, y: (e.y as number) + 0, z: (e.z as number) + 0 };
    if (!copycraftInBounds(cell)) return { ok: false, reason: 'OUT_OF_BOUNDS' };
    const key = copycraftCellKey(cell);
    if (seen.has(key)) return { ok: false, reason: 'DUPLICATE' };
    seen.add(key);
    build.push({ ...cell, type: e.type as CopyCraftBlockType });
  }
  return { ok: true, build };
}

export interface CopyCraftBlueprintIssue {
  levelId: string;
  rule: string;
}

/** Blueprint rules of FR-CC-2 / AC2.1. An empty result means the levels are valid. */
export function findCopyCraftBlueprintIssues(
  levels: readonly CopyCraftLevel[]
): CopyCraftBlueprintIssue[] {
  const issues: CopyCraftBlueprintIssue[] = [];
  const add = (levelId: string, rule: string) => issues.push({ levelId, rule });
  for (const level of levels) {
    const seen = new Set<string>();
    for (const b of level.blocks) {
      if (
        !Number.isInteger(b.x) || !Number.isInteger(b.y) || !Number.isInteger(b.z) ||
        b.x < B.minX || b.x > B.maxX || b.z < B.minZ || b.z > B.maxZ || b.y < B.minY || b.y > B.maxY
      ) {
        add(level.id, 'OUT_OF_BOUNDS');
      }
      if (!(COPYCRAFT_BLOCK_TYPES as readonly string[]).includes(b.type)) add(level.id, 'BAD_TYPE');
      const key = copycraftCellKey(b);
      if (seen.has(key)) add(level.id, 'DUPLICATE_POSITION');
      seen.add(key);
    }
    if (level.id === 'medium' && new Set(level.blocks.map((b) => b.type)).size !== COPYCRAFT_BLOCK_TYPES.length) {
      add(level.id, 'MEDIUM_MUST_USE_ALL_TYPES');
    }
  }
  for (let i = 1; i < levels.length; i++) {
    const prev = levels[i - 1] as CopyCraftLevel;
    const cur = levels[i] as CopyCraftLevel;
    if (cur.blocks.length <= prev.blocks.length) add(cur.id, 'BLOCK_COUNT_NOT_INCREASING');
    if (cur.targetTimeSeconds <= prev.targetTimeSeconds) add(cur.id, 'TARGET_TIME_NOT_INCREASING');
  }
  if (levels.map((l) => l.difficulty).join(',') !== '1,2,3') add('all', 'DIFFICULTIES_NOT_1_2_3');
  return issues;
}