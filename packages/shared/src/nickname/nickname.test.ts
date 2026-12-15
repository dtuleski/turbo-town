import { mulberry32 } from '../challenge/rng';
import {
  NICKNAME_MAX_LENGTH,
  needsNickname,
  nicknameWords,
  publicDisplayName,
  randomNickname,
  suggestNickname,
  validateNickname,
} from './nickname';
import { NICKNAME_ADJECTIVES, NICKNAME_NOUNS } from './words';

const SUB = '0000000a-0000-4000-8000-000000000000';
const SUGGESTION_SHAPE = /^[A-Z][a-z]+[A-Z][a-z]+[1-9][0-9]$/;

describe('suggestNickname', () => {
  it('is deterministic and kid-friendly in shape', () => {
    const a = suggestNickname(SUB);
    expect(suggestNickname(SUB)).toBe(a);
    expect(a).toMatch(SUGGESTION_SHAPE);
    expect(a.length).toBeGreaterThanOrEqual(9);
    expect(a.length).toBeLessThanOrEqual(18);
  });

  it('differs across users', () => {
    const names = new Set<string>();
    for (let i = 0; i < 50; i++) names.add(suggestNickname(`user-${i}`));
    expect(names.size).toBeGreaterThan(40);
  });

  it('every adjective x noun x 10..99 combination passes validation', () => {
    expect(NICKNAME_ADJECTIVES).toHaveLength(32);
    expect(NICKNAME_NOUNS).toHaveLength(32);
    let checked = 0;
    for (const adjective of NICKNAME_ADJECTIVES) {
      expect(adjective.length).toBeLessThanOrEqual(8);
      for (const noun of NICKNAME_NOUNS) {
        expect(noun.length).toBeLessThanOrEqual(8);
        for (let d = 10; d <= 99; d++) {
          const name = `${adjective}${noun}${d}`;
          const result = validateNickname(name);
          if (!result.ok) throw new Error(`${name} rejected with ${result.error}`);
          checked++;
        }
      }
    }
    expect(checked).toBe(92160);
  });
});

describe('randomNickname', () => {
  it('returns valid suggestions with a seeded rng', () => {
    const rng = mulberry32(12345);
    for (let i = 0; i < 200; i++) {
      const name = randomNickname(rng);
      expect(name).toMatch(SUGGESTION_SHAPE);
      expect(validateNickname(name)).toEqual({ ok: true, nickname: name });
    }
  });

  it('works with the default rng', () => {
    expect(randomNickname()).toMatch(SUGGESTION_SHAPE);
  });
});

describe('nicknameWords', () => {
  it('splits at underscores, case changes and letter/digit changes', () => {
    expect(nicknameWords('Classic_Bass')).toEqual(['classic', 'bass']);
    expect(nicknameWords('BigCock7')).toEqual(['big', 'cock', '7']);
    expect(nicknameWords('BlueRocket42')).toEqual(['blue', 'rocket', '42']);
    expect(nicknameWords('__a__b')).toEqual(['a', 'b']);
    expect(nicknameWords('')).toEqual([]);
  });
});

