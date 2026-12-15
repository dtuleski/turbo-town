import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../api/feature_providers.dart';
import '../../api/game_models.dart';
import '../../auth/auth_controller.dart';
import '../../auth/nickname.dart';
import '../../l10n/gen/app_localizations.dart';
import '../nickname_text.dart';

/// Opens the nickname dialog. True when a nickname was saved.
Future<bool?> showNicknameDialog(
  BuildContext context, {
  required String initial,
  required bool allowSkip,
}) {
  return showDialog<bool>(
    context: context,
    builder: (_) => NicknameDialog(initial: initial, allowSkip: allowSkip),
  );
}

/// Choose or change the public nickname (web `NicknameDialog`). The rules
/// are checked here for instant feedback; the server has the final say
/// (blocklist, uniqueness).
class NicknameDialog extends ConsumerStatefulWidget {
  const NicknameDialog({super.key, required this.initial, required this.allowSkip});

  /// Pre-filled value: the suggestion on the first prompt, the current name
  /// from the profile.
  final String initial;

  /// First-time prompt: "Not now" instead of "Cancel".
  final bool allowSkip;

  @override
  ConsumerState<NicknameDialog> createState() => _NicknameDialogState();
}

class _NicknameDialogState extends ConsumerState<NicknameDialog> {
  late final TextEditingController _controller = TextEditingController(text: widget.initial);
  bool _failed = false;
  NicknameError? _error;
  bool _saving = false;

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _clearError() {
    if (_failed) setState(() => _failed = false);
  }

  Future<void> _save() async {
    final value = _controller.text.trim();
    final local = validateNickname(value);
    if (local != null) {
      setState(() {
        _failed = true;
        _error = local;
      });
      return;
    }
    setState(() {
      _saving = true;
      _failed = false;
    });
    String saved;
    try {
      saved = await ref.read(profileApiProvider).setNickname(value);
    } on GameApiException catch (e) {
      if (!mounted) return;
      setState(() {
        _saving = false;
        _failed = true;
        _error = nicknameErrorFromCode(e.code);
      });
      return;
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _saving = false;
        _failed = true;
        _error = null;
      });
      return;
    }
    await ref.read(authControllerProvider.notifier).nicknameSaved(saved);
    if (!mounted) return;
    Navigator.of(context).pop(true);
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    return AlertDialog(
      key: const Key('nickname-dialog'),
      title: Text(l10n.nickname_title),
      content: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(l10n.nickname_body),
            const SizedBox(height: 8),
            Text(l10n.nickname_tip, style: const TextStyle(fontSize: 13)),
            const SizedBox(height: 16),
            TextField(
              key: const Key('nickname-field'),
              controller: _controller,
              maxLength: kNicknameMaxLength,
              autocorrect: false,
              enableSuggestions: false,
              enabled: !_saving,
              onChanged: (_) => _clearError(),
              onSubmitted: (_) => _save(),
              decoration: InputDecoration(
                labelText: l10n.nickname_label,
                helperText: l10n.nickname_hint,
                errorText: _failed ? nicknameErrorText(l10n, _error) : null,
                errorMaxLines: 3,
              ),
            ),
          ],
        ),
      ),
      actions: [
        TextButton(
          key: const Key('nickname-shuffle'),
          onPressed: _saving
              ? null
              : () {
                  _controller.text = randomNickname();
                  _clearError();
                },
          child: Text('🎲 ${l10n.nickname_shuffle}'),
        ),
        TextButton(
          key: Key(widget.allowSkip ? 'nickname-not-now' : 'nickname-cancel'),
          onPressed: _saving ? null : () => Navigator.of(context).pop(false),
          child: Text(widget.allowSkip ? l10n.nickname_notNow : l10n.common_cancel),
        ),
        FilledButton(
          key: const Key('nickname-save'),
          onPressed: _saving ? null : _save,
          child: _saving
              ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2))
              : Text(l10n.common_save),
        ),
      ],
    );
  }
}
