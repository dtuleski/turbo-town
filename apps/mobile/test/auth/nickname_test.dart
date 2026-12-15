import 'dart:convert';
import 'dart:io';

import 'package:dashden_mobile/auth/nickname.dart';
import 'package:flutter_test/flutter_test.dart';

import '../helpers/lcg_random.dart';

/// Parity with packages/shared/src/nickname: the fixture is written by the
/// shared package's nickname.fixture.test.ts from the TypeScript rules.
Map<String, dynamic> _fixture() =>
    jsonDecode(File('test/fixtures/nickname_golden.json').readAsStringSync())
        as Map<String, dynamic>;

List<String> _strings(Object? list) => (list as List).cast<String>();

void main() {
  final fixture = _fixture();

  test('word lists, blocklist and reserved names match the TypeScript', () {
    expect(kNicknameAdjectives, _strings(fixture['adjectives']));
    expect(kNicknameNouns, _strings(fixture['nouns']));
    expect(kNicknameBlockedStems, _strings(fixture['blockedStems']));
    expect(kNicknameBlockedWords, _strings(fixture['blockedWords']));
    expect(kNicknameReserved, _strings(fixture['reserved']));
    expect(kNicknameReservedPrefixes, _strings(fixture['reservedPrefixes']));
    expect(kFederatedUsernamePrefixes, _strings(fixture['federatedPrefixes']));
  });

  test('suggestions match the TypeScript for every fixture sub', () {
    final suggestions = (fixture['suggestions'] as List).cast<Map<String, dynamic>>();
    expect(suggestions, isNotEmpty);
    for (final s in suggestions) {
      expect(suggestNickname(s['sub'] as String), s['nickname'], reason: s['sub'] as String);
    }
  });

  test('validation verdicts match the TypeScript', () {
    final validations = (fixture['validations'] as List).cast<Map<String, dynamic>>();
    expect(validations, isNotEmpty);
    for (final v in validations) {
      final input = v['input'] as String?;
      final error = validateNickname(input, current: v['current'] as String?);
      expect(error?.code, v['error'], reason: 'input "$input"');
      if (error == null) expect(input!.trim(), v['nickname'], reason: 'input "$input"');
    }
  });

  test('random suggestions are valid', () {
    final random = LcgRandom(42);
    for (var i = 0; i < 200; i++) {
      final name = randomNickname(random);
      expect(validateNickname(name), isNull, reason: name);
      expect(RegExp(r'^[A-Z][a-z]+[A-Z][a-z]+[1-9][0-9]$').hasMatch(name), isTrue, reason: name);
    }
  });

  test('error codes round-trip', () {
    for (final e in NicknameError.values) {
      expect(nicknameErrorFromCode(e.code), e);
    }
    expect(nicknameErrorFromCode('INTERNAL_ERROR'), isNull);
    expect(nicknameErrorFromCode(null), isNull);
  });

  test('nicknameWords splits like the TypeScript', () {
    expect(nicknameWords('Classic_Bass'), ['classic', 'bass']);
    expect(nicknameWords('BigCock7'), ['big', 'cock', '7']);
    expect(nicknameWords('__a__b'), ['a', 'b']);
    expect(nicknameWords(''), isEmpty);
  });
}
