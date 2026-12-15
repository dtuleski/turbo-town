import 'dart:math';

/// Nicknames: Dart port of `packages/shared/src/nickname` (web and server).
///
/// The server (`setNickname`) is the authority: it runs the same rules and
/// checks uniqueness. The app uses them for instant feedback and for the
/// suggested name. `test/fixtures/nickname_golden.json` (written by the
/// shared package's tests) keeps the lists and results in step with the
/// TypeScript.

/// Kid-friendly words for suggestions. The order is part of the contract:
/// [suggestNickname] indexes into these lists.
const List<String> kNicknameAdjectives = [
  'Blue', 'Brave', 'Bright', 'Bouncy', 'Calm', 'Clever', 'Cosmic', 'Cozy',
  'Daring', 'Dizzy', 'Eager', 'Fancy', 'Fluffy', 'Friendly', 'Gentle', 'Giggly',
  'Golden', 'Happy', 'Jolly', 'Lucky', 'Mighty', 'Noble', 'Peppy', 'Quick',
  'Silver', 'Sleepy', 'Speedy', 'Sunny', 'Super', 'Swift', 'Witty', 'Zippy',
];

const List<String> kNicknameNouns = [
  'Badger', 'Beaver', 'Comet', 'Dolphin', 'Dragon', 'Falcon', 'Fox', 'Gecko',
  'Hippo', 'Jaguar', 'Kitten', 'Koala', 'Lion', 'Llama', 'Moose', 'Narwhal',
  'Otter', 'Owl', 'Panda', 'Penguin', 'Pirate', 'Planet', 'Puffin', 'Rabbit',
  'Robot', 'Rocket', 'Squid', 'Tiger', 'Turtle', 'Unicorn', 'Wizard', 'Yeti',
];

/// Blocked anywhere, after lowercasing, removing "_" and mapping leet digits.
const List<String> kNicknameBlockedStems = [
  'fuck', 'shit', 'bitch', 'cunt', 'nigg', 'fagg', 'porn', 'sex', 'penis', 'vagina',
  'dick', 'pussy', 'whore', 'slut', 'bastard', 'wank', 'twat', 'boob', 'nazi', 'hitler',
  'kkk', 'puta', 'puto', 'mierda', 'pendej', 'cabron', 'verga', 'chinga', 'marica', 'joder',
  'porra', 'caralh', 'buceta', 'merda', 'foder', 'foda', 'viado', 'cuzao', 'piroca', 'xoxota',
  'bosta',
];

/// Blocked only as a whole word (see [nicknameWords]).
const List<String> kNicknameBlockedWords = [
  'ass', 'asses', 'cock', 'cum', 'tit', 'tits', 'fag', 'rape', 'damn', 'crap', 'hoe', 'culo',
];

/// Reserved, compared after lowercasing and removing "_" and digits.
const List<String> kNicknameReserved = [
  'admin', 'administrator', 'dashden', 'moderator', 'mod', 'support', 'staff', 'official',
  'system', 'root', 'null', 'undefined', 'unknown', 'player', 'user', 'guest', 'anonymous',
  'deleted', 'dtuleski', 'bentuleski',
];

const List<String> kNicknameReservedPrefixes = [
  'admin', 'dashden', 'moderator', 'official', 'support',
];

/// Cognito usernames of federated users (lowercased prefixes).
const List<String> kFederatedUsernamePrefixes = [
  'google_', 'signinwithapple_', 'facebook_', 'loginwithamazon_',
];

const int kNicknameMinLength = 3;
const int kNicknameMaxLength = 20;
final RegExp _nicknamePattern = RegExp(r'^[A-Za-z0-9_]+$');

const Map<String, String> _leet = {
  '0': 'o',
  '1': 'i',
  '3': 'e',
  '4': 'a',
  '5': 's',
  '7': 't',
  '8': 'b',
};

/// Server error codes of `setNickname` (web `NicknameErrorCode`).
enum NicknameError {
  length('NICKNAME_LENGTH'),
  chars('NICKNAME_CHARS'),
  notAllowed('NICKNAME_NOT_ALLOWED'),
  taken('NICKNAME_TAKEN');

  const NicknameError(this.code);
  final String code;
}

/// The [NicknameError] for a server code, or null for any other code.
NicknameError? nicknameErrorFromCode(String? code) {
  for (final e in NicknameError.values) {
    if (e.code == code) return e;
  }
  return null;
}

