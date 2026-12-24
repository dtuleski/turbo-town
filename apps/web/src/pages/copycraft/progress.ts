// G10 progress cache: best stars per level in this browser only. The server stays the source of
// truth for scores; this only drives the stars shown on the setup page. Never throws.
export const COPYCRAFT_LEVEL_IDS = ['easy', 'medium', 'hard'] as const
export type CopyCraftLevelId = (typeof COPYCRAFT_LEVEL_IDS)[number]
export type CopyCraftProgress = Record<CopyCraftLevelId, number>

const KEY = 'copycraft.progress.v1'

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

const empty = (): CopyCraftProgress => ({ easy: 0, medium: 0, hard: 0 })
const clamp = (n: unknown): number => (typeof n === 'number' && Number.isInteger(n) ? Math.min(3, Math.max(0, n)) : 0)

function defaultStorage(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

export function readProgress(storage: StorageLike | null = defaultStorage()): CopyCraftProgress {
  try {
    const raw = storage?.getItem(KEY)
    if (!raw) return empty()
    const o = JSON.parse(raw) as Record<string, unknown>
    return { easy: clamp(o?.easy), medium: clamp(o?.medium), hard: clamp(o?.hard) }
  } catch {
    return empty()
  }
}

/** Keeps the best stars per level; returns the stored progress. */
export function recordStars(level: CopyCraftLevelId, stars: number, storage: StorageLike | null = defaultStorage()): CopyCraftProgress {
  const p = readProgress(storage)
  p[level] = Math.max(p[level], clamp(stars))
  try {
    storage?.setItem(KEY, JSON.stringify(p))
  } catch {
    // Storage full or blocked: the stars simply are not cached.
  }
  return p
}
