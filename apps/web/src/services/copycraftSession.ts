// CopyCraft session (P3). React-free: the API is injected, so the lifecycle is testable with a fake.
//
// The browser sends the build only. The score, stars and tier come from the server and are
// kept by identity; this module computes none of them. Server error text is never stored.
import type { CompleteGameInput, CompleteGameResult } from '@/api/game'

export const COPYCRAFT_THEME_ID = 'COPYCRAFT'

export interface CopyCraftSubmissionLike {
  blocks: readonly { x: number; y: number; z: number; type: string }[]
  ghostUsed: boolean
  seconds: number
}

export interface CopyCraftSessionApi {
  startGame(input: { themeId: string; difficulty: number }): Promise<{ id: string; canPlay: boolean }>
  completeGame(input: CompleteGameInput): Promise<CompleteGameResult>
}

export type CopyCraftPhase = 'idle' | 'starting' | 'playing' | 'submitting' | 'submitted' | 'submitFailed' | 'startFailed'

export interface CopyCraftSessionState {
  phase: CopyCraftPhase
  gameId: string | null
  /** 'limit' when the server refused the start for rate limit, otherwise 'failed'. */
  startFailure: 'limit' | 'failed' | null
  result: CompleteGameResult | null
}

export interface CopyCraftSession {
  getState(): CopyCraftSessionState
  subscribe(listener: () => void): () => void
  start(): Promise<void>
  submit(s: CopyCraftSubmissionLike): Promise<void>
  /** Resubmits the build that failed, so nothing the player built is lost. */
  retry(): Promise<void>
}

export interface CopyCraftSessionDeps {
  api: CopyCraftSessionApi
  difficulty: number
  /** Marks an error from startGame as a rate-limit refusal. */
  isRateLimit?: (e: unknown) => boolean
}

const INITIAL: CopyCraftSessionState = { phase: 'idle', gameId: null, startFailure: null, result: null }

export function createCopyCraftSession(deps: CopyCraftSessionDeps): CopyCraftSession {
  let state = INITIAL
  let startPromise: Promise<void> | null = null
  let pending: CopyCraftSubmissionLike | null = null
  const listeners = new Set<() => void>()
  const set = (patch: Partial<CopyCraftSessionState>) => {
    state = { ...state, ...patch }
    listeners.forEach((l) => l())
  }

  const start = (): Promise<void> => {
    if (startPromise) return startPromise
    set({ phase: 'starting' })
    startPromise = (async () => {
      try {
        const g = await deps.api.startGame({ themeId: COPYCRAFT_THEME_ID, difficulty: deps.difficulty })
        if (!g || !g.id || g.canPlay === false) set({ phase: 'startFailed', startFailure: 'limit' })
        else set({ phase: 'playing', gameId: g.id })
      } catch (e) {
        set({ phase: 'startFailed', startFailure: deps.isRateLimit?.(e) ? 'limit' : 'failed' })
      }
    })()
    return startPromise
  }

  const send = async (s: CopyCraftSubmissionLike): Promise<void> => {
    if (!state.gameId || state.phase === 'submitting' || state.phase === 'submitted') return
    pending = s
    set({ phase: 'submitting' })
    try {
      const result = await deps.api.completeGame({
        gameId: state.gameId,
        completionTime: s.seconds,
        attempts: 1,
        copycraftSubmission: { build: s.blocks.map((b) => ({ x: b.x, y: b.y, z: b.z, type: b.type })), ghostUsed: s.ghostUsed },
      })
      pending = null
      set({ phase: 'submitted', result })
    } catch {
      set({ phase: 'submitFailed' })
    }
  }

  return {
    getState: () => state,
    subscribe: (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    start,
    submit: send,
    retry: async () => {
      if (state.phase === 'submitFailed' && pending) await send(pending)
    },
  }
}
