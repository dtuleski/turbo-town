import { describe, it, expect } from 'vitest'
import { PLAY_3D_KEY, readPlay3d, writePlay3d, shouldUse3d } from '../miniGolfRollout'

describe('Mini Golf 3D rollout', () => {
  it('defaults to off and persists the toggle', () => {
    const store = new Map<string, string>()
    const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) }
    expect(readPlay3d(storage)).toBe(false)
    writePlay3d(true, storage)
    expect(store.get(PLAY_3D_KEY)).toBe('1')
    expect(readPlay3d(storage)).toBe(true)
    writePlay3d(false, storage)
    expect(readPlay3d(storage)).toBe(false)
  })

  it('uses 3D only when asked and WebGL 2 works; Quest and Daily links (no param) stay 2D', () => {
    expect(shouldUse3d(new URLSearchParams('difficulty=easy&view=3d'), () => true)).toBe(true)
    expect(shouldUse3d(new URLSearchParams('difficulty=easy&view=3d'), () => false)).toBe(false)
    expect(shouldUse3d(new URLSearchParams('difficulty=easy'), () => true)).toBe(false)
  })
})
