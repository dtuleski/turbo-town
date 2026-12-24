import { describe, expect, it, vi } from 'vitest'
import { createCopyCraftSession } from '../copycraftSession'
import type { CopyCraftSessionApi } from '../copycraftSession'
import type { CompleteGameResult } from '@/api/game'
import { readProgress, recordStars } from '@/pages/copycraft/progress'

const sub = { blocks: [{ x: 0, y: 0, z: 0, type: 'planks' }], ghostUsed: true, seconds: 42 }
const fakeResult = { id: 'g1', score: 900, copycraft: { stars: 2 } } as unknown as CompleteGameResult

function api(over: Partial<CopyCraftSessionApi> = {}): CopyCraftSessionApi {
  return {
    startGame: vi.fn().mockResolvedValue({ id: 'g1', canPlay: true }),
    completeGame: vi.fn().mockResolvedValue(fakeResult),
    ...over,
  }
}

describe('copycraft session', () => {
  it('starts once with the difficulty and reaches playing', async () => {
    const a = api()
    const s = createCopyCraftSession({ api: a, difficulty: 2 })
    await Promise.all([s.start(), s.start()])
    expect(a.startGame).toHaveBeenCalledTimes(1)
    expect(a.startGame).toHaveBeenCalledWith({ themeId: 'COPYCRAFT', difficulty: 2 })
    expect(s.getState().phase).toBe('playing')
  })

  it('classifies a refused or failed start', async () => {
    const limited = createCopyCraftSession({ api: api({ startGame: vi.fn().mockResolvedValue({ id: 'x', canPlay: false }) }), difficulty: 1 })
    await limited.start()
    expect(limited.getState()).toMatchObject({ phase: 'startFailed', startFailure: 'limit' })
    const failed = createCopyCraftSession({ api: api({ startGame: vi.fn().mockRejectedValue(new Error('boom')) }), difficulty: 1 })
    await failed.start()
    expect(failed.getState()).toMatchObject({ phase: 'startFailed', startFailure: 'failed' })
    const rl = createCopyCraftSession({ api: api({ startGame: vi.fn().mockRejectedValue(new Error('x')) }), difficulty: 1, isRateLimit: () => true })
    await rl.start()
    expect(rl.getState().startFailure).toBe('limit')
  })

  it('submits the build only and keeps the server result by identity', async () => {
    const a = api()
    const s = createCopyCraftSession({ api: a, difficulty: 1 })
    await s.start()
    await s.submit(sub)
    expect(a.completeGame).toHaveBeenCalledWith({
      gameId: 'g1', completionTime: 42, attempts: 1,
      copycraftSubmission: { build: [{ x: 0, y: 0, z: 0, type: 'planks' }], ghostUsed: true },
    })
    expect(s.getState().phase).toBe('submitted')
    expect(s.getState().result).toBe(fakeResult)
  })

  it('keeps the build for a retry after a failed submit', async () => {
    const complete = vi.fn().mockRejectedValueOnce(new Error('net')).mockResolvedValue(fakeResult)
    const s = createCopyCraftSession({ api: api({ completeGame: complete }), difficulty: 1 })
    await s.start()
    await s.submit(sub)
    expect(s.getState().phase).toBe('submitFailed')
    await s.retry()
    expect(complete).toHaveBeenCalledTimes(2)
    expect(s.getState().phase).toBe('submitted')
  })

  it('ignores a submit before the game started and a second submit', async () => {
    const a = api()
    const s = createCopyCraftSession({ api: a, difficulty: 1 })
    await s.submit(sub)
    expect(a.completeGame).not.toHaveBeenCalled()
    await s.start()
    await s.submit(sub)
    await s.submit(sub)
    expect(a.completeGame).toHaveBeenCalledTimes(1)
  })
})

describe('copycraft progress cache', () => {
  const mem = () => {
    const m = new Map<string, string>()
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }
  }
  it('keeps the best stars per level', () => {
    const st = mem()
    recordStars('easy', 2, st)
    recordStars('easy', 1, st)
    recordStars('hard', 3, st)
    expect(readProgress(st)).toEqual({ easy: 2, medium: 0, hard: 3 })
  })
  it('survives corrupt or blocked storage', () => {
    const bad = { getItem: () => '{nope', setItem: () => { throw new Error('full') } }
    expect(readProgress(bad)).toEqual({ easy: 0, medium: 0, hard: 0 })
    expect(() => recordStars('easy', 3, bad)).not.toThrow()
    expect(readProgress(null)).toEqual({ easy: 0, medium: 0, hard: 0 })
  })
})
