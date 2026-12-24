import { GameRepository } from '../repositories/game.repository';
import { otherPaidSource, toTier } from '../services/entitlement';
import { RateLimitRepository } from '../repositories/rate-limit.repository';
import { AchievementRepository } from '../repositories/achievement.repository';
import { ThemeRepository } from '../repositories/theme.repository';
import { SubscriptionRepository } from '../repositories/subscription.repository';
import { GameCatalogRepository } from '../repositories/game-catalog.repository';
import { GameService } from '../services/game.service';
import { QuestService } from '../services/quest.service';
import { QuestProgressRepository } from '../repositories/quest-progress.repository';
import { ChallengeService, createChallengeService } from '../services/challenge.service';
import { PushDeviceService, createPushDeviceService } from '../services/push-device.service';
import { AdminService } from '../services/admin.service';
import { StripeService } from '../services/stripe.service';
import { LanguageHandler } from './language.handler';
import { LanguageRepository } from '../repositories/language.repository';
import { ScoreCalculatorService } from '../services/score-calculator.service';
import { RateLimiterService } from '../services/rate-limiter.service';
import { AchievementTrackerService } from '../services/achievement-tracker.service';
import { EventPublisherService } from '../services/event-publisher.service';
import { ReviewService } from '../services/review.service';
import { EmailPrefsService } from '../services/email-prefs.service';
import { ContactService } from '../services/contact.service';
import { AppError, SubscriptionTier } from '@memory-game/shared';
import { AppleService } from '../services/apple.service';
import { AccountDeletionService, createAccountDeletionService } from '../services/account-deletion.service';
import { NicknameService, createNicknameService } from '../services/nickname.service';
import { CognitoIdentityProviderClient, ListUsersCommand } from '@aws-sdk/client-cognito-identity-provider';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import {
  validateStartGameInput,
  validateCompleteGameInput,
  validateGameHistoryInput,
} from '../utils/validation';
import { sanitizeError } from '../utils/error-mapper';
import { logger } from '../utils/logger';
import { GraphQLContext, GraphQLResponse } from '../types';

const ADMIN_EMAILS = ['diegotuleski@gmail.com', 'diego.tuleski@gmail.com', 'benjamintuleski@gmail.com'];

// In-memory rate limit for checkout sessions (resets on cold start)
const checkoutRateLimits = new Map<string, number[]>();

// Admin by account email only: usernames are player-chosen public nicknames, not an identity.
function isAdminUser(_username?: string, email?: string): boolean {
  return ADMIN_EMAILS.includes(email || '');
}

/**
 * GraphQL Handler
 * Routes GraphQL operations to appropriate service methods
 */

export class GameHandler {
  private gameService: GameService;
  private adminService: AdminService;
  private stripeService: StripeService;
  private languageHandler: LanguageHandler;
  private languageRepository: LanguageRepository;
  private gameCatalogRepository: GameCatalogRepository;
  private subscriptionRepository: SubscriptionRepository;
  private reviewService: ReviewService;
  private emailPrefsService: EmailPrefsService;
  private contactService: ContactService;
  private questService: QuestService;
  /** Undefined when DAILY_CHALLENGE_TABLE_NAME is unset: the challenge operations return null. */
  private challengeService?: ChallengeService;
  /** Undefined when PUSH_DEVICES_TABLE_NAME is unset: device operations answer { ok: false }. */
  private pushDeviceService?: PushDeviceService;
  private accountDeletion?: AccountDeletionService;

  constructor() {
    // Initialize repositories
    const gameRepository = new GameRepository();
    const rateLimitRepository = new RateLimitRepository();
    const achievementRepository = new AchievementRepository();
    const themeRepository = new ThemeRepository();
    this.subscriptionRepository = new SubscriptionRepository();
    this.gameCatalogRepository = new GameCatalogRepository();

    // Initialize services
    const scoreCalculator = new ScoreCalculatorService();
    const rateLimiter = new RateLimiterService(rateLimitRepository);
    const achievementTracker = new AchievementTrackerService(
      achievementRepository,
      gameRepository
    );
    const eventPublisher = new EventPublisherService();

    // Quest Map (injected optionally into the game service)
    this.questService = new QuestService(
      new QuestProgressRepository(),
      this.gameCatalogRepository,
      rateLimiter
    );

    // Daily Challenge (optional; off without its table env var)
    this.challengeService = createChallengeService(process.env);
    // Push devices (optional; off without its table env var)
    this.pushDeviceService = createPushDeviceService(process.env);

    // Initialize game service
    this.gameService = new GameService(
      gameRepository,
      themeRepository,
      this.subscriptionRepository,
      scoreCalculator,
      rateLimiter,
      achievementTracker,
      eventPublisher,
      this.questService,
      this.challengeService
    );

    // Initialize admin service
    this.adminService = new AdminService();
    
    // Initialize Stripe service
    this.stripeService = new StripeService();
    
    // Initialize language handler
    this.languageHandler = new LanguageHandler();
    
    // Initialize language repository for admin functions
    this.languageRepository = new LanguageRepository();
    
    // Initialize review service
    this.reviewService = new ReviewService();
    this.emailPrefsService = new EmailPrefsService();
    this.contactService = new ContactService();
  }

