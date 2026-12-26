// Mini-Golf fixed-step simulation wrapper: pure, no React or canvas.
// physicsTick was tuned per rendered frame at 60 Hz, so on a 120 Hz display
// the ball and windmills ran twice as fast. The stepper turns any frame rate
// into whole 1/60 s steps and owns the simulation clock windmills read.

/** Simulation step length in milliseconds (60 Hz). */
export const FIXED_STEP_MS = 1000 / 60
/** Longest frame delta accepted. Longer gaps (hidden tab) are clamped. */
export const MAX_FRAME_MS = 250

export interface FixedStepper {
  /**
   * Add a frame delta (ms) and run `step` once per whole 1/60 s step owed.
   * `step` receives the simulation time (ms) after that step and may return
   * false to stop calling it this frame. Remaining owed time is still consumed (the
   * clock advances) so no backlog builds. Returns the number of step calls.
   */
  advance(frameDeltaMs: number, step: (simTimeMs: number) => boolean | void): number
  /** Simulation clock in ms. Advances only by whole steps. */
  readonly time: number
  /** Unconsumed time in ms, always below one step. */
  readonly accumulator: number
  reset(): void
}

export function createFixedStepper(stepMs: number = FIXED_STEP_MS): FixedStepper {
  let acc = 0
  let clock = 0
  return {
    advance(frameDeltaMs, step) {
      if (!(frameDeltaMs > 0)) return 0
      acc += Math.min(frameDeltaMs, MAX_FRAME_MS)
      let n = 0
      let stopped = false
      // Small epsilon so 2 x 8.333 ms frames still yield one step.
      while (acc >= stepMs - 1e-9) {
        acc -= stepMs
        clock += stepMs
        if (stopped) continue
        n++
        if (step(clock) === false) stopped = true
      }
      if (acc < 0) acc = 0
      return n
    },
    get time() { return clock },
    get accumulator() { return acc },
    reset() { acc = 0; clock = 0 },
  }
}

/** Small seeded PRNG (mulberry32). Same seed gives the same sequence. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Fixed speckle positions inside a rectangle, so sand does not flicker per frame. */
export function sandSpeckles(
  x: number, y: number, width: number, height: number, count = 12,
): { x: number; y: number }[] {
  const rand = seededRandom(Math.round(x * 31 + y * 17 + width * 7 + height * 3))
  const out: { x: number; y: number }[] = []
  for (let i = 0; i < count; i++) out.push({ x: x + rand() * width, y: y + rand() * height })
  return out
}
