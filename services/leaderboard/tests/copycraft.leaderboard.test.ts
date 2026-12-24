/**
 * U2 - CopyCraft leaderboard acceptance (AC27.1) and filtered history paging (D9).
 */
import { LeaderboardRepository } from '../src/repositories/leaderboard.repository';
import { ScoringService } from '../src/services/scoring.service';
import { GameType, Difficulty } from '../src/types';
import { DynamoDBClient, QueryCommand } from '@aws-sdk/client-dynamodb';

jest.mock('@aws-sdk/client-dynamodb');

describe('CopyCraft leaderboard', () => {
  it('GameType.COPYCRAFT matches the Game Service theme id', () => {
    expect(GameType.COPYCRAFT).toBe('COPYCRAFT');
  });
  describe('ScoringService.validateScore', () => {
    const scoring = new ScoringService();
    it.each([0, 2400, 6000])('accepts score %d at 1..3600 s', (score) => {
      for (const t of [1, 601, 3600]) {
        expect(scoring.validateScore(GameType.COPYCRAFT, score, t, 0.8).valid).toBe(true);
      }
    });
    it('rejects out-of-range values', () => {
      expect(scoring.validateScore(GameType.COPYCRAFT, 6001, 90, 0.8).valid).toBe(false);
      expect(scoring.validateScore(GameType.COPYCRAFT, -1, 90, 0.8).valid).toBe(false);
      expect(scoring.validateScore(GameType.COPYCRAFT, 2400, 3601, 0.8).valid).toBe(false);
    });
    it('calculates a breakdown for each difficulty without throwing', () => {
      for (const d of [Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD]) {
        expect(() => scoring.calculateScore({ gameType: GameType.COPYCRAFT, difficulty: d, completionTime: 300, performanceMetrics: { attempts: 1 } as any })).not.toThrow();
      }
    });
  });
  describe('queryUserHistory paging', () => {
    let send: jest.Mock;
    let repo: LeaderboardRepository;
    beforeEach(() => {
      send = jest.fn();
      (DynamoDBClient as jest.Mock).mockImplementation(() => ({ send }));
      repo = new LeaderboardRepository('T');
    });
    const item = (n: number) => ({ gameType: { S: 'COPYCRAFT' }, userId: { S: 'u' }, score: { N: String(n) } });
    it('follows LastEvaluatedKey for a filtered query until the limit is met', async () => {
      send
        .mockResolvedValueOnce({ Items: [], LastEvaluatedKey: { k: { S: '1' } } })
        .mockResolvedValueOnce({ Items: [item(1), item(2)], LastEvaluatedKey: { k: { S: '2' } } })
        .mockResolvedValueOnce({ Items: [item(3)] });
      const result = await repo.queryUserHistory('u', GameType.COPYCRAFT, 3);
      expect(result).toHaveLength(3);
      expect(send).toHaveBeenCalledTimes(3);
      expect((QueryCommand as unknown as jest.Mock).mock.calls[1][0].ExclusiveStartKey).toEqual({ k: { S: '1' } });
    });
    it('stops paging once the limit is reached and trims to it', async () => {
      send.mockResolvedValueOnce({ Items: [item(1), item(2), item(3)], LastEvaluatedKey: { k: { S: '1' } } });
      expect(await repo.queryUserHistory('u', GameType.COPYCRAFT, 2)).toHaveLength(2);
      expect(send).toHaveBeenCalledTimes(1);
    });
    it('does not page an unfiltered query', async () => {
      send.mockResolvedValueOnce({ Items: [item(1)], LastEvaluatedKey: { k: { S: '1' } } });
      expect(await repo.queryUserHistory('u')).toHaveLength(1);
      expect(send).toHaveBeenCalledTimes(1);
    });
  });
});