  /**
   * Handle GraphQL request
   */
  async handleRequest(context: GraphQLContext): Promise<GraphQLResponse> {
    const { query, variables, operationName, userId, username, email } = context;

    try {
      // Parse operation name from query if not provided
      const operation = operationName || this.extractOperationName(query);
      
      // Normalize operation name to match GraphQL schema field names (camelCase)
      const normalizedOp = operation.charAt(0).toLowerCase() + operation.slice(1);

      logger.debug('Handling GraphQL operation', { operation, normalizedOp, userId, username });

      // Route to appropriate resolver
      const result = await this.routeOperation(operation, variables, userId, username, email);

      // Ensure proper GraphQL response format using normalized operation name
      const response = {
        data: {
          [normalizedOp]: result
        }
      };

      logger.debug('GraphQL response prepared', { 
        operation: normalizedOp, 
        hasResult: !!result,
        resultType: Array.isArray(result) ? 'array' : typeof result,
        resultLength: Array.isArray(result) ? result.length : undefined
      });

      return response;
    } catch (error) {
      logger.error('GraphQL operation failed', error as Error, {
        operationName,
        userId,
        username,
      });

      const sanitized = sanitizeError(error as Error);

      return {
        errors: [
          {
            message: sanitized.message,
            extensions: {
              code: (sanitized as any).code || 'INTERNAL_ERROR',
            },
          },
        ],
      };
    }
  }

