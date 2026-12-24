/** mm:ss text for whole seconds (minutes grow past 99 when needed). */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0))
  const mm = Math.floor(s / 60)
  return String(mm).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')
}
/** Whole elapsed seconds between two wall-clock readings in ms; never negative. */
export function elapsedSeconds(startMs: number, nowMs: number): number {
  return Math.max(0, Math.floor((nowMs - startMs) / 1000))
}
