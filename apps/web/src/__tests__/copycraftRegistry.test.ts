import { describe, expect, it } from 'vitest'
import en from '../locales/en.json'
import es from '../locales/es.json'
import pt from '../locales/pt.json'
import { GAME_BLOCK_KEYS, GAME_TEXT_KEYS } from '../pages/copycraft/copycraftText'

// Sources are read through Vite's raw glob (apps/web has no @types/node).
const RAW = import.meta.glob<string>(
  [
    '../config/constants.ts',
    '../App.tsx',
    '../pages/hub/GameHubPage.tsx',
    '../components/hub/GameTile.tsx',
    '../api/leaderboard.ts',
    '../components/leaderboard/GameTypeFilter.tsx',
    '../components/dashboard/RecentImprovements.tsx',
    '../pages/admin/AdminDashboard.tsx',
    '../pages/dashboard/HistoryPage.tsx',
    '../pages/dashboard/AchievementsPage.tsx',
    '../pages/dashboard/StatisticsPage.tsx',
    '../../../../packages/shared/src/constants/paid-games.ts',
    '../pages/copycraft/*.{ts,tsx}',
    '../games/copycraft/**/*.{ts,tsx,css}',
    '../services/copycraftSession.ts',
  ],
  { query: '?raw', import: 'default', eager: true },
)
const src = (suffix: string): string => {
  const hit = Object.entries(RAW).find(([k]) => k.endsWith(suffix))
  if (!hit) throw new Error(`source not found: ${suffix}`)
  return hit[1]
}

describe('CopyCraft registries', () => {
  it.each([
    ['api/leaderboard.ts', "COPYCRAFT = 'COPYCRAFT'"],
    ['components/leaderboard/GameTypeFilter.tsx', 'GameType.COPYCRAFT'],
    ['components/dashboard/RecentImprovements.tsx', '[GameType.COPYCRAFT]'],
    ['pages/admin/AdminDashboard.tsx', "COPYCRAFT: 'CopyCraft'"],
    ['pages/dashboard/HistoryPage.tsx', 'COPYCRAFT:'],
    ['pages/dashboard/AchievementsPage.tsx', 'COPYCRAFT:'],
    ['pages/dashboard/StatisticsPage.tsx', 'COPYCRAFT:'],
    ['config/constants.ts', "COPYCRAFT_SETUP: '/copycraft/setup'"],
  ])('%s lists CopyCraft', (file, needle) => {
    expect(src(file)).toContain(needle)
  })

  it('routes are lazy', () => {
    const app = src('/App.tsx')
    expect(app).toMatch(/const CopyCraftGamePage = lazy\(/)
    expect(app).toMatch(/const CopyCraftSetupPage = lazy\(/)
    expect(app).not.toMatch(/^import CopyCraft(Game|Setup)Page /m)
  })

  it('is free: not in the filter map, premium list or paid themes (Q4, Q19)', () => {
    expect(src('pages/hub/GameHubPage.tsx')).not.toMatch(/copycraft/i)
    expect(src('components/hub/GameTile.tsx')).not.toMatch(/copycraft/i)
    expect(src('constants/paid-games.ts')).not.toMatch(/copycraft/i)
  })
})

describe('CopyCraft IP safety', () => {
  const files = Object.entries(RAW).filter(([k]) => /copycraft/i.test(k))
  it('finds the CopyCraft sources', () => expect(files.length).toBeGreaterThan(10))
  it('names no third-party brand, font kit or icon kit in code', () => {
    for (const [k, v] of files) {
      expect(v, k).not.toMatch(/minecraft|mojang|font-?awesome|fontawesome|\bInter\b/i)
    }
  })
  it('names no brand in any locale copy', () => {
    for (const l of [en, es, pt]) expect(JSON.stringify(l.copycraft)).not.toMatch(/minecraft|mojang/i)
  })
})

describe('CopyCraft locales', () => {
  const flat = (o: unknown, p = ''): string[] =>
    Object.entries(o as Record<string, unknown>).flatMap(([k, v]) =>
      v && typeof v === 'object' ? flat(v, `${p}${k}.`) : [`${p}${k}`],
    )
  it.each([['en', en], ['es', es], ['pt', pt]])('%s has hub tile keys games.copycraft', (_n, l) => {
    const g = (l as unknown as { games: Record<string, Record<string, string>> }).games.copycraft
    for (const k of ['title', 'description', 'category']) expect(g[k]).toBeTruthy()
  })
  const enKeys = flat(en.copycraft).sort()
  it.each([['es', es], ['pt', pt]])('%s has every en key with a non-empty string', (_n, l) => {
    expect(flat(l.copycraft).sort()).toEqual(enKeys)
    const walk = (o: unknown): void => {
      for (const v of Object.values(o as Record<string, unknown>)) {
        if (v && typeof v === 'object') walk(v)
        else expect(typeof v === 'string' && v.trim().length > 0).toBe(true)
      }
    }
    walk(l.copycraft)
  })
  it('covers every game text key and block name', () => {
    const g = en.copycraft.game as Record<string, unknown>
    for (const k of GAME_TEXT_KEYS) expect(typeof g[k], k).toBe('string')
    for (const k of GAME_BLOCK_KEYS) expect(typeof (g.blocks as Record<string, unknown>)[k], k).toBe('string')
  })
})