  /**
   * Route operation to appropriate resolver
   */
  private async routeOperation(
    operation: string,
    variables: Record<string, any> = {},
    userId: string,
    username?: string,
    email?: string
  ): Promise<any> {
    // Normalize operation name to lowercase for case-insensitive matching
    const normalizedOp = operation.charAt(0).toLowerCase() + operation.slice(1);
    
    switch (normalizedOp) {
      // Mutations
      case 'startGame':
        return this.startGame(userId, variables.input);

      case 'completeGame':
        return this.completeGame(userId, variables.input, username);

      case 'getQuestProgress':
        return this.getQuestProgress(userId);

      // Daily Challenge (null when the feature is off)
      case 'getDailyChallenge':
        return this.getDailyChallenge(userId);

      case 'getChallengeLeaderboard':
        return this.getChallengeLeaderboard(userId, variables.day, variables.limit);

      // Queries
      case 'getGame':
        return this.getGame(userId, variables.gameId);

      case 'getGameHistory':
        return this.getGameHistory(userId, variables.input);

      case 'getUserStatistics':
        return this.getUserStatistics(userId);

      case 'canStartGame':
        return this.canStartGame(userId);

      case 'getSubscription':
        return this.getSubscription(userId);

      case 'verifyAppleTransaction':
        await this.getAppleService().verifyTransaction(userId, variables.signedTransaction);
        return this.getSubscription(userId);

      case 'listAvailableGames':
        return this.listAvailableGames();

      // Admin queries
      case 'getAdminAnalytics':
        return this.getAdminAnalytics(userId, username, email);

      case 'listAllUsers':
        return this.listAllUsers(userId, username, email, variables.input);

      // Stripe mutations
      case 'createCheckoutSession':
        return this.createCheckoutSession(userId, username, email, variables.input);

      case 'createPortalSession':
        return this.createPortalSession(userId);

      case 'changePlan':
        return this.changePlan(userId, variables.input);

      case 'verifyCheckoutSession':
        return this.verifyCheckoutSession(userId, variables.sessionId);

      // Language learning queries and mutations
      case 'getLanguageWords':
        return this.languageHandler.getLanguageWords({}, {
          languageCode: variables.languageCode,
          category: variables.category,
          difficulty: variables.difficulty,
          count: variables.count
        }, { userId });

      case 'saveLanguageGameResult':
        return this.languageHandler.saveLanguageGameResult({}, {
          input: variables.input
        }, { userId, username: username || '' });

      case 'getUserLanguageProgress':
        return this.languageHandler.getUserLanguageProgress({}, {}, { userId });

      case 'getLanguageProgressByCode':
        return this.languageHandler.getLanguageProgressByCode({}, {
          languageCode: variables.languageCode
        }, { userId });

      // Admin - Language Data Management
      case 'getAllLanguageWords':
        return this.getAllLanguageWords(userId, username, email);

      case 'getLanguageWordById':
        return this.getLanguageWordById(userId, variables.wordId, username, email);

      case 'updateLanguageWord':
        return this.updateLanguageWord(userId, variables.input, username, email);

      case 'createLanguageWord':
        return this.createLanguageWord(userId, variables.input, username, email);

      case 'deleteLanguageWord':
        return this.deleteLanguageWord(userId, variables.wordId, username, email);

      // Admin - Subscription Management
      case 'updateUserSubscription':
        return this.updateUserSubscription(userId, variables.input, username, email);

      case 'deleteMyAccount':
        return this.deleteMyAccount(userId);

      case 'adminDeleteUser':
        return this.adminDeleteUser(userId, variables.userId, username, email);

      case 'adminConfirmUser':
        return this.adminConfirmUser(userId, variables.email, username, email);

      // Reviews
      case 'submitGameReview':
        return this.reviewService.submitReview(userId, variables.input);

      case 'getUserReview':
        return { rating: await this.reviewService.getUserReview(userId, variables.gameType) };

      case 'getReviewStats':
        return this.reviewService.getReviewStats();

      // Email Preferences
      case 'getEmailPrefs': {
        // An item created by saveNotificationSettings has no toggle yet: it reads as off.
        const prefs = await this.emailPrefsService.getPrefs(userId);
        return prefs ? { ...prefs, dailyDigest: prefs.dailyDigest === true } : { userId, dailyDigest: false };
      }

      case 'setEmailPrefs':
        return this.emailPrefsService.setPrefs(userId, email || '', username || '', variables.input.dailyDigest);

      case 'adminSetEmailPrefs':
        if (!isAdminUser(username, email)) throw new Error('Unauthorized: Admin only');
        return this.emailPrefsService.setPrefs(
          variables.input.userId,
          variables.input.email || '',
          variables.input.username || '',
          variables.input.dailyDigest
        );

      // Notifications (DC1): settings always available; devices off without their table
      case 'saveNotificationSettings':
        return this.emailPrefsService.setLocale(userId, variables.input?.timeZone, variables.input?.language);
      case 'registerPushDevice':
        if (!this.pushDeviceService) return { ok: false };
        return this.pushDeviceService.register(userId, variables.input);
      case 'unregisterPushDevice':
        if (!this.pushDeviceService) return { ok: false };
        return this.pushDeviceService.unregister(userId, variables.token);
      case 'adminGetAllEmailPrefs':
        if (!isAdminUser(username, email)) throw new Error('Unauthorized: Admin only');
        return { users: await this.emailPrefsService.getOptedInUsers() };

      // Public nickname (validated and checked for uniqueness on the server)
      case 'setNickname':
        return this.getNicknameService().setNickname(userId, variables.nickname);

      // Contact form
      case 'submitContactForm':
        return this.contactService.submitContactForm(userId, username || 'Unknown', email || '', variables.input);

      // Admin - S3 Upload
      case 'getPresignedUploadUrl':
        return this.getPresignedUploadUrl(userId, variables.input, username, email);

      // Public queries (no auth required)
      case 'checkUsernameAvailable':
        return this.checkUsernameAvailable(variables.username);

      default:
        throw new Error(`Unknown operation: ${operation}`);
    }
  }

  /**
   * Mutation: startGame
   */
  private async startGame(userId: string, input: any): Promise<any> {
    const validated = validateStartGameInput(input);
    const result = await this.gameService.startGame(userId, validated);

    return {
      id: result.game.id,
      userId: result.game.userId,
      themeId: result.game.themeId,
      difficulty: result.game.difficulty,
      status: result.game.status,
      startedAt: result.game.startedAt,
      canPlay: result.canPlay,
      rateLimit: {
        tier: result.rateLimit.tier,
        limit: result.rateLimit.limit,
        used: result.rateLimit.used,
        remaining: result.rateLimit.remaining,
        resetAt: typeof result.rateLimit.resetAt === 'string' 
          ? result.rateLimit.resetAt 
          : result.rateLimit.resetAt.toISOString(),
      },
    };
  }