/// 32-bit FNV-1a over UTF-16 code units (same as the shared `seedFrom`).
int nicknameSeed(String text) {
  var h = 0x811c9dc5;
  for (final c in text.codeUnits) {
    h ^= c;
    h = (h * 0x01000193) & 0xFFFFFFFF;
  }
  return h;
}

/// Deterministic suggestion for a user id (Cognito sub), e.g. "BlueRocket42".
String suggestNickname(String sub) {
  final h = nicknameSeed(sub);
  final adjective = kNicknameAdjectives[h % kNicknameAdjectives.length];
  final noun = kNicknameNouns[(h ~/ 32) % kNicknameNouns.length];
  final digits = 10 + (h ~/ 1024) % 90;
  return '$adjective$noun$digits';
}

/// A random suggestion ("Try another").
String randomNickname([Random? random]) {
  final r = random ?? Random();
  final adjective = kNicknameAdjectives[r.nextInt(kNicknameAdjectives.length)];
  final noun = kNicknameNouns[r.nextInt(kNicknameNouns.length)];
  final digits = 10 + r.nextInt(90);
  return '$adjective$noun$digits';
}

/// True for a Cognito username of a federated user (Google_..., SignInWithApple_...).
bool isFederatedUsername(String value) {
  final lower = value.toLowerCase();
  return kFederatedUsernamePrefixes.any(lower.startsWith);
}

bool _isLower(int c) => c >= 0x61 && c <= 0x7a;
bool _isUpper(int c) => c >= 0x41 && c <= 0x5a;
bool _isDigit(int c) => c >= 0x30 && c <= 0x39;
bool _isLetter(int c) => _isLower(c) || _isUpper(c);

/// Lowercased words of a name, split at "_", at lower-to-upper case changes
/// and at letter/digit changes: "Classic_Bass" -> [classic, bass].
List<String> nicknameWords(String value) {
  final words = <String>[];
  final current = StringBuffer();
  int? prev;
  for (final c in value.codeUnits) {
    if (c == 0x5f) {
      if (current.isNotEmpty) words.add(current.toString().toLowerCase());
      current.clear();
      prev = null;
      continue;
    }
    final p = prev;
    final boundary = p != null &&
        ((_isLower(p) && _isUpper(c)) ||
            (_isLetter(p) && _isDigit(c)) ||
            (_isDigit(p) && _isLetter(c)));
    if (current.isNotEmpty && boundary) {
      words.add(current.toString().toLowerCase());
      current.clear();
    }
    current.writeCharCode(c);
    prev = c;
  }
  if (current.isNotEmpty) words.add(current.toString().toLowerCase());
  return words;
}

bool _isReserved(String nickname) {
  final lower = nickname.toLowerCase();
  if (isFederatedUsername(lower)) return true;
  final letters = lower.replaceAll(RegExp(r'[_0-9]'), '');
  if (kNicknameReserved.contains(letters)) return true;
  return kNicknameReservedPrefixes.any(letters.startsWith);
}

bool _isBlocked(String nickname) {
  final lower = nickname.toLowerCase().replaceAll('_', '');
  final folded = StringBuffer();
  for (final ch in lower.split('')) {
    folded.write(_leet[ch] ?? ch);
  }
  final text = folded.toString();
  if (kNicknameBlockedStems.any(text.contains)) return true;
  return nicknameWords(nickname).any(kNicknameBlockedWords.contains);
}

/// Validates a nickname with the server's rules, in the same order. Null when
/// it is valid. [current] is the player's own name: re-casing it is allowed.
/// Uniqueness ([NicknameError.taken]) is only known to the server.
NicknameError? validateNickname(String? value, {String? current}) {
  if (value == null) return NicknameError.length;
  final nickname = value.trim();
  if (nickname.length < kNicknameMinLength || nickname.length > kNicknameMaxLength) {
    return NicknameError.length;
  }
  if (!_nicknamePattern.hasMatch(nickname)) return NicknameError.chars;
  if (current != null &&
      current.isNotEmpty &&
      nickname.toLowerCase() == current.toLowerCase()) {
    return null;
  }
  if (_isReserved(nickname) || _isBlocked(nickname)) return NicknameError.notAllowed;
  return null;
}
