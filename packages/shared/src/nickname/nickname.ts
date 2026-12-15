/**
 * Nicknames - the public display name rule, suggested nicknames and nickname validation.
 *
 * The server (services/game setNickname) is the authority: it runs validateNickname and then
 * checks uniqueness. Clients call the same rules only for instant feedback. The Flutter app has a
 * Dart port (apps/mobile/lib/auth/nickname.dart) checked against the golden fixture written by
 * nickname.fixture.test.ts.
 *
 * No dependencies and no ES2021+ APIs: apps/web type-checks this source with lib ES2020.
 */
import { seedFrom } from '../challenge/rng';
import {
  FEDERATED_USERNAME_PREFIXES,
  NICKNAME_BLOCKED_STEMS,
  NICKNAME_BLOCKED_WORDS,
  NICKNAME_RESERVED,
  NICKNAME_RESERVED_PREFIXES,
} from './blocklist';
import { NICKNAME_ADJECTIVES, NICKNAME_NOUNS } from './words';

export const NICKNAME_MIN_LENGTH = 3;
export const NICKNAME_MAX_LENGTH = 20;
/** Same characters as sign-up usernames: ASCII letters, digits and underscore. */
export const NICKNAME_PATTERN = /^[A-Za-z0-9_]+$/;

export type NicknameErrorCode =
  | 'NICKNAME_LENGTH'
  | 'NICKNAME_CHARS'
  | 'NICKNAME_NOT_ALLOWED'
  | 'NICKNAME_TAKEN';

export type NicknameValidation =
  | { ok: true; nickname: string }
  | { ok: false; error: NicknameErrorCode };

/** Attributes read, in order, for the public display name. Email is never one of them. */
const DISPLAY_NAME_FIELDS = ['preferred_username', 'nickname', 'name', 'given_name'] as const;

const LEET: Readonly<Record<string, string>> = {
  '0': 'o',
  '1': 'i',
  '3': 'e',
  '4': 'a',
  '5': 's',
  '7': 't',
  '8': 'b',
};

/** True for a Cognito username of a federated user (Google_..., SignInWithApple_...). */
export function isFederatedUsername(value: string): boolean {
  const lower = value.toLowerCase();
  return FEDERATED_USERNAME_PREFIXES.some((prefix) => lower.startsWith(prefix));
}

/** Deterministic suggestion for a user id (Cognito sub), e.g. "BlueRocket42". */
export function suggestNickname(sub: string): string {
  const h = seedFrom(sub);
  const adjective = NICKNAME_ADJECTIVES[h % NICKNAME_ADJECTIVES.length] as string;
  const noun = NICKNAME_NOUNS[Math.floor(h / 32) % NICKNAME_NOUNS.length] as string;
  const digits = 10 + (Math.floor(h / 1024) % 90);
  return `${adjective}${noun}${digits}`;
}

/** A random suggestion ("Try another"). */
export function randomNickname(rng: () => number = Math.random): string {
  const adjective = NICKNAME_ADJECTIVES[
    Math.floor(rng() * NICKNAME_ADJECTIVES.length)
  ] as string;
  const noun = NICKNAME_NOUNS[Math.floor(rng() * NICKNAME_NOUNS.length)] as string;
  const digits = 10 + Math.floor(rng() * 90);
  return `${adjective}${noun}${digits}`;
}

function isLower(ch: string): boolean {
  return ch >= 'a' && ch <= 'z';
}

function isUpper(ch: string): boolean {
  return ch >= 'A' && ch <= 'Z';
}

function isDigit(ch: string): boolean {
  return ch >= '0' && ch <= '9';
}

function isLetter(ch: string): boolean {
  return isLower(ch) || isUpper(ch);
}

/**
 * Lowercased words of a name, split at "_", at lower-to-upper case changes and at letter/digit
 * changes: "Classic_Bass" -> ["classic", "bass"], "BigCock7" -> ["big", "cock", "7"].
 */
