/**
 * Nicknames - a basic blocklist (en/es/pt) and reserved names. Not exhaustive: it stops the common
 * offensive words and names that could pass for staff or for a Cognito id. The Flutter app keeps a
 * copy in apps/mobile/lib/auth/nickname.dart, checked against the golden fixture.
 */

/** Blocked anywhere in the name, after lowercasing, removing "_" and mapping leet digits. */
export const NICKNAME_BLOCKED_STEMS: readonly string[] = [
  'fuck', 'shit', 'bitch', 'cunt', 'nigg', 'fagg', 'porn', 'sex', 'penis', 'vagina',
  'dick', 'pussy', 'whore', 'slut', 'bastard', 'wank', 'twat', 'boob', 'nazi', 'hitler',
  'kkk', 'puta', 'puto', 'mierda', 'pendej', 'cabron', 'verga', 'chinga', 'marica', 'joder',
  'porra', 'caralh', 'buceta', 'merda', 'foder', 'foda', 'viado', 'cuzao', 'piroca', 'xoxota',
  'bosta',
];

/**
 * Blocked only as a whole word (split at "_", lower-to-upper case changes and letter/digit
 * changes), so names like Peacock, Grasshopper or Classic stay allowed.
 */
export const NICKNAME_BLOCKED_WORDS: readonly string[] = [
  'ass', 'asses', 'cock', 'cum', 'tit', 'tits', 'fag', 'rape', 'damn', 'crap', 'hoe', 'culo',
];

/** Reserved, compared after lowercasing and removing "_" and digits. */
export const NICKNAME_RESERVED: readonly string[] = [
  'admin', 'administrator', 'dashden', 'moderator', 'mod', 'support', 'staff', 'official',
  'system', 'root', 'null', 'undefined', 'unknown', 'player', 'user', 'guest', 'anonymous',
  'deleted', 'dtuleski', 'bentuleski',
];

/** Reserved prefixes, compared after lowercasing and removing "_" and digits. */
export const NICKNAME_RESERVED_PREFIXES: readonly string[] = [
  'admin', 'dashden', 'moderator', 'official', 'support',
];

/** Cognito usernames of federated users start with the provider name and "_" (lowercased here). */
export const FEDERATED_USERNAME_PREFIXES: readonly string[] = [
  'google_', 'signinwithapple_', 'facebook_', 'loginwithamazon_',
];
