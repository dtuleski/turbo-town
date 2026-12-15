import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:dashden_mobile/auth/display_name.dart';
import 'package:dashden_mobile/auth/nickname.dart';

String _jwt(Map<String, dynamic> claims) {
  String enc(Object o) => base64Url.encode(utf8.encode(json.encode(o))).replaceAll('=', '');
  return '${enc({'alg': 'none'})}.${enc(claims)}.sig';
}

const _sub = '00000005-0000-4000-8000-000000000000';

void main() {
  group('displayNameFromClaims', () {
    test('Google user: uses name, never the Google_ username', () {
      expect(
        displayNameFromClaims({
          'cognito:username': 'Google_106845269312397681840',
          'preferred_username': 'Google_106845269312397681840',
          'name': 'Ana Silva',
          'email': 'ana@example.com',
        }),
        'Ana Silva',
      );
    });

    test('Google user without name uses given_name; never the email prefix', () {
      expect(
        displayNameFromClaims({
          'cognito:username': 'Google_1',
          'given_name': 'Ana',
        }),
        'Ana',
      );
      expect(
        displayNameFromClaims({
          'cognito:username': 'Google_1',
          'email': 'ana@example.com',
        }),
        isNull,
      );
      expect(
        displayNameFromClaims({
          'sub': _sub,
          'cognito:username': 'Google_1',
          'email': 'ana@example.com',
        }),
        suggestNickname(_sub),
      );
    });

    test('Apple user with only a first name shows it and is not prompted', () {
      final claims = {
        'sub': _sub,
        'cognito:username': 'SignInWithApple_1',
        'email': 'x@privaterelay.appleid.com',
        'given_name': 'Ana',
      };
      expect(displayNameFromClaims(claims), 'Ana');
      expect(needsNicknameFromClaims(claims), isFalse);
    });

    test('Apple user without a name gets the suggestion, never the relay email', () {
      final claims = {
        'sub': _sub,
        'cognito:username': 'SignInWithApple_1',
        'preferred_username': 'SignInWithApple_1',
        'email': 'x@privaterelay.appleid.com',
      };
      final name = displayNameFromClaims(claims)!;
      expect(name, suggestNickname(_sub));
      expect(name.contains('privaterelay'), isFalse);
      expect(name.contains('SignInWithApple'), isFalse);
      expect(needsNicknameFromClaims(claims), isTrue);
    });

    test('email/password user keeps their chosen username', () {
      expect(
        displayNameFromClaims({
          'preferred_username': 'benji',
          'given_name': 'Benjamin',
          'name': 'Other',
        }),
        'benji',
      );
    });

    test('a chosen nickname comes before the provider name', () {
      expect(
        displayNameFromClaims({'nickname': 'Rocket', 'name': 'Ana Silva'}),
        'Rocket',
      );
    });

    test('skips values with @ and blanks', () {
      expect(
        displayNameFromClaims({'sub': _sub, 'name': 'ana@example.com', 'given_name': '  '}),
        suggestNickname(_sub),
      );
    });

    test('returns null when nothing usable and no sub', () {
      expect(displayNameFromClaims({'cognito:username': 'Google_1'}), isNull);
    });
  });

  group('displayNameFromIdToken', () {
    test('decodes the token payload', () {
      expect(
        displayNameFromIdToken(_jwt({'name': 'Ana', 'cognito:username': 'Google_9'})),
        'Ana',
      );
    });

    test('null and malformed tokens give null', () {
      expect(displayNameFromIdToken(null), isNull);
      expect(displayNameFromIdToken('not-a-jwt'), isNull);
      expect(displayNameFromIdToken('a.!!!.c'), isNull);
    });
  });

  group('needsNicknameFromIdToken', () {
    test('true only without a usable name', () {
      expect(needsNicknameFromIdToken(_jwt({'sub': _sub, 'email': 'x@privaterelay.appleid.com'})), isTrue);
      expect(needsNicknameFromIdToken(_jwt({'sub': _sub, 'given_name': 'Ana'})), isFalse);
    });

    test('false for missing or malformed tokens', () {
      expect(needsNicknameFromIdToken(null), isFalse);
      expect(needsNicknameFromIdToken('not-a-jwt'), isFalse);
    });
  });
}