export function nicknameWords(value: string): string[] {
  const words: string[] = [];
  let current = '';
  let prev = '';
  for (let i = 0; i < value.length; i++) {
    const ch = value.charAt(i);
    if (ch === '_') {
      if (current) words.push(current.toLowerCase());
      current = '';
      prev = '';
      continue;
    }
    const boundary =
      (isLower(prev) && isUpper(ch)) ||
      (isLetter(prev) && isDigit(ch)) ||
      (isDigit(prev) && isLetter(ch));
    if (current && boundary) {
      words.push(current.toLowerCase());
      current = '';
    }
    current += ch;
    prev = ch;
  }
  if (current) words.push(current.toLowerCase());
  return words;
}

function isReserved(nickname: string): boolean {
  const lower = nickname.toLowerCase();
  if (isFederatedUsername(lower)) return true;
  const letters = lower.replace(/[_0-9]/g, '');
  if (NICKNAME_RESERVED.indexOf(letters) !== -1) return true;
  return NICKNAME_RESERVED_PREFIXES.some((prefix) => letters.startsWith(prefix));
}

function isBlocked(nickname: string): boolean {
  const lower = nickname.toLowerCase().replace(/_/g, '');
  let folded = '';
  for (let i = 0; i < lower.length; i++) {
    const ch = lower.charAt(i);
    folded += LEET[ch] ?? ch;
  }
  if (NICKNAME_BLOCKED_STEMS.some((stem) => folded.indexOf(stem) !== -1)) return true;
  return nicknameWords(nickname).some((word) => NICKNAME_BLOCKED_WORDS.indexOf(word) !== -1);
}

/**
 * Validates a nickname. Rules, in order (the first failure is returned):
 * 1-2. a string, trimmed, 3 to 20 characters (NICKNAME_LENGTH);
 * 3. only A-Z, a-z, 0-9 and "_" (NICKNAME_CHARS);
 * 4. equal to `current` ignoring case: accepted without rules 5-6 (keep or re-case your own name);
 * 5-6. not reserved and not blocked (NICKNAME_NOT_ALLOWED).
 * Uniqueness (NICKNAME_TAKEN) needs the user list and is checked by the server.
 */
export function validateNickname(
  raw: unknown,
  opts: { current?: string } = {}
): NicknameValidation {
  if (typeof raw !== 'string') return { ok: false, error: 'NICKNAME_LENGTH' };
  const nickname = raw.trim();
  if (nickname.length < NICKNAME_MIN_LENGTH || nickname.length > NICKNAME_MAX_LENGTH) {
    return { ok: false, error: 'NICKNAME_LENGTH' };
  }
  if (!NICKNAME_PATTERN.test(nickname)) return { ok: false, error: 'NICKNAME_CHARS' };
  if (opts.current && nickname.toLowerCase() === opts.current.toLowerCase()) {
    return { ok: true, nickname };
  }
  if (isReserved(nickname) || isBlocked(nickname)) {
    return { ok: false, error: 'NICKNAME_NOT_ALLOWED' };
  }
  return { ok: true, nickname };
}

function usableName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.indexOf('@') !== -1 || isFederatedUsername(trimmed)) return null;
  return trimmed;
}

function firstUsableName(attrs: Readonly<Record<string, unknown>>): string | null {
  for (const field of DISPLAY_NAME_FIELDS) {
    const name = usableName(attrs[field]);
    if (name) return name;
  }
  return null;
}

/**
 * The name other players see: the first usable preferred_username, nickname, name or given_name
 * (non-empty, no "@", not a federated Cognito id), else the suggestion for `sub`, else ''.
 * The email, the Apple private-relay address and the Cognito username are never used.
 */
export function publicDisplayName(attrs: Readonly<Record<string, unknown>>): string {
  const name = firstUsableName(attrs);
  if (name) return name;
  const sub = attrs['sub'];
  return typeof sub === 'string' && sub ? suggestNickname(sub) : '';
}

/** True when the user has no usable name of their own and should be offered a nickname. */
export function needsNickname(attrs: Readonly<Record<string, unknown>>): boolean {
  return firstUsableName(attrs) === null;
}
