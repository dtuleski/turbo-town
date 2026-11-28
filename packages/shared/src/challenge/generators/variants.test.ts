import { eligibleRotation } from '../rotation';
import { CHALLENGE_VARIANTS, expectedTotals, generateContent, variantForAttempt } from './index';

const DAY = '2026-11-28';

describe('challenge variants', () => {
  it('maps attempts 1..5 to variants 0..4 and then starts over', () => {
    expect([1, 2, 3, 4, 5, 6, 7].map(variantForAttempt)).toEqual([0, 1, 2, 3, 4, 0, 1]);
    expect(variantForAttempt(0)).toBe(0);
    expect(variantForAttempt(Number.NaN)).toBe(0);
  });

  it('keeps variant 0 equal to the original day content', () => {
    for (const entry of eligibleRotation()) {
      expect(generateContent(entry, DAY, 0)).toEqual(generateContent(entry, DAY));
    }
  });

  it('is deterministic for a variant', () => {
    for (const entry of eligibleRotation()) {
      expect(generateContent(entry, DAY, 3)).toEqual(generateContent(entry, DAY, 3));
    }
  });

  it('gives different puzzles for each variant, except code-a-bot', () => {
    for (const entry of eligibleRotation()) {
      const all = Array.from({ length: CHALLENGE_VARIANTS }, (_, v) => JSON.stringify(generateContent(entry, DAY, v)));
      const distinct = new Set(all).size;
      if (entry.gameId === 'code-a-bot') continue;
      expect({ game: entry.gameId, distinct }).toEqual({ game: entry.gameId, distinct: CHALLENGE_VARIANTS });
    }
  });

  it('wraps a variant above the range instead of failing', () => {
    const entry = eligibleRotation()[0]!;
    expect(generateContent(entry, DAY, CHALLENGE_VARIANTS + 1)).toEqual(generateContent(entry, DAY, 1));
    expect(() => expectedTotals(generateContent(entry, DAY, 2))).not.toThrow();
  });
});
