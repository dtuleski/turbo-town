/**
 * U2 - CopyCraft: validator stages, score properties (AC22.x), start bound (AC25) and the
 * completion path (AC22.1, AC24, AC26). Real ScoreCalculatorService and shared rules; mocked I/O.
 */
import {
  COPYCRAFT_LEVELS,
  GameStatus,
  SubscriptionTier,
  ValidationError,
  AuthorizationError,
  COPYCRAFT_MAX_BUILD_BLOCKS,
  evaluateCopyCraftBuild,
} from '@memory-game/shared';
import type { CopyCraftLevel, Game } from '@memory-game/shared';
import { GameService } from '../../../src/services/game.service';
import { ScoreCalculatorService } from '../../../src/services/score-calculator.service';
import { validateCopyCraftSubmission } from '../../../src/utils/copycraft-validation';
import { metricsPublisher } from '../../../src/utils/metrics';

const USER_ID = 'user-1';
const GAME_ID = '6f1b9a4c-6d2e-4a7b-9c3d-0e8f1a2b3c4d';
const easy = COPYCRAFT_LEVELS[0] as CopyCraftLevel;
const medium = COPYCRAFT_LEVELS[1] as CopyCraftLevel;
const hard = COPYCRAFT_LEVELS[2] as CopyCraftLevel;
const fullBuild = (l: CopyCraftLevel) => l.blocks.map((b) => ({ x: b.x, y: b.y, z: b.z, type: b.type }));
const validate = (raw: unknown, t: unknown = 100, level = easy, elapsed = 1000) =>
  validateCopyCraftSubmission(raw, t, level, elapsed);
const sub = (build: unknown, ghostUsed: unknown = false) => ({ build, ghostUsed });

describe('validateCopyCraftSubmission stages', () => {
  it('accepts a full build and strips nothing it needs', () => {
    const r = validate(sub(fullBuild(easy)));
    expect(r.ok).toBe(true);
  });
  it.each([
    ['null', null], ['array', []], ['string', 'x'], ['missing ghostUsed', { build: [{}] }],
    ['extra key', { build: fullBuild(easy), ghostUsed: false, score: 9999 }],
  ])('shape: %s', (_n, raw) => {
    expect(validate(raw)).toMatchObject({ ok: false, stage: 'shape' });
  });
  it('shape: ghostUsed not boolean', () => {
    expect(validate(sub(fullBuild(easy), 'yes'))).toMatchObject({ ok: false, stage: 'shape' });
  });
  const cell = { x: 0, y: 0, z: 0, type: 'planks' };
  it.each([
    ['not array', 'abc'], ['empty', []],
    ['too many', Array.from({ length: COPYCRAFT_MAX_BUILD_BLOCKS + 1 }, () => cell)],
    ['x out of bounds', [{ ...cell, x: 6 }]], ['y out of bounds', [{ ...cell, y: 9 }]],
    ['negative y', [{ ...cell, y: -1 }]], ['z out of bounds', [{ ...cell, z: -6 }]],
    ['non-integer', [{ ...cell, x: 1.5 }]], ['NaN', [{ ...cell, x: NaN }]],
    ['string coordinate', [{ ...cell, x: '1' }]], ['bad type', [{ ...cell, type: 'tnt' }]],
    ['duplicate', [cell, { ...cell }]], ['extra entry key', [{ ...cell, extra: 1 }]],
    ['null entry', [null]],
  ])('build: %s', (_n, build) => {
    expect(validate(sub(build))).toMatchObject({ ok: false, stage: 'build' });
  });
  it('shape: payload over the size ceiling', () => {
    const huge = fullBuild(easy).map((b) => ({ ...b }));
    const r = validate({ build: huge, ghostUsed: false, pad: 'x'.repeat(70000) });
    expect(r.ok).toBe(false);
  });
  it('ghost: ghostUsed true on Hard', () => {
    expect(validate(sub(fullBuild(hard), true), 800, hard)).toMatchObject({ ok: false, stage: 'ghost' });
  });
  it('ghost: allowed on Easy and Medium', () => {
    expect(validate(sub(fullBuild(easy), true)).ok).toBe(true);
    expect(validate(sub(fullBuild(medium), true), 300, medium).ok).toBe(true);
  });
  it.each([
    ['non-number', '60'], ['NaN', NaN], ['Infinity', Infinity], ['zero', 0],
    ['too fast for block count', 10], ['over 3600', 3601], ['negative', -5],
  ])('time: %s', (_n, t) => {
    expect(validate(sub(fullBuild(easy)), t, easy, 99999)).toMatchObject({ ok: false, stage: 'time' });
  });
  it('time: more than elapsed + tolerance', () => {
    expect(validate(sub(fullBuild(easy)), 100, easy, 94)).toMatchObject({ ok: false, stage: 'time' });
    expect(validate(sub(fullBuild(easy)), 100, easy, 95).ok).toBe(true);
  });
  it('never throws on hostile input', () => {
    const cyc: any = {}; cyc.self = cyc;
    expect(() => validate(cyc)).not.toThrow();
    expect(() => validate({ get build() { throw new Error('x'); }, ghostUsed: false })).not.toThrow();
  });
});

