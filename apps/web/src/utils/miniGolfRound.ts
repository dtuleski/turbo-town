// Mini-Golf round logic: pure helpers, no React or canvas.
// Extracted from MiniGolfGamePage without behavior change.

/** A shot costs one stroke. Apply to the hole count and the round total alike. */
export function addStroke(strokes: number): number {
  return strokes + 1
}

/** Water rule: a ball that stops in water costs one extra stroke and goes back to the tee. */
export const WATER_PENALTY_STROKES = 1

export function applyWaterPenalty(strokes: number): number {
  return strokes + WATER_PENALTY_STROKES
}
/** The hole ends without a sink once the stroke limit is reached. */
export function hasReachedMaxStrokes(currentStrokes: number, maxStrokes: number): boolean {
  return currentStrokes >= maxStrokes
}

/**
 * Round accuracy in 0..1. Par is 1, the stroke limit on every hole is 0,
 * squared so bad play is punished harder.
 */
export function computeAccuracy(args: {
  totalStrokes: number
  totalPar: number
  holes: number
  maxStrokesPerHole: number
}): number {
  const maxTotal = args.holes * args.maxStrokesPerHole
  const rawRatio = Math.max(0, Math.min(1, (maxTotal - args.totalStrokes) / (maxTotal - args.totalPar)))
  return rawRatio * rawRatio
}

/** Score sent to the backend: accuracy as correctAnswers out of 100. */
export function encodeAccuracy(accuracy: number): { correctAnswers: number; totalQuestions: number } {
  return { correctAnswers: Math.round(accuracy * 100), totalQuestions: 100 }
}
