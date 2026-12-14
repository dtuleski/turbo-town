import { describe, expect, it } from 'vitest'
import { getWordsForDifficulty, type HangmanWord } from '../hangmanData'
import { WORD_LISTS_BY_LOCALE } from '../wordPuzzleUtils'
import { BUBBLE_WORDS_BY_LANGUAGE, pickWords, type WordChallenge } from '../bubblePopUtils'

// Word lists of Hangman, Word Puzzle and Bubble Pop: at least 50 playable words per level and
// language, no repeats, every word fits its level, and the mobile app ships the same lists.

const LANGUAGES = ['en', 'es', 'pt'] as const
const LEVELS = ['easy', 'medium', 'hard'] as const
type Level = (typeof LEVELS)[number]
type Lists = Record<string, Record<Level, readonly string[]>>
const MIN_WORDS = 50
/** Every game shows and accepts A-Z only (Hangman keyboard, Word Puzzle grid, Bubble Pop bubbles). */
const LETTERS = /^[A-Z]+$/

/** Hangman setup page: up to 5, 6-10, 11+ letters (13 is the longest word the game had before). */
const HANGMAN_LENGTH: Record<Level, [number, number]> = { easy: [3, 5], medium: [6, 10], hard: [11, 13] }
/**
 * Words the game had before this list was extended that do not fit the setup page's length. They
 * stay in the game but do not count toward the 50.
 */
const HANGMAN_LEGACY_OUT_OF_RANGE: Record<string, readonly string[]> = {
  'en/hard': ['JELLYFISH', 'SKATEBOARD', 'XYLOPHONE', 'BLACKSMITH', 'DRAGONFLY', 'TRAMPOLINE', 'WOODPECKER', 'THUMBTACK'],
  'es/hard': ['FOTOGRAFIA', 'TERMOMETRO', 'VECINDARIO', 'TRAMPOLIN'],
  'pt/easy': ['QUEIJO'],
  'pt/hard': ['FOTOGRAFIA', 'IMAGINACAO', 'TERMOMETRO', 'GAFANHOTO', 'VIZINHANCA', 'TRAMPOLIM', 'COMPUTADOR', 'MATEMATICA'],
}
/** Word Puzzle: the length range each level had before, never longer than the grid. */
const WORD_PUZZLE_LENGTH: Record<Level, [number, number]> = { easy: [3, 5], medium: [4, 7], hard: [6, 12] }
const WORD_PUZZLE_GRID: Record<Level, number> = { easy: 10, medium: 12, hard: 15 }
/** Bubble Pop setup pages: 3-4 letters, 6 letters, 7-9 letters. */
const BUBBLE_LENGTH: Record<Level, [number, number]> = { easy: [3, 4], medium: [6, 6], hard: [7, 9] }

const hangmanLists = (): Record<string, Record<Level, HangmanWord[]>> =>
  Object.fromEntries(
    LANGUAGES.map((lang) => [lang, Object.fromEntries(LEVELS.map((d) => [d, getWordsForDifficulty(d, lang)]))])
  ) as Record<string, Record<Level, HangmanWord[]>>

function wordsOnly<T extends { word: string }>(lists: Record<string, Record<Level, T[]>>): Lists {
  const out: Lists = {}
  for (const [lang, levels] of Object.entries(lists)) {
    out[lang] = { easy: levels.easy.map((w) => w.word), medium: levels.medium.map((w) => w.word), hard: levels.hard.map((w) => w.word) }
  }
  return out
}

/** Checks one game; returns the playable count per `lang/level` so the counts can be asserted. */
function checkGame(
  lists: Lists,
  lengthFor: Record<Level, [number, number]>,
  legacy: Record<string, readonly string[]> = {},
  maxFor: Partial<Record<Level, number>> = {}
): Record<string, number> {
  const playable: Record<string, number> = {}
  expect(Object.keys(lists).sort()).toEqual([...LANGUAGES].sort())
  for (const lang of LANGUAGES) {
    const seen = new Set<string>()
    for (const d of LEVELS) {
      const key = `${lang}/${d}`
      const words = lists[lang][d]
      const duplicates = words.filter((w, i) => words.indexOf(w) !== i)
      expect(duplicates, `${key} duplicates`).toEqual([])
      expect(words.filter((w) => seen.has(w)), `${key} words also in another level`).toEqual([])
      words.forEach((w) => seen.add(w))
      const [min, max] = lengthFor[d]
      const cap = Math.min(max, maxFor[d] ?? max)
      const fits = (w: string) => LETTERS.test(w) && w.length >= min && w.length <= cap
      const allowed = legacy[key] ?? []
      expect(words.filter((w) => !fits(w) && !allowed.includes(w)), `${key} words that break the level rules`).toEqual([])
      playable[key] = words.filter(fits).length
    }
  }
  return playable
}

function expectAtLeast50(playable: Record<string, number>) {
  for (const [key, count] of Object.entries(playable)) {
    expect(count, `${key} has ${count} playable words`).toBeGreaterThanOrEqual(MIN_WORDS)
  }
  expect(Object.keys(playable)).toHaveLength(LANGUAGES.length * LEVELS.length)
}

