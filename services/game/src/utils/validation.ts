import { z } from 'zod';
import { StartGameInput, CompleteGameInput, GameHistoryInput } from '../types';

/**
 * Validation schemas using Zod
 */

export const startGameInputSchema = z.object({
  themeId: z.string().min(1, 'Theme ID is required'),
  difficulty: z.number().int().min(1).max(5, 'Difficulty must be between 1 and 5'),
  // Quest Map context. Passed through as `unknown` (like circuitSubmission) so zod never
  // emits its own error text for it; QuestService parses it with the shared schema and
  // returns the single generic quest error on any failure.
  questContext: z.unknown().optional(),
  // Daily Challenge context (`{ day }`), passed through as `unknown` for the same reason;
  // ChallengeService returns the single generic challenge error on any failure.
  challengeContext: z.unknown().optional(),
});

export const completeGameInputSchema = z.object({
  gameId: z.string().uuid('Game ID must be a valid UUID'),
  completionTime: z.number().positive('Completion time must be positive'),
  attempts: z.number().int().positive('Attempts must be a positive integer'),
  // Optional performance metrics for different game types
  correctAnswers: z.number().int().nonnegative().optional(),
  totalQuestions: z.number().int().positive().optional(),
  wordsFound: z.number().int().nonnegative().optional(),
  totalWords: z.number().int().positive().optional(),
  hintsUsed: z.number().int().nonnegative().optional(),
  pauseCount: z.number().int().nonnegative().optional(),
  // Circuit Builder layout submission. Passed through as `unknown` because z.object strips
  // keys it does not declare; the bounded validation lives in utils/circuit-validation.ts.
  circuitSubmission: z.unknown().optional(),
  // CopyCraft build submission. Passed through as `unknown` for the same reason; the bounded
  // validation lives in utils/copycraft-validation.ts.
  copycraftSubmission: z.unknown().optional(),
});

export const gameHistoryInputSchema = z.object({
  page: z.number().int().positive().optional().default(1),
  pageSize: z.number().int().min(1).max(100).optional().default(20),
  sortBy: z.enum(['date', 'score', 'time']).optional().default('date'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  themeId: z.string().optional(),
  difficulty: z.number().int().min(1).max(5).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

/**
 * Validate StartGameInput
 */
export function validateStartGameInput(input: unknown): StartGameInput {
  return startGameInputSchema.parse(input);
}

/**
 * Validate CompleteGameInput
 */
export function validateCompleteGameInput(input: unknown): CompleteGameInput {
  return completeGameInputSchema.parse(input);
}

/**
 * Validate GameHistoryInput
 */
export function validateGameHistoryInput(input: unknown): GameHistoryInput {
  return gameHistoryInputSchema.parse(input);
}

/**
 * Sanitize string input (remove potentially dangerous characters)
 */
export function sanitizeString(input: string): string {
  return input.trim().replace(/[<>]/g, '');
}

/**
 * Validate completion time is within acceptable range for difficulty
 */
export function validateCompletionTime(
  completionTime: number,
  difficulty: number
): { valid: boolean; reason?: string } {
  const minTime = difficulty * 2; // Minimum 2 seconds per difficulty level
  const maxTime = 3600; // Maximum 1 hour

  if (completionTime < minTime) {
    return {
      valid: false,
      reason: `Completion time too fast. Minimum time for difficulty ${difficulty} is ${minTime} seconds`,
    };
  }

  if (completionTime > maxTime) {
    return {
      valid: false,
      reason: `Completion time too slow. Maximum time is ${maxTime} seconds (1 hour)`,
    };
  }

  return { valid: true };
}

/**
 * Validate attempts is within acceptable range for difficulty
 */
export function validateAttempts(
  attempts: number,
  difficulty: number
): { valid: boolean; reason?: string } {
  const pairs = getPairsForDifficulty(difficulty);
  const minAttempts = pairs; // Perfect game

  if (attempts < minAttempts) {
    return {
      valid: false,
      reason: `Attempts too low. Minimum attempts for difficulty ${difficulty} is ${minAttempts}`,
    };
  }

  return { valid: true };
}

/**
 * Get number of pairs for difficulty level
 * Memory Match sends: EASY=1 (6 pairs), MEDIUM=2 (8 pairs), HARD=3 (10 pairs)
 */
function getPairsForDifficulty(difficulty: number): number {
  switch (difficulty) {
    case 1:
      return 6;
    case 2:
      return 8;
    case 3:
      return 10;
    default:
      return 8;
  }
}