describe('calculateCopyCraftBreakdown', () => {
  const calc = new ScoreCalculatorService();
  const ev = (level: CopyCraftLevel, keep: number, extra = 0) => {
    const b = fullBuild(level).slice(0, keep);
    for (let i = 0; i < extra; i++) b.push({ x: -5, y: i % 9, z: -5 + Math.floor(i / 9), type: 'planks' });
    return evaluateCopyCraftBuild(level, b);
  };
  const score = (l: CopyCraftLevel, e: ReturnType<typeof ev>, t: number, g = false) =>
    calc.calculateCopyCraftBreakdown(e, l, t, g).breakdown.finalScore;
  it('AC22.2 monotone in accuracy and time', () => {
    let prev = -1;
    for (const keep of [0, 10, 30, 50, 70, 82, 83]) {
      const s = score(easy, ev(easy, keep), 200);
      expect(s).toBeGreaterThanOrEqual(prev);
      prev = s;
    }
    let prevT = Infinity;
    for (const t of [10, 100, 300, 400, 900, 3600]) {
      const s = score(easy, ev(easy, 83), t);
      expect(s).toBeLessThanOrEqual(prevT);
      prevT = s;
    }
  });
  it('AC22.3 perfect at target beats any imperfect at any time', () => {
    for (const l of COPYCRAFT_LEVELS) {
      const perfect = score(l, ev(l, l.blocks.length), l.targetTimeSeconds);
      const nearly = score(l, ev(l, l.blocks.length - 1), 1);
      expect(perfect).toBeGreaterThan(nearly);
    }
  });
  it('AC22.4 speed bonus stays within 0.80..1.25', () => {
    for (const t of [1, 300, 3600]) {
      const sb = calc.calculateCopyCraftBreakdown(ev(easy, 83), easy, t, false).breakdown.speedBonus;
      expect(sb).toBeGreaterThanOrEqual(0.8);
      expect(sb).toBeLessThanOrEqual(1.25);
    }
  });
  it('AC22.5 Easy < Medium < Hard at target, never above 6000', () => {
    const s = COPYCRAFT_LEVELS.map((l) => score(l, ev(l, l.blocks.length), l.targetTimeSeconds));
    expect(s[0]).toBeLessThan(s[1] as number);
    expect(s[1]).toBeLessThan(s[2] as number);
    COPYCRAFT_LEVELS.forEach((l) => expect(score(l, ev(l, l.blocks.length), 1)).toBeLessThanOrEqual(6000));
  });
  it('AC22.6 empty or all-wrong build scores 0', () => {
    expect(score(easy, ev(easy, 0), 300)).toBe(0);
    expect(score(easy, ev(easy, 0, 20), 300)).toBe(0);
  });
  it('ghost factor 0.85 applies on Medium only when used', () => {
    const e = ev(medium, medium.blocks.length);
    const base = score(medium, e, 510, false);
    expect(score(medium, e, 510, true)).toBe(Math.round(base * 0.85));
  });
});

