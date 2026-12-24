/**
 * CopyCraft - constants owned by the Game Service (unit U2).
 *
 * Rules shared with the browser (bounds, blueprints, accuracy, stars, time limits) live in
 * `packages/shared/src/copycraft` and are imported from `@memory-game/shared`. Only the score
 * weights and the payload ceiling, which the browser never needs, live here.
 */
export const COPYCRAFT_BASE_SCORE = 1200;
export const COPYCRAFT_SCORE_CAP = 6000;
/** Accuracy factor is 1.5 x accuracy below 100% and 2.0 at 100%, so perfection always wins. */
export const COPYCRAFT_ACCURACY_FACTOR_SLOPE = 1.5;
export const COPYCRAFT_PERFECT_ACCURACY_FACTOR = 2.0;
/** Speed bonus: 1 + 0.25 x (target - time) / target, clamped to 0.80..1.25 (AC22.4). */
export const COPYCRAFT_SPEED_WEIGHT = 0.25;
export const COPYCRAFT_SPEED_BONUS_MIN = 0.8;
export const COPYCRAFT_SPEED_BONUS_MAX = 1.25;
export const COPYCRAFT_DIFFICULTY_MULTIPLIERS: Readonly<Record<number, number>> = Object.freeze({
  1: 1.0,
  2: 1.5,
  3: 2.0,
});
/** Ceiling on the serialized `copycraftSubmission` (1089 entries x about 50 bytes is about 55 KB). */
export const MAX_COPYCRAFT_SUBMISSION_CHARS = 65536;