describe('Hangman word lists', () => {
  it('have 50+ playable words per level and language, no repeats, and fit the level', () => {
    expectAtLeast50(checkGame(wordsOnly(hangmanLists()), HANGMAN_LENGTH, HANGMAN_LEGACY_OUT_OF_RANGE))
  })

  it('give every word a hint and a category', () => {
    for (const levels of Object.values(hangmanLists())) {
      for (const d of LEVELS) {
        for (const w of levels[d]) {
          expect(w.hint.trim(), w.word).not.toBe('')
          expect(w.category.trim(), w.word).not.toBe('')
        }
      }
    }
  })
})

describe('Word Puzzle word lists', () => {
  it('have 50+ words per level and language, no repeats, and fit the level and grid', () => {
    expectAtLeast50(checkGame(WORD_LISTS_BY_LOCALE as Lists, WORD_PUZZLE_LENGTH, {}, WORD_PUZZLE_GRID))
  })
})

describe('Bubble Pop word lists', () => {
  it('have 50+ words per level and language, no repeats, and fit the level', () => {
    expectAtLeast50(checkGame(wordsOnly(BUBBLE_WORDS_BY_LANGUAGE), BUBBLE_LENGTH))
  })

  it('give every word a hint and an emoji the Dart export can hold', () => {
    for (const levels of Object.values(BUBBLE_WORDS_BY_LANGUAGE)) {
      for (const d of LEVELS) {
        for (const w of levels[d]) {
          expect(w.hint.trim(), w.word).not.toBe('')
          expect(w.emoji.trim(), w.word).not.toBe('')
          expect(/['$\\\n]/.test(w.hint + w.emoji), w.word).toBe(false)
        }
      }
    }
  })

  it('picks words from the list of the app language', () => {
    const pool = (lang: string, d: Level) => new Set(BUBBLE_WORDS_BY_LANGUAGE[lang][d].map((w) => w.word))
    for (const [tag, lang] of [['es', 'es'], ['pt-BR', 'pt'], ['en', 'en'], ['fr', 'en'], [undefined, 'en']] as const) {
      const picked = pickWords('medium', 5, tag)
      expect(picked).toHaveLength(5)
      expect(new Set(picked.map((w) => w.word)).size).toBe(5)
      expect(picked.every((w) => pool(lang, 'medium').has(w.word)), String(tag)).toBe(true)
    }
  })
})

// ── Web and mobile app lists are the same ────────────────────────────────────
// apps/web has no @types/node, so the generated Dart files are read through Vite's raw glob.
const MOBILE = import.meta.glob<string>(
  [
    '../../../../mobile/lib/game/data/hangman_data.g.dart',
    '../../../../mobile/lib/game/data/word_puzzle_data.g.dart',
    '../../../../mobile/lib/game/bubble_pop/words.g.dart',
    '../../../../mobile/test/fixtures/quiz_web_counts.json',
  ],
  { query: '?raw', import: 'default', eager: true }
)

const mobileFile = (name: string): string => {
  const entry = Object.entries(MOBILE).find(([path]) => path.endsWith(name))
  if (!entry) throw new Error('Mobile file not found: ' + name)
  return entry[1]
}

/** The JSON inside `const String kX = r'''...''';`. */
const dartJson = (name: string): unknown => {
  const src = mobileFile(name)
  const start = src.indexOf("r'''") + 4
  return JSON.parse(src.slice(start, src.indexOf("'''", start)))
}

/** `kBubbleWords` from words.g.dart, read line by line. */
function dartBubbleWords(): Record<string, Record<string, WordChallenge[]>> {
  const out: Record<string, Record<string, WordChallenge[]>> = {}
  let lang = ''
  let level = ''
  for (const line of mobileFile('words.g.dart').split('\n')) {
    const langMatch = /^ {2}'(\w+)': \{$/.exec(line)
    const levelMatch = /^ {4}'(\w+)': \[$/.exec(line)
    const wordMatch = /^ {6}WordChallenge\('([^']*)', '([^']*)', '([^']*)'\),$/.exec(line)
    if (langMatch) out[(lang = langMatch[1])] = {}
    else if (levelMatch) out[lang][(level = levelMatch[1])] = []
    else if (wordMatch) out[lang][level].push({ word: wordMatch[1], hint: wordMatch[2], emoji: wordMatch[3] })
  }
  return out
}

const counts = (lists: Record<string, Record<string, readonly unknown[]>>) =>
  Object.fromEntries(
    Object.entries(lists).map(([lang, levels]) => [
      lang,
      Object.fromEntries(Object.entries(levels).map(([d, l]) => [d, l.length])),
    ])
  )

describe('mobile app word lists (generated by apps/mobile/tools/export_quiz_data.mjs)', () => {
  it('Hangman matches the web lists word for word', () => {
    expect(dartJson('hangman_data.g.dart')).toEqual(hangmanLists())
  })

  it('Word Puzzle matches the web lists word for word', () => {
    expect(dartJson('word_puzzle_data.g.dart')).toEqual(WORD_LISTS_BY_LOCALE)
  })

  it('Bubble Pop matches the web lists word for word', () => {
    expect(dartBubbleWords()).toEqual(BUBBLE_WORDS_BY_LANGUAGE)
  })

  it('the counts fixture the Dart parity tests read matches the web lists', () => {
    const fixture = JSON.parse(mobileFile('quiz_web_counts.json'))
    expect(fixture.hangman).toEqual(counts(hangmanLists()))
    expect(fixture.wordPuzzle).toEqual(counts(WORD_LISTS_BY_LOCALE))
    expect(fixture.bubblePop).toEqual(counts(BUBBLE_WORDS_BY_LANGUAGE))
  })
})