  /**
   * Mutation: completeGame
   */
  private async completeGame(userId: string, input: any, username?: string): Promise<any> {
    const validated = validateCompleteGameInput(input);
    const result = await this.gameService.completeGame(userId, validated, username || 'Unknown');

    return {
      id: result.game.id,
      status: result.game.status,
      completedAt: result.game.completedAt,
      completionTime: result.game.completionTime,
      attempts: result.game.attempts,
      score: result.game.score,
      scoreBreakdown: result.scoreBreakdown || null,
      copycraft: result.copycraft ?? null,
      quest: result.quest ?? null,
      challenge: result.challenge ?? null,
      leaderboardRank: null,
      achievements: result.achievements.map((a) => ({
        type: a.achievementType,
        unlocked: a.completed,
        progress: a.progress,
      })),
    };
  }

  /**
   * Query: getQuestProgress (no client input; userId is the verified JWT subject)
   */
  private async getQuestProgress(userId: string): Promise<any> {
    const tier = await this.subscriptionRepository.getTier(userId);
    return this.questService.getProgressView(userId, tier);
  }

  /**
   * Query: getDailyChallenge. `settings` and `content` are JSON text; clients parse them.
   */
  private async getDailyChallenge(userId: string): Promise<any> {
    if (!this.challengeService) return null;
    const view = await this.challengeService.getToday(userId);
    return { ...view, settings: JSON.stringify(view.settings), content: JSON.stringify(view.content) };
  }

  /**
   * Query: getChallengeLeaderboard(day, limit). Validation and clamping happen in the service.
   */
  private async getChallengeLeaderboard(userId: string, day: unknown, limit: unknown): Promise<any> {
    if (!this.challengeService) return null;
    return this.challengeService.getLeaderboard(userId, day, limit);
  }

  /**
   * Query: getGame
   */
  private async getGame(userId: string, gameId: string): Promise<any> {
    const game = await this.gameService.getGame(userId, gameId);

    return {
      id: game.id,
      userId: game.userId,
      themeId: game.themeId,
      difficulty: game.difficulty,
      status: game.status,
      startedAt: game.startedAt,
      completedAt: game.completedAt,
      completionTime: game.completionTime,
      attempts: game.attempts,
      score: game.score,
    };
  }

  /**
   * Query: getGameHistory
   */
  private async getGameHistory(userId: string, input: any): Promise<any> {
    const validated = validateGameHistoryInput(input);
    const result = await this.gameService.getGameHistory(userId, validated);

    return {
      games: result.games.map((g) => ({
        id: g.id,
        themeId: g.themeId,
        themeName: '', // TODO: Populate from theme
        difficulty: g.difficulty,
        completedAt: g.completedAt,
        completionTime: g.completionTime,
        attempts: g.attempts,
        score: g.score,
      })),
      pagination: {
        total: result.pagination.total,
        page: result.pagination.page,
        pageSize: result.pagination.pageSize,
        hasMore: result.pagination.hasMore,
      },
    };
  }

  /**
   * Query: getUserStatistics
   */
  private async getUserStatistics(userId: string): Promise<any> {
    const stats = await this.gameService.getUserStatistics(userId);

    // Return stats directly, not wrapped in another object
    return stats;
  }

  /**
   * Query: canStartGame
   */
  private async canStartGame(userId: string): Promise<any> {
    const result = await this.gameService.canStartGame(userId);

    return {
      canPlay: result.canPlay,
      rateLimit: {
        tier: result.rateLimit.tier,
        limit: result.rateLimit.limit,
        used: result.rateLimit.used,
        remaining: result.rateLimit.remaining,
        resetAt: result.rateLimit.resetAt.toISOString(),
      },
      message: result.message,
    };
  }

  private appleService?: AppleService;

  /** Created on first use, so requests that never touch Apple don't pay for it. */
  private getAppleService(): AppleService {
    if (!this.appleService) this.appleService = new AppleService(this.subscriptionRepository);
    return this.appleService;
  }

  private nicknameService?: NicknameService;

  /** Created on first use, like the Apple service. */
  private getNicknameService(): NicknameService {
    if (!this.nicknameService) this.nicknameService = createNicknameService();
    return this.nicknameService;
  }

