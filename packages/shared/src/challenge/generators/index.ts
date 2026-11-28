/**
 * Daily Challenge - generator registry (C6) and completion check totals (C7).
 * A game joins the draw only when it has a generator here (FR-DC-15).
 */
import { mulberry32, seedFrom } from '../rng';
import type { ChallengeContent, ChallengeDay, ChallengeLanguage, ChallengeTotals, RotationEntry } from '../types';
import { codeABotTotals, generateCodeABot } from './code-a-bot';
import { generateHangman, hangmanTotals } from './hangman';
import { generateMathChallenge, mathChallengeTotals } from './math-challenge';
import { generateMathMaze, mathMazeTotals } from './math-maze';
import { generateSudoku, sudokuTotals } from './sudoku';
import { generateWordPuzzle, wordPuzzleTotals } from './word-puzzle';

type Generator = (entry: RotationEntry, rng: () => number) => ChallengeContent;

const GENERATORS: Readonly<Record<string, Generator>> = Object.freeze({
  'code-a-bot': (entry: RotationEntry) => generateCodeABot(entry),
  sudoku: generateSudoku,
  'math-challenge': generateMathChallenge,
  'math-maze': generateMathMaze,
  'word-puzzle': generateWordPuzzle,
  hangman: generateHangman,
});

export function hasGenerator(gameId: string): boolean {
  return Object.prototype.hasOwnProperty.call(GENERATORS, gameId);
}

/**
 * Different puzzles per day for the same game and settings. A player's attempts walk through them
 * in order (attempt 1 gets variant 0, attempt 2 variant 1, ...), so a replay is a new puzzle of the
 * same difficulty instead of the one just memorized. Everyone sees the same set, in the same order.
 */
export const CHALLENGE_VARIANTS = 5;

/** Variant for a player's attempt number (1-based); after the last variant it starts over. */
export function variantForAttempt(attempt: number): number {
  const n = Number.isFinite(attempt) && attempt >= 1 ? Math.trunc(attempt) : 1;
  return (n - 1) % CHALLENGE_VARIANTS;
}

/**
 * Content for a day. Variant 0 uses the seed `${day}:${gameId}` (the day's original puzzle, so stored
 * challenges keep their content); variant n > 0 uses `${day}:${gameId}:v${n}`.
 * Throws for a game without a generator.
 */
export function generateContent(entry: RotationEntry, day: ChallengeDay, variant = 0): ChallengeContent {
  if (!hasGenerator(entry.gameId)) throw new Error(`No challenge generator for ${entry.gameId}`);
  const generate = GENERATORS[entry.gameId] as Generator;
  const v = Number.isInteger(variant) && variant > 0 ? variant % CHALLENGE_VARIANTS : 0;
  const seed = v === 0 ? `${day}:${entry.gameId}` : `${day}:${entry.gameId}:v${v}`;
  return generate(entry, mulberry32(seedFrom(seed)));
}

/**
 * The totals a completion must report for the content. Language-dependent games have the same totals
 * in every language, so `language` only picks the variant (default en).
 */
export function expectedTotals(content: ChallengeContent, language?: ChallengeLanguage): ChallengeTotals {
  switch (content.kind) {
    case 'code-a-bot':
      return codeABotTotals(content);
    case 'sudoku':
      return sudokuTotals(content);
    case 'math-challenge':
      return mathChallengeTotals(content);
    case 'math-maze':
      return mathMazeTotals(content);
    case 'word-puzzle':
      return wordPuzzleTotals(content, language);
    case 'hangman':
      return hangmanTotals(content, language);
    default: {
      const unknown: never = content;
      throw new Error(`No challenge totals for ${String((unknown as { kind?: unknown }).kind)}`);
    }
  }
}
