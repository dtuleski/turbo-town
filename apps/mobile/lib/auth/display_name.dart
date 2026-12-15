import 'dart:convert';

import 'nickname.dart';

/// Claims read, in order, for the public display name. Email is never one.
const List<String> _nameClaims = ['preferred_username', 'nickname', 'name', 'given_name'];

String? _usableName(Object? v) {
  if (v is! String) return null;
  final t = v.trim();
  if (t.isEmpty || t.contains('@') || isFederatedUsername(t)) return null;
  return t;
}

String? _firstUsableName(Map<String, dynamic> claims) {
  for (final key in _nameClaims) {
    final name = _usableName(claims[key]);
    if (name != null) return name;
  }
  return null;
}

/// Picks the public display name from ID token claims, with the same rule
/// as the server and the web (`publicDisplayName`): the first usable
/// preferred_username, nickname, name or given_name; else the suggested
/// nickname for the user's `sub`. A value is unusable when it is blank,
/// contains "@" or is a federated Cognito id (`Google_...`,
/// `SignInWithApple_...`). The email, the Apple private-relay address and
/// the Cognito username are never shown. Null without a name and a sub.
String? displayNameFromClaims(Map<String, dynamic> claims) {
  final name = _firstUsableName(claims);
  if (name != null) return name;
  final sub = claims['sub'];
  return sub is String && sub.isNotEmpty ? suggestNickname(sub) : null;
}

/// True when the account has no name of its own: the app then shows the
/// suggestion and offers the nickname prompt once.
bool needsNicknameFromClaims(Map<String, dynamic> claims) =>
    _firstUsableName(claims) == null;

Map<String, dynamic>? _claimsOf(String? jwt) {
  if (jwt == null) return null;
  final parts = jwt.split('.');
  if (parts.length != 3) return null;
  try {
    final payload = utf8.decode(base64Url.decode(base64Url.normalize(parts[1])));
    final claims = json.decode(payload);
    return claims is Map<String, dynamic> ? claims : null;
  } on FormatException {
    return null;
  }
}

/// Same as [displayNameFromClaims], reading the claims from a raw JWT.
/// Returns null when the token is missing or malformed.
String? displayNameFromIdToken(String? jwt) {
  final claims = _claimsOf(jwt);
  return claims == null ? null : displayNameFromClaims(claims);
}

/// Same as [needsNicknameFromClaims], reading a raw JWT. False when the
/// token is missing or malformed (nothing to prompt for).
bool needsNicknameFromIdToken(String? jwt) {
  final claims = _claimsOf(jwt);
  return claims != null && needsNicknameFromClaims(claims);
}

/// The Cognito user id (`sub` claim) from a raw ID token, or null.
/// It is a UUID, which StoreKit accepts as a purchase's appAccountToken.
String? userIdFromIdToken(String? jwt) {
  if (jwt == null) return null;
  final parts = jwt.split('.');
  if (parts.length != 3) return null;
  try {
    final payload = utf8.decode(base64Url.decode(base64Url.normalize(parts[1])));
    final claims = json.decode(payload);
    if (claims is! Map<String, dynamic>) return null;
    final sub = claims['sub'];
    return sub is String && sub.isNotEmpty ? sub : null;
  } on FormatException {
    return null;
  }
}