  /**
   * Query: getSubscription. The user's effective plan and where it comes from,
   * so web and app can show the right "manage subscription" option.
   */
  private async getSubscription(userId: string): Promise<any> {
    const plan = await this.subscriptionRepository.getPlan(userId);
    return {
      userId,
      tier: String(plan.tier),
      status: plan.entry?.status ?? 'NONE',
      source: plan.source,
      expiresAt: plan.entry?.expiresAt ?? null,
      willRenew: plan.entry?.willRenew ?? null,
      stripeCustomerId: plan.record?.stripeCustomerId ?? null,
      currentPeriodEnd: plan.entry?.expiresAt ?? null,
    };
  }

  /**
   * Query: listAvailableGames
   */
  private async listAvailableGames(): Promise<any> {
    const games = await this.gameCatalogRepository.getAllGames();
    return games;
  }

  /**
   * Query: getAdminAnalytics (Admin only)
   */
  private async getAdminAnalytics(userId: string, username?: string, email?: string): Promise<any> {
    // Check if user is admin by username or email
    const isAdmin = isAdminUser(username, email);
    
    if (!isAdmin) {
      throw new Error('Unauthorized: Admin access required');
    }

    const analytics = await this.adminService.getAdminAnalytics();

    // Return the analytics directly, not wrapped in another object
    return analytics;
  }

  /**
   * Query: listAllUsers (Admin only)
   */
  private async listAllUsers(userId: string, username?: string, email?: string, input?: any): Promise<any> {
    // Check if user is admin by username or email
    const isAdmin = isAdminUser(username, email);
    
    if (!isAdmin) {
      throw new Error('Unauthorized: Admin access required');
    }

    const result = await this.adminService.listAllUsers(input);

    // Return the result directly, not wrapped in another object
    return result;
  }

  /**
   * Mutation: createCheckoutSession (Stripe)
   */
  private async createCheckoutSession(
    userId: string,
    username?: string,
    email?: string,
    input?: any
  ): Promise<any> {
    if (!email) {
      throw new Error('Email required for checkout');
    }

    if (!input?.priceId || !input?.tier) {
      throw new Error('priceId and tier are required');
    }

    // Validate tier is an allowed value
    const ALLOWED_TIERS = ['LIGHT', 'STANDARD', 'PREMIUM'] as const;
    if (!ALLOWED_TIERS.includes(input.tier)) {
      throw new Error(`Invalid tier: ${input.tier}. Must be one of: ${ALLOWED_TIERS.join(', ')}`);
    }

    // Validate priceId matches the declared tier (server-side enforcement)
    const TIER_PRICE_MAP: Record<string, string> = {
      LIGHT: process.env.STRIPE_PRICE_LIGHT || 'price_1Tla6fD1JApM7NxilsPnWDmq',
      STANDARD: process.env.STRIPE_PRICE_STANDARD || 'price_1Tla6gD1JApM7NxiAv5siMlb',
      PREMIUM: process.env.STRIPE_PRICE_PREMIUM || 'price_1Tla6fD1JApM7NxiNhbaOCG8',
    };

    const expectedPriceId = TIER_PRICE_MAP[input.tier];
    if (input.priceId !== expectedPriceId) {
      // Log mismatch but don't reject — use server-side price (client may have stale code)
      logger.info('Price ID mismatch (using server-side price)', {
        userId,
        tier: input.tier,
        providedPriceId: input.priceId,
        expectedPriceId,
      });
    }

    // Rate limit checkout session creation (max 5 per hour per user)
    const rateLimitKey = `checkout:${userId}`;
    const now = Date.now();
    const oneHourAgo = now - 3600000;
    
    // Simple in-memory rate limit (resets on Lambda cold start, which is acceptable)
    if (!checkoutRateLimits.has(rateLimitKey)) {
      checkoutRateLimits.set(rateLimitKey, []);
    }
    const timestamps = checkoutRateLimits.get(rateLimitKey)!;
    // Remove entries older than 1 hour
    const recentTimestamps = timestamps.filter(t => t > oneHourAgo);
    if (recentTimestamps.length >= 5) {
      logger.error('Checkout rate limit exceeded', new Error('Rate limit'), { userId });
      throw new Error('Too many checkout attempts. Please try again later.');
    }
    recentTimestamps.push(now);
    checkoutRateLimits.set(rateLimitKey, recentTimestamps);

    // Block a second subscription: a user already paying through the App Store
    // (or Google Play) must manage that plan there.
    const otherSource = otherPaidSource(await this.subscriptionRepository.getRecord(userId), 'stripe');
    if (otherSource) {
      logger.info('Checkout blocked: plan paid through another store', { userId, otherSource });
      const store = otherSource === 'apple' ? 'the App Store' : 'Google Play';
      throw new AppError(
        `ALREADY_SUBSCRIBED_${otherSource.toUpperCase()}`,
        `You already have a DashDen plan through ${store}. Manage it there.`,
        409
      );
    }

    logger.info('Creating checkout session', { userId, tier: input.tier });

    const result = await this.stripeService.createCheckoutSession({
      userId,
      email,
      priceId: expectedPriceId, // Use server-validated priceId, not user input
      tier: input.tier,
    });

    // Return the result directly, not wrapped in another object
    return {
      sessionId: result.sessionId,
      url: result.url,
    };
  }

