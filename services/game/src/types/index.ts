import { Game, Achievement, GameStatus, AchievementType, SubscriptionTier } from '@memory-game/shared';
import type { QuestResultPayload } from './quest';
import type { ChallengeCompletion } from './challenge';

/**
 * GraphQL Input Types
 */

export interface StartGameInput {
  themeId: string;
  difficulty: number; // 1-5
  // Quest Map. Typed `unknown` on purpose: validated with the shared zod schema inside
  // QuestService before rate limiting; never trusted as typed input.
  questContext?: unknown;
  // Daily Challenge (`{ day }`). Typed `unknown` on purpose: ChallengeService validates it before
  // rate limiting and fails closed with one generic message.
  challengeContext?: unknown;
}

export interface CompleteGameInput {
  gameId: string;
  completionTime: number; // seconds
  attempts: number;
  // Optional performance metrics for different game types
  correctAnswers?: number; // For Math Challenge, Language Learning
  totalQuestions?: number; // For Math Challenge, Language Learning
  wordsFound?: number; // For Word Puzzle
  totalWords?: number; // For Word Puzzle
  hintsUsed?: number; // Optional for all games
  pauseCount?: number; // Optional for all games
  // Circuit Builder submission. Typed `unknown` on purpose: it is validated and narrowed by
  // validateCircuitSubmission (E1) before anything reads it.
  circuitSubmission?: unknown;
  // CopyCraft submission ({ build, ghostUsed }). Typed `unknown` on purpose: validated by
  // validateCopyCraftSubmission (B3) before anything reads it.
  copycraftSubmission?: unknown;
}

export interface GameHistoryInput {
  page?: number;
  pageSize?: number;
  sortBy?: 'date' | 'score' | 'time';
  sortOrder?: 'asc' | 'desc';
  themeId?: string;
  difficulty?: number;
  startDate?: string;
  endDate?: string;
}

/**
 * Response Types
 */

export interface StartGameResponse {
  game: Game;
  canPlay: boolean;
  rateLimit: RateLimitInfo;
}

export interface CopyCraftResultPayload {
  stars: 0 | 1 | 2 | 3;
  tier: 'MASTER_BUILDER' | 'ALMOST_THERE' | 'KEEP_BUILDING';
  accuracy: number;
  correct: number;
  total: number;
  extra: number;
  ghostUsed: boolean;
  ghostFactor: number;
}
export interface CompleteGameResponse {
  /** CopyCraft result; absent for every other game. */
  copycraft?: CopyCraftResultPayload;
  game: Game;
  achievements: Achievement[];
  /** Quest Map result; absent for non-quest games or when the progress write failed. */
  quest?: QuestResultPayload;
  /** Daily Challenge result; absent for non-challenge games or when the hook failed. */
  challenge?: ChallengeCompletion;
  scoreBreakdown?: {
    baseScore: number;
    difficultyMultiplier: number;
    speedBonus: number;
    accuracyBonus: number;
    finalScore: number;
    difficulty: string;
    completionTime: number;
    accuracy: number;
  };
}

export interface GameHistoryResponse {
  games: Game[];
  pagination: PaginationInfo;
}

export interface RateLimitInfo {
  tier: SubscriptionTier;
  limit: number;
  used: number;
  remaining: number;
  resetAt: Date;
}

export interface PaginationInfo {
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface CanStartGameResponse {
  canPlay: boolean;
  rateLimit: RateLimitInfo;
  message?: string;
}

/**
 * Repository Interfaces
 */

export interface GameRepository {
  create(game: Omit<Game, 'id' | 'createdAt' | 'updatedAt'>): Promise<Game>;
  getById(gameId: string): Promise<Game | null>;
  update(gameId: string, updates: Partial<Game>): Promise<Game>;
  queryByUser(userId: string, options: QueryOptions): Promise<Game[]>;
  queryByStatus(status: GameStatus, options: QueryOptions): Promise<Game[]>;
  delete(gameId: string, userId: string): Promise<void>;
}

export interface RateLimitRepository {
  get(userId: string): Promise<RateLimit | null>;
  upsert(rateLimit: RateLimit): Promise<RateLimit>;
  increment(userId: string): Promise<RateLimit>;
  reset(userId: string, tier: SubscriptionTier): Promise<RateLimit>;
}

export interface AchievementRepository {
  create(achievement: Omit<Achievement, 'createdAt' | 'updatedAt'>): Promise<Achievement>;
  getByUser(userId: string): Promise<Achievement[]>;
  getByUserAndType(userId: string, type: AchievementType): Promise<Achievement | null>;
  update(userId: string, type: AchievementType, updates: Partial<Achievement>): Promise<Achievement>;
  unlock(userId: string, type: AchievementType): Promise<Achievement>;
}

export interface ThemeRepository {
  getById(themeId: string): Promise<Theme | null>;
  validateTheme(themeId: string): Promise<boolean>;
}

export interface SubscriptionRepository {
  getByUserId(userId: string): Promise<Subscription | null>;
  getTier(userId: string): Promise<SubscriptionTier>;
}

/**
 * Domain Types
 */

export interface RateLimit {
  userId: string;
  tier: SubscriptionTier;
  count: number;
  resetAt: Date;
  expiresAt: number; // TTL timestamp
  updatedAt: Date;
}

export interface Theme {
  id: string;
  name: string;
  category: string;
  pairs: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Subscription {
  userId: string;
  tier: SubscriptionTier;
  status: 'ACTIVE' | 'CANCELLED' | 'EXPIRED' | 'INACTIVE';
  startDate: Date;
  endDate?: Date;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  currentPeriodStart?: Date;
  currentPeriodEnd?: Date;
  effectiveDate?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface QueryOptions {
  limit?: number;
  lastEvaluatedKey?: Record<string, any>;
  sortOrder?: 'asc' | 'desc';
  filters?: Record<string, any>;
}

/**
 * Event Types
 */

export interface GameCompletedEvent {
  gameId: string;
  userId: string;
  username: string;
  gameType: string;
  difficulty: string;
  score: number; // Calculated score from game service
  completionTime: number;
  accuracy: number;
  performanceMetrics: {
    attempts: number;
    correctAnswers?: number; // For Math Challenge, Language Learning
    totalQuestions?: number; // For Math Challenge, Language Learning
    wordsFound?: number; // For Word Puzzle
    totalWords?: number; // For Word Puzzle
    hintsUsed: number;
    pauseCount: number;
    averageResponseTime: number;
  };
  timestamp: string;
}

/**
 * GraphQL Request Context
 */

export interface GraphQLContext {
  query: string;
  variables?: Record<string, any>;
  operationName?: string;
  userId: string;
  username?: string;
  email?: string;
}

/**
 * GraphQL Response
 */

export interface GraphQLResponse {
  data?: any;
  errors?: Array<{
    message: string;
    extensions?: Record<string, any>;
  }>;
}
