/**
 * Golden fixture for the Flutter port (apps/mobile/lib/auth/nickname.dart). The Dart test
 * apps/mobile/test/auth/nickname_test.dart reads the same file, so both sides must agree.
 *
 * Regenerate after changing the lists or the rules (cwd packages/shared, PowerShell):
 *   $env:WRITE_NICKNAME_FIXTURE='1'; npx jest src/nickname --ci; Remove-Item Env:WRITE_NICKNAME_FIXTURE
 * The subs are synthetic.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import {
  FEDERATED_USERNAME_PREFIXES,
  NICKNAME_BLOCKED_STEMS,
  NICKNAME_BLOCKED_WORDS,
  NICKNAME_RESERVED,
  NICKNAME_RESERVED_PREFIXES,
} from './blocklist';
import { suggestNickname, validateNickname } from './nickname';
import { NICKNAME_ADJECTIVES, NICKNAME_NOUNS } from './words';

const FIXTURE = join(__dirname, '../../../../apps/mobile/test/fixtures/nickname_golden.json');

const VALIDATION_INPUTS: Array<{ input: string | null; current?: string }> = [
  { input: '  ana_s ' },
  { input: 'BlueRocket42' },
  { input: 'Peacock' },
  { input: 'Grasshopper' },
  { input: 'Classic_Bass' },
  { input: 'GrapeJuice' },
  { input: 'abc' },
  { input: 'a'.repeat(20) },
  { input: 'ab' },
  { input: 'a'.repeat(21) },
  { input: '   ' },
  { input: null },
  { input: 'blue rocket' },
  { input: 'José' },
  { input: 'bad-name' },
  { input: 'Admin' },
  { input: 'admin_99' },
  { input: 'Administrator' },
  { input: 'Dashden_Fan' },
  { input: 'Google_123' },
  { input: 'SignInWithApple_9' },
  { input: 'facebook_1' },
  { input: 'dtuleski' },
  { input: 'User42' },
  { input: 'Support_Team' },
  { input: 'sh1tface' },
  { input: 'BigCock' },
  { input: 'kick_ass' },
  { input: 'Fuck_you' },
  { input: 'pendejo' },
  { input: 'Merda123' },
  { input: 'b00bs' },
  { input: 'DTuleski', current: 'dtuleski' },
  { input: 'DTuleski', current: 'someone' },
  { input: 'a b', current: 'a b' },
];

function buildFixture() {
  const suggestions = [];
  for (let i = 0; i < 20; i++) {
    const sub = `${i.toString(16).padStart(8, '0')}-0000-4000-8000-000000000000`;
    suggestions.push({ sub, nickname: suggestNickname(sub) });
  }
  const validations = VALIDATION_INPUTS.map(({ input, current }) => {
    const result = validateNickname(input, current === undefined ? {} : { current });
    return {
      input,
      ...(current === undefined ? {} : { current }),
      error: result.ok ? null : result.error,
      nickname: result.ok ? result.nickname : null,
    };
  });
  return {
    adjectives: [...NICKNAME_ADJECTIVES],
    nouns: [...NICKNAME_NOUNS],
    blockedStems: [...NICKNAME_BLOCKED_STEMS],
    blockedWords: [...NICKNAME_BLOCKED_WORDS],
    reserved: [...NICKNAME_RESERVED],
    reservedPrefixes: [...NICKNAME_RESERVED_PREFIXES],
    federatedPrefixes: [...FEDERATED_USERNAME_PREFIXES],
    suggestions,
    validations,
  };
}

describe('nickname golden fixture (shared with the Flutter app)', () => {
  it('apps/mobile/test/fixtures/nickname_golden.json is up to date', () => {
    const data = buildFixture();
    if (process.env.WRITE_NICKNAME_FIXTURE === '1') {
      mkdirSync(dirname(FIXTURE), { recursive: true });
      writeFileSync(FIXTURE, JSON.stringify(data, null, 2) + '\n', 'utf8');
    }
    const committed = JSON.parse(readFileSync(FIXTURE, 'utf8'));
    expect(committed).toEqual(data);
  });
});
