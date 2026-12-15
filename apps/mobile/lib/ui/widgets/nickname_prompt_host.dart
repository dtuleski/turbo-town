import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../../auth/auth_controller.dart';
import '../../l10n/gen/app_localizations.dart';
import 'nickname_dialog.dart';

/// shared_preferences flag prefix: the nickname prompt was shown to this
/// account on this device. Set when it is shown, whatever the answer.
const String kNicknamePromptKeyPrefix = 'nickname.promptShown.';

/// Asks a signed-in player without a name of their own to choose a nickname,
/// once per account on this device, pre-filled with their suggestion (web
/// `NicknamePrompt`). Until they choose, the suggestion is their public name.
/// Wraps the main tabs.
class NicknamePromptHost extends ConsumerStatefulWidget {
  const NicknamePromptHost({super.key, required this.child, this.prefs});

  final Widget child;

  /// Injectable for tests; defaults to [SharedPreferences.getInstance].
  final Future<SharedPreferences> Function()? prefs;

  @override
  ConsumerState<NicknamePromptHost> createState() => _NicknamePromptHostState();
}

class _NicknamePromptHostState extends ConsumerState<NicknamePromptHost> {
  bool _checking = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _maybePrompt(ref.read(authControllerProvider));
    });
  }

  Future<void> _maybePrompt(AuthState auth) async {
    if (_checking || auth.status != AuthStatus.authenticated || !auth.needsNickname) return;
    _checking = true;
    try {
      final prefs = await (widget.prefs ?? SharedPreferences.getInstance)();
      final key = '$kNicknamePromptKeyPrefix${auth.username ?? ''}';
      if (prefs.getBool(key) == true || !mounted) return;
      await prefs.setBool(key, true);
      if (!mounted) return;
      final saved = await showNicknameDialog(context, initial: auth.displayName ?? '', allowSkip: true);
      if (saved == true && mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(key: const Key('nickname-saved'), content: Text(AppLocalizations.of(context).nickname_saved)),
        );
      }
    } catch (_) {
      // Fail soft: the prompt can show again only if the flag was not saved.
    } finally {
      _checking = false;
    }
  }

  @override
  Widget build(BuildContext context) {
    ref.listen<AuthState>(authControllerProvider, (_, next) => _maybePrompt(next));
    return widget.child;
  }
}
