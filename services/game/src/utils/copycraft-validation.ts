/**
 * B3 - CopyCraft submission validator.
 *
 * Bounded validation of an untrusted `copycraftSubmission` before any processing. Never throws:
 * it returns a discriminated result carrying only the failing stage, which is logged and never
 * shown to the player (SECURITY-05, SECURITY-09, SECURITY-15).
 */
import {
  COPYCRAFT_ELAPSED_TOLERANCE_SECONDS,
  COPYCRAFT_MAX_COMPLETION_SECONDS,
  COPYCRAFT_MIN_SECONDS_PER_BLOCK,
  parseCopyCraftBuild,
} from '@memory-game/shared';
import type { CopyCraftBlock, CopyCraftLevel } from '@memory-game/shared';
import { MAX_COPYCRAFT_SUBMISSION_CHARS } from './copycraft';
export interface ValidatedCopyCraftSubmission {
  build: CopyCraftBlock[];
  ghostUsed: boolean;
  completionTime: number;
}
export type CopyCraftRejectStage = 'shape' | 'build' | 'ghost' | 'time';
export type CopyCraftValidationResult =
  | { ok: true; value: ValidatedCopyCraftSubmission }
  | { ok: false; stage: CopyCraftRejectStage; blockCount?: number };
export function validateCopyCraftSubmission(
  raw: unknown,
  completionTime: unknown,
  level: CopyCraftLevel,
  serverElapsedSeconds: number
): CopyCraftValidationResult {
  try {
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
      return { ok: false, stage: 'shape' };
    }
    const submission = raw as Record<string, unknown>;
    const keys = Object.keys(submission);
    if (keys.length !== 2 || !keys.includes('build') || !keys.includes('ghostUsed')) {
      return { ok: false, stage: 'shape' };
    }
    // Cheap length test first: an oversized array is refused before it is stringified.
    const blockCount = Array.isArray(submission.build) ? submission.build.length : undefined;
    if (typeof submission.ghostUsed !== 'boolean') {
      return { ok: false, stage: 'shape', blockCount };
    }
    if (blockCount !== undefined && blockCount > 1089) {
      return { ok: false, stage: 'build', blockCount };
    }
    if (JSON.stringify(raw).length > MAX_COPYCRAFT_SUBMISSION_CHARS) {
      return { ok: false, stage: 'shape', blockCount };
    }
    const parsed = parseCopyCraftBuild(submission.build);
    if (!parsed.ok) {
      return { ok: false, stage: 'build', blockCount };
    }
    for (const entry of submission.build as Record<string, unknown>[]) {
      if (Object.keys(entry).length !== 4) {
        return { ok: false, stage: 'build', blockCount };
      }
    }
    if (submission.ghostUsed && level.ghost === 'UNAVAILABLE') {
      return { ok: false, stage: 'ghost', blockCount };
    }
    const minTime = Math.max(
      2 * level.difficulty,
      Math.ceil(parsed.build.length * COPYCRAFT_MIN_SECONDS_PER_BLOCK)
    );
    if (
      typeof completionTime !== 'number' ||
      !Number.isFinite(completionTime) ||
      completionTime < minTime ||
      completionTime > COPYCRAFT_MAX_COMPLETION_SECONDS ||
      completionTime > serverElapsedSeconds + COPYCRAFT_ELAPSED_TOLERANCE_SECONDS
    ) {
      return { ok: false, stage: 'time', blockCount };
    }
    return {
      ok: true,
      value: { build: parsed.build, ghostUsed: submission.ghostUsed, completionTime },
    };
  } catch {
    return { ok: false, stage: 'shape' };
  }
}