  /**
   * Mutation: createPortalSession (Stripe)
   */
  private async createPortalSession(userId: string): Promise<any> {
    logger.info('Creating portal session', { userId });

    // Get customer ID from subscription
    const subscription = await this.subscriptionRepository.getByUserId(userId);

    if (!subscription?.stripeCustomerId) {
      throw new Error('No active subscription found. Please subscribe first.');
    }

    const result = await this.stripeService.createPortalSession({
      customerId: subscription.stripeCustomerId,
    });

    // Return the result directly, not wrapped in another object
    return {
      url: result.url,
    };
  }

  /**
   * Mutation: changePlan (Stripe subscription update with proration)
   */
  private async changePlan(userId: string, input: any): Promise<any> {
    logger.info('Changing plan', { userId, tier: input.tier });

    const TIER_PRICE_MAP: Record<string, string> = {
      LIGHT: process.env.STRIPE_PRICE_LIGHT || 'price_1Tla6fD1JApM7NxilsPnWDmq',
      STANDARD: process.env.STRIPE_PRICE_STANDARD || 'price_1Tla6gD1JApM7NxiAv5siMlb',
      PREMIUM: process.env.STRIPE_PRICE_PREMIUM || 'price_1Tla6fD1JApM7NxiNhbaOCG8',
    };

    const priceId = TIER_PRICE_MAP[input.tier];
    if (!priceId) {
      throw new Error(`Invalid tier: ${input.tier}`);
    }

    const result = await this.stripeService.changePlan(userId, input.tier, priceId);
    return result;
  }

  /**
   * Mutation: verifyCheckoutSession
   * Called from the success page to ensure subscription is updated even if webhook is delayed
   */
  private async verifyCheckoutSession(userId: string, sessionId: string): Promise<any> {
    logger.info('Verifying checkout session', { userId, sessionId });

    if (!sessionId) {
      throw new Error('Session ID is required');
    }

    try {
      const stripe = await this.stripeService.getStripeClientPublic();
      const session = await stripe.checkout.sessions.retrieve(sessionId);

      // Verify this session belongs to this user
      const sessionUserId = session.metadata?.userId || session.client_reference_id;
      if (sessionUserId !== userId) {
        throw new Error('Session does not belong to this user');
      }

      if (session.payment_status !== 'paid') {
        return { success: false, tier: null, message: 'Payment not completed' };
      }

      // Same path as the Stripe event, so both agree. If the event already
      // arrived, this is ignored as older and the stored plan is returned.
      await this.stripeService.handleCheckoutCompleted(
        session,
        new Date(session.created * 1000),
        `checkout:${session.id}`
      );
      const tier = String((await this.subscriptionRepository.getPlan(userId)).tier);

      logger.info('Checkout session verified and subscription updated', { userId, tier });

      return { success: true, tier };
    } catch (error: any) {
      logger.error('Failed to verify checkout session', error, { userId, sessionId });
      throw new Error('Failed to verify checkout session');
    }
  }

  /**
   * Query: getAllLanguageWords (Admin only)
   */
  private async getAllLanguageWords(userId: string, username?: string, email?: string): Promise<any> {
    // Check if user is admin
    const isAdmin = isAdminUser(username, email);
    
    if (!isAdmin) {
      throw new Error('Unauthorized: Admin access required');
    }

    const words = await this.languageRepository.getAllLanguageWords();
    return words;
  }

  /**
   * Query: getLanguageWordById (Admin only)
   */
  private async getLanguageWordById(userId: string, wordId: string, username?: string, email?: string): Promise<any> {
    // Check if user is admin
    const isAdmin = isAdminUser(username, email);
    
    if (!isAdmin) {
      throw new Error('Unauthorized: Admin access required');
    }

    const word = await this.languageRepository.getLanguageWordById(wordId);
    if (!word) {
      throw new Error(`Language word not found: ${wordId}`);
    }
    
    return word;
  }