describe('GameService CopyCraft', () => {
  function setup(difficulty = 1, startedAgoSeconds = 1000) {
    const game = {
      id: GAME_ID, userId: USER_ID, themeId: 'COPYCRAFT', difficulty, status: GameStatus.InProgress,
      startedAt: new Date(Date.now() - startedAgoSeconds * 1000), attempts: 0, score: 0,
    } as Game;
    const repo = {
      create: jest.fn(async (g: any) => ({ ...game, ...g })),
      getById: jest.fn(async () => game),
      update: jest.fn(async (_id: string, u: any) => ({ ...game, ...u })),
    };
    const tierRepo = { getTier: jest.fn(async () => SubscriptionTier.Free) };
    const rate = {
      checkLimit: jest.fn(async () => undefined),
      incrementUsage: jest.fn(async () => ({ count: 1, resetAt: new Date() })),
      getTierLimit: jest.fn(() => 5),
    };
    const ach = { trackCompletion: jest.fn(async () => []) };
    const pub = { publishGameCompleted: jest.fn(async () => undefined) };
    jest.spyOn(metricsPublisher, 'publishGameCompleted').mockResolvedValue(undefined);
    jest.spyOn(metricsPublisher, 'publishGameStarted').mockResolvedValue(undefined);
    const theme = { validateTheme: jest.fn(async () => true) };
    const svc = new GameService(
      repo as any, theme as any, tierRepo as any, new ScoreCalculatorService(),
      rate as any, ach as any, pub as any
    );
    return { svc, repo, tierRepo, rate, ach, pub, theme };
  }
  const complete = (svc: GameService, submission: unknown, completionTime = 400, extra: any = {}) =>
    svc.completeGame(USER_ID, { gameId: GAME_ID, completionTime, attempts: 1, copycraftSubmission: submission, ...extra } as any, 'player');
  afterEach(() => jest.restoreAllMocks());

  it.each([0, 4, 5, -1])('AC25 startGame difficulty %p is rejected before tier read and rate limit', async (d) => {
    const { svc, tierRepo, rate, repo } = setup();
    await expect(svc.startGame(USER_ID, { themeId: 'COPYCRAFT', difficulty: d })).rejects.toThrow(ValidationError);
    expect(tierRepo.getTier).not.toHaveBeenCalled();
    expect(rate.checkLimit).not.toHaveBeenCalled();
    expect(repo.create).not.toHaveBeenCalled();
  });
  it.each([1, 2, 3])('startGame difficulty %p proceeds on the FREE tier', async (d) => {
    const { svc, repo } = setup();
    await svc.startGame(USER_ID, { themeId: 'COPYCRAFT', difficulty: d });
    expect(repo.create).toHaveBeenCalled();
  });
  it('AC22.1/AC26 scores a perfect Easy build on the server and publishes the event', async () => {
    const { svc, repo, pub } = setup(1, 300);
    const res = await complete(svc, sub(fullBuild(easy)), 300, { score: 999999, accuracy: 0, stars: 0 });
    expect(res.scoreBreakdown!.finalScore).toBe(2400);
    expect(res.copycraft).toMatchObject({ stars: 3, tier: 'MASTER_BUILDER', accuracy: 1, correct: 83, total: 83, extra: 0, ghostUsed: false });
    expect(repo.update).toHaveBeenCalledWith(GAME_ID, expect.objectContaining({ score: 2400, status: GameStatus.Completed }), USER_ID, { requireStatus: GameStatus.InProgress });
    expect(pub.publishGameCompleted).toHaveBeenCalledWith(expect.objectContaining({ gameType: 'COPYCRAFT', difficulty: 'EASY', score: 2400, accuracy: 1 }));
  });
  it('uses the server elapsed time when it exceeds the claimed time', async () => {
    const { svc } = setup(1, 1000);
    const res = await complete(svc, sub(fullBuild(easy)), 300);
    expect(res.copycraft!.stars).toBe(2); // effective time 995 > target 300
  });
  it('AC24 rejects with one generic message, writes nothing, publishes nothing', async () => {
    const bad: unknown[] = [null, sub([]), sub(fullBuild(hard), true), { ...sub(fullBuild(easy)), x: 1 }];
    const msgs = new Set<string>();
    for (const b of bad) {
      const { svc, repo, pub, ach } = setup(b === bad[2] ? 3 : 1, 1000);
      const p = complete(svc, b, 400);
      await expect(p).rejects.toThrow(ValidationError);
      await p.catch((e) => msgs.add(e.message));
      expect(repo.update).not.toHaveBeenCalled();
      expect(pub.publishGameCompleted).not.toHaveBeenCalled();
      expect(ach.trackCompletion).not.toHaveBeenCalled();
    }
    expect(msgs.size).toBe(1);
  });
  it('maps a lost conditional write to the already-completed error without publishing', async () => {
    const { svc, repo, pub } = setup(1, 400);
    repo.update.mockRejectedValueOnce(Object.assign(new Error('c'), { code: 'CONFLICT' }));
    await expect(complete(svc, sub(fullBuild(easy)), 300)).rejects.toThrow(AuthorizationError);
    expect(pub.publishGameCompleted).not.toHaveBeenCalled();
  });
});