describe('validateNickname', () => {
  const ok = (raw: unknown, current?: string) =>
    validateNickname(raw, current === undefined ? {} : { current });
  const errorOf = (raw: unknown, current?: string) => {
    const result = ok(raw, current);
    return result.ok ? null : result.error;
  };

  it('trims and accepts a normal name', () => {
    expect(ok('  ana_s ')).toEqual({ ok: true, nickname: 'ana_s' });
  });

  it('rejects bad lengths and non-strings', () => {
    expect(errorOf('ab')).toBe('NICKNAME_LENGTH');
    expect(errorOf('a'.repeat(NICKNAME_MAX_LENGTH + 1))).toBe('NICKNAME_LENGTH');
    expect(errorOf('   ')).toBe('NICKNAME_LENGTH');
    expect(errorOf(42)).toBe('NICKNAME_LENGTH');
    expect(errorOf(null)).toBe('NICKNAME_LENGTH');
    expect(errorOf(undefined)).toBe('NICKNAME_LENGTH');
    expect(errorOf('a'.repeat(NICKNAME_MAX_LENGTH))).toBeNull();
  });

  it('rejects characters outside A-Z, a-z, 0-9 and _', () => {
    for (const name of ['blue rocket', 'José', 'bad-name', '<b>hi</b>', 'emoji😀x']) {
      expect(errorOf(name)).toBe('NICKNAME_CHARS');
    }
  });

  it('rejects reserved names and Cognito-looking ids', () => {
    for (const name of [
      'Admin',
      'admin_99',
      'Administrator',
      'Dashden_Fan',
      'Google_123',
      'SignInWithApple_9',
      'facebook_1',
      'dtuleski',
      'BenTuleski',
      'User42',
      'Support_Team',
      'unknown',
    ]) {
      expect(errorOf(name)).toBe('NICKNAME_NOT_ALLOWED');
    }
  });

  it('rejects blocked words, including leet spellings and whole words', () => {
    for (const name of ['sh1tface', 'BigCock', 'kick_ass', 'Fuck_you', 'pendejo', 'Merda123', 'b00bs']) {
      expect(errorOf(name)).toBe('NICKNAME_NOT_ALLOWED');
    }
  });

  it('accepts names that only contain a whole-word entry inside a longer word', () => {
    for (const name of ['Peacock', 'Grasshopper', 'Classic_Bass', 'GrapeJuice', 'BlueRocket42']) {
      expect(errorOf(name)).toBeNull();
    }
  });

  it('lets a player keep or re-case their own name', () => {
    expect(ok('DTuleski', 'dtuleski')).toEqual({ ok: true, nickname: 'DTuleski' });
    expect(errorOf('DTuleski', 'someone')).toBe('NICKNAME_NOT_ALLOWED');
    // Length and characters still apply to the own name.
    expect(errorOf('a b', 'a b')).toBe('NICKNAME_CHARS');
  });
});

describe('publicDisplayName', () => {
  it('uses preferred_username, then nickname, then name, then given_name', () => {
    const all = { preferred_username: 'pu', nickname: 'nn', name: 'Full Name', given_name: 'Ana', sub: SUB };
    expect(publicDisplayName(all)).toBe('pu');
    expect(publicDisplayName({ ...all, preferred_username: undefined })).toBe('nn');
    expect(publicDisplayName({ ...all, preferred_username: undefined, nickname: '' })).toBe('Full Name');
    expect(publicDisplayName({ given_name: ' Ana ', sub: SUB })).toBe('Ana');
  });

  it('skips federated ids, values with @ and blanks', () => {
    expect(
      publicDisplayName({
        preferred_username: 'Google_1234',
        nickname: 'SignInWithApple_99',
        name: 'kid@example.com',
        given_name: '   ',
        sub: SUB,
      })
    ).toBe(suggestNickname(SUB));
  });

  it('falls back to the suggestion, never to the email or the Cognito username', () => {
    const attrs = {
      sub: SUB,
      email: 'x@privaterelay.appleid.com',
      'cognito:username': 'SignInWithApple_000111',
    };
    const name = publicDisplayName(attrs);
    expect(name).toBe(suggestNickname(SUB));
    expect(name).not.toContain('privaterelay');
    expect(name).not.toContain('SignInWithApple');
  });

  it('returns an empty string without a name or a sub', () => {
    expect(publicDisplayName({ email: 'a@b.c' })).toBe('');
    expect(publicDisplayName({ sub: '' })).toBe('');
    expect(publicDisplayName({ sub: 42 })).toBe('');
  });
});

describe('needsNickname', () => {
  it('is true only when none of the four name fields is usable', () => {
    expect(needsNickname({ sub: SUB, email: 'a@b.c' })).toBe(true);
    expect(needsNickname({ sub: SUB, preferred_username: 'Google_1', name: 'x@y.z' })).toBe(true);
    expect(needsNickname({ sub: SUB, given_name: 'Ana' })).toBe(false);
    expect(needsNickname({ sub: SUB, name: 'Ana Silva' })).toBe(false);
    expect(needsNickname({ sub: SUB, nickname: 'ana' })).toBe(false);
    expect(needsNickname({ sub: SUB, preferred_username: 'ana_s' })).toBe(false);
  });
});