  /**
   * Mutation: updateLanguageWord (Admin only)
   */
  private async updateLanguageWord(userId: string, input: any, username?: string, email?: string): Promise<any> {
    // Check if user is admin
    const isAdmin = isAdminUser(username, email);
    
    if (!isAdmin) {
      throw new Error('Unauthorized: Admin access required');
    }

    const updatedWord = await this.languageRepository.updateLanguageWord(input.wordId, {
      imageUrl: input.imageUrl,
      distractorImages: input.distractorImages,
      translations: input.translations
    });
    
    return updatedWord;
  }

  /**
   * Mutation: createLanguageWord (Admin only)
   */
  private async createLanguageWord(userId: string, input: any, username?: string, email?: string): Promise<any> {
    const isAdmin = isAdminUser(username, email);
    
    if (!isAdmin) {
      throw new Error('Unauthorized: Admin access required');
    }

    return this.languageRepository.createLanguageWord({
      category: input.category,
      difficulty: input.difficulty,
      languageCode: input.languageCode || 'multi',
      translations: input.translations,
      imageUrl: input.imageUrl,
      distractorImages: input.distractorImages || [],
    });
  }

  /**
   * Mutation: deleteLanguageWord (Admin only)
   */
  private async deleteLanguageWord(userId: string, wordId: string, username?: string, email?: string): Promise<any> {
    const isAdmin = isAdminUser(username, email);
    
    if (!isAdmin) {
      throw new Error('Unauthorized: Admin access required');
    }

    await this.languageRepository.deleteLanguageWord(wordId);
    return { success: true, wordId };
  }

  /**
   * Mutation: updateUserSubscription (Admin only)
   */
  private async updateUserSubscription(userId: string, input: any, username?: string, email?: string): Promise<any> {
    // Check if user is admin
    const isAdmin = isAdminUser(username, email);
    
    if (!isAdmin) {
      throw new Error('Unauthorized: Admin access required');
    }

    // Admin grants are their own source ("manual"), with no expiry. Setting
    // FREE or a non-ACTIVE status removes the grant; it never cancels a plan
    // the user pays for through Stripe or a store.
    const tier = toTier(input.tier);
    const grants = tier !== SubscriptionTier.Free && (input.status ?? 'ACTIVE') === 'ACTIVE';
    await this.subscriptionRepository.applyEvent({
      userId: input.userId,
      source: 'manual',
      tier,
      status: grants ? 'ACTIVE' : 'EXPIRED',
      eventAt: new Date(),
      eventId: `admin:${userId}:${Date.now()}`,
    });

    return {
      userId: input.userId,
      tier: input.tier,
      status: input.status,
    };
  }

  /**
   * Mutation: deleteMyAccount
   * The signed-in user deletes their own account and data (App Store Guideline 5.1.1(v)).
   * Only ever acts on the caller's own id from the verified token.
   */
  private async deleteMyAccount(userId: string): Promise<any> {
    if (!userId) {
      throw new Error('Unauthorized');
    }
    this.accountDeletion ??= createAccountDeletionService(() => this.stripeService.getStripeClientPublic());
    return this.accountDeletion.deleteAccount(userId);
  }

  /**
   * Mutation: adminDeleteUser (Admin only)
   * Deletes a FREE-tier user from Cognito
   */
  private async adminDeleteUser(callerUserId: string, targetUserId: string, username?: string, email?: string): Promise<any> {
    const isAdmin = isAdminUser(username, email);
    if (!isAdmin) {
      throw new Error('Unauthorized: Admin access required');
    }

    if (!targetUserId) {
      throw new Error('userId is required');
    }

    return this.adminService.deleteUser(targetUserId);
  }

  /**
   * Mutation: adminConfirmUser (Admin only)
   * Confirms an unconfirmed user's email in Cognito
   */
  private async adminConfirmUser(callerUserId: string, targetEmail: string, username?: string, email?: string): Promise<any> {
    const isAdmin = isAdminUser(username, email);
    if (!isAdmin) {
      throw new Error('Unauthorized: Admin access required');
    }

    if (!targetEmail) {
      throw new Error('email is required');
    }

    const { CognitoIdentityProviderClient, AdminConfirmSignUpCommand } = await import('@aws-sdk/client-cognito-identity-provider');
    const cognitoClient = new CognitoIdentityProviderClient({});
    const userPoolId = process.env.COGNITO_USER_POOL_ID;

    await cognitoClient.send(new AdminConfirmSignUpCommand({
      UserPoolId: userPoolId,
      Username: targetEmail,
    }));

    return { success: true, email: targetEmail };
  }

