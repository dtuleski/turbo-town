import '../auth/nickname.dart';
import '../l10n/gen/app_localizations.dart';

/// The localized message for a nickname error; the generic "could not be
/// saved" message for null (network or unknown server error).
String nicknameErrorText(AppLocalizations l10n, NicknameError? error) {
  return switch (error) {
    NicknameError.length => l10n.nickname_errLength,
    NicknameError.chars => l10n.nickname_errChars,
    NicknameError.notAllowed => l10n.nickname_errNotAllowed,
    NicknameError.taken => l10n.nickname_errTaken,
    null => l10n.nickname_errGeneric,
  };
}