  /**
   * Query: checkUsernameAvailable (Public - no auth required)
   * Checks if a preferred_username is already taken in Cognito (case-insensitive)
   */
  private async checkUsernameAvailable(username: string): Promise<any> {
    if (!username || username.trim().length === 0) {
      throw new Error('Username is required');
    }

    const userPoolId = process.env.COGNITO_USER_POOL_ID;
    if (!userPoolId) {
      logger.error('COGNITO_USER_POOL_ID not set', new Error('Missing env var'));
      throw new Error('Server configuration error');
    }

    const cognitoClient = new CognitoIdentityProviderClient({});
    const normalizedUsername = username.toLowerCase().trim();

    try {
      // Cognito ListUsers filter is case-sensitive for preferred_username.
      // Check exact lowercase match first (fast path for new accounts stored in lowercase).
      const exactCommand = new ListUsersCommand({
        UserPoolId: userPoolId,
        Filter: `preferred_username = "${normalizedUsername}"`,
        Limit: 1,
      });
      const exactResponse = await cognitoClient.send(exactCommand);
      if ((exactResponse.Users?.length || 0) > 0) {
        return { available: false };
      }

      // Also check the original casing in case it was stored with mixed case
      const originalTrimmed = username.trim();
      if (originalTrimmed !== normalizedUsername) {
        const originalCommand = new ListUsersCommand({
          UserPoolId: userPoolId,
          Filter: `preferred_username = "${originalTrimmed}"`,
          Limit: 1,
        });
        const originalResponse = await cognitoClient.send(originalCommand);
        if ((originalResponse.Users?.length || 0) > 0) {
          return { available: false };
        }
      }

      // Broad prefix search to catch ANY case variant (e.g., "DeIgO_hT" vs "deigo_ht")
      // Use first 3 chars as prefix filter, then compare case-insensitively in memory
      const prefix = normalizedUsername.substring(0, Math.min(3, normalizedUsername.length));
      const prefixCommand = new ListUsersCommand({
        UserPoolId: userPoolId,
        Filter: `preferred_username ^= "${prefix}"`,
        Limit: 60,
      });
      const prefixResponse = await cognitoClient.send(prefixCommand);
      const caseInsensitiveMatch = prefixResponse.Users?.some(user => {
        const prefUsername = user.Attributes?.find(a => a.Name === 'preferred_username')?.Value;
        return prefUsername && prefUsername.toLowerCase() === normalizedUsername;
      });

      if (caseInsensitiveMatch) {
        return { available: false };
      }

      return { available: true };
    } catch (error) {
      logger.error('Failed to check username availability', error as Error);
      throw new Error('Failed to check username availability');
    }
  }
  /**
   * Mutation: getPresignedUploadUrl (Admin only)
   * Generates a presigned S3 PUT URL for uploading images to dashden-assets-prod/language-images/
   */
  private async getPresignedUploadUrl(userId: string, input: any, username?: string, email?: string): Promise<any> {
    const isAdmin = isAdminUser(username, email);
    if (!isAdmin) {
      throw new Error('Unauthorized: Admin access required');
    }

    const { filename, contentType } = input;
    if (!filename || !contentType) {
      throw new Error('filename and contentType are required');
    }

    // Sanitize filename: remove path separators and special chars, keep extension
    const sanitized = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    // Add timestamp prefix for uniqueness
    const key = `language-images/${Date.now()}-${sanitized}`;
    const bucket = process.env.S3_ASSETS_BUCKET || 'dashden-assets-prod';
    const region = process.env.AWS_REGION || 'us-east-1';

    const s3Client = new S3Client({ region });
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 300 }); // 5 min expiry
    const publicUrl = `https://${bucket}.s3.${region}.amazonaws.com/${key}`;

    logger.info('Generated presigned upload URL', { userId, key, contentType });

    return { uploadUrl, publicUrl, key };
  }

  /**
   * Extract operation name from GraphQL query
   */
  private extractOperationName(query: string): string {
    // Try to match named operation: query OperationName { ... }
    const namedMatch = query.match(/(?:mutation|query)\s+(\w+)/);
    if (namedMatch) {
      return namedMatch[1];
    }

    // Try to match unnamed operation and extract first field: query { fieldName ... }
    const unnamedMatch = query.match(/(?:mutation|query)\s*\{\s*(\w+)/);
    if (unnamedMatch) {
      return unnamedMatch[1];
    }

    return 'unknown';
  }
}
