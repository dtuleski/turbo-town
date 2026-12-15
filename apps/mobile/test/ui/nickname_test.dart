import 'package:dashden_mobile/auth/auth_controller.dart';
import 'package:dashden_mobile/ui/screens/profile_screen.dart';
import 'package:dashden_mobile/ui/widgets/nickname_prompt_host.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../helpers/fake_game_api.dart';
import '../helpers/fake_stats_apis.dart';
import '../helpers/pump_app.dart';
import '../helpers/pump_router.dart';

const _suggestion = 'BlueRocket42';
const _flagKey = '${kNicknamePromptKeyPrefix}SignInWithApple_1';

AuthState _apple({bool needsNickname = true}) => AuthState(
      status: AuthStatus.authenticated,
      email: 'x@privaterelay.appleid.com',
      username: 'SignInWithApple_1',
      displayName: _suggestion,
      needsNickname: needsNickname,
    );

Future<void> _settle(WidgetTester tester) async {
  for (var i = 0; i < 5; i++) {
    await tester.pump(const Duration(milliseconds: 100));
  }
}

Future<void> _pumpHost(
  WidgetTester tester, {
  required FakeProfileApi profile,
  AuthState? authState,
  Future<SharedPreferences> Function()? prefs,
}) async {
  await pumpApp(
    tester,
    NicknamePromptHost(prefs: prefs, child: const Scaffold(body: Text('hub'))),
    authState: authState ?? _apple(),
    overrides: featureOverrides(profile: profile),
  );
  await _settle(tester);
}

String _fieldText(WidgetTester tester) =>
    tester.widget<TextField>(find.byKey(const Key('nickname-field'))).controller!.text;

AuthState _authOf(WidgetTester tester) => ProviderScope.containerOf(
      tester.element(find.byType(NicknamePromptHost)),
    ).read(authControllerProvider);

void main() {
  group('NicknamePromptHost', () {
    testWidgets('shows the prompt once, pre-filled with the suggestion', (tester) async {
      await _pumpHost(tester, profile: FakeProfileApi());
      expect(find.byKey(const Key('nickname-dialog')), findsOneWidget);
      expect(_fieldText(tester), _suggestion);
      expect(find.text('Tip: keep your real name and email private.'), findsOneWidget);
      expect((await SharedPreferences.getInstance()).getBool(_flagKey), isTrue);

      await tester.tap(find.byKey(const Key('nickname-not-now')));
      await _settle(tester);
      expect(find.byKey(const Key('nickname-dialog')), findsNothing);
    });

    testWidgets('no prompt for an account with a name', (tester) async {
      await _pumpHost(tester, profile: FakeProfileApi(), authState: _apple(needsNickname: false));
      expect(find.byKey(const Key('nickname-dialog')), findsNothing);
    });

    testWidgets('no prompt when it was already shown on this device', (tester) async {
      Future<SharedPreferences> flagged() async {
        final p = await SharedPreferences.getInstance();
        await p.setBool(_flagKey, true);
        return p;
      }

      await _pumpHost(tester, profile: FakeProfileApi(), prefs: flagged);
      expect(find.byKey(const Key('nickname-dialog')), findsNothing);
    });

    testWidgets('invalid input shows the rule and makes no API call', (tester) async {
      final profile = FakeProfileApi();
      await _pumpHost(tester, profile: profile);
      await tester.enterText(find.byKey(const Key('nickname-field')), 'bad name');
      await tester.tap(find.byKey(const Key('nickname-save')));
      await _settle(tester);
      expect(find.text('Use only letters, numbers and underscores (no spaces).'), findsOneWidget);
      expect(profile.nicknames, isEmpty);
      expect(find.byKey(const Key('nickname-dialog')), findsOneWidget);
    });

    testWidgets('a taken nickname shows the server message', (tester) async {
      final profile = FakeProfileApi()..nicknameErrorCode = 'NICKNAME_TAKEN';
      await _pumpHost(tester, profile: profile);
      await tester.enterText(find.byKey(const Key('nickname-field')), 'Rocket_Kid');
      await tester.tap(find.byKey(const Key('nickname-save')));
      await _settle(tester);
      expect(find.text('That nickname is already taken. Try another one.'), findsOneWidget);
      expect(find.byKey(const Key('nickname-dialog')), findsOneWidget);
    });

    testWidgets('saving calls the API once, updates the name and closes', (tester) async {
      final profile = FakeProfileApi();
      await _pumpHost(tester, profile: profile);
      await tester.enterText(find.byKey(const Key('nickname-field')), ' Rocket_Kid ');
      await tester.tap(find.byKey(const Key('nickname-save')));
      await _settle(tester);
      expect(profile.nicknames, ['Rocket_Kid']);
      expect(find.byKey(const Key('nickname-dialog')), findsNothing);
      expect(_authOf(tester).displayName, 'Rocket_Kid');
      expect(_authOf(tester).needsNickname, isFalse);
      expect(find.text('Nickname saved!'), findsOneWidget);
    });

    testWidgets('"Try another" replaces the suggestion', (tester) async {
      await _pumpHost(tester, profile: FakeProfileApi());
      await tester.enterText(find.byKey(const Key('nickname-field')), 'x');
      await tester.tap(find.byKey(const Key('nickname-shuffle')));
      await _settle(tester);
      expect(RegExp(r'^[A-Z][a-z]+[A-Z][a-z]+[1-9][0-9]$').hasMatch(_fieldText(tester)), isTrue);
    });
  });

  group('ProfileScreen nickname', () {
    testWidgets('"Change nickname" opens the dialog with Cancel', (tester) async {
      useTallSurface(tester);
      await pumpApp(
        tester,
        const ProfileScreen(),
        gameApi: FakeGameApi(),
        authState: _apple(needsNickname: false),
        overrides: featureOverrides(profile: FakeProfileApi()),
      );
      await _settle(tester);
      await tester.tap(find.byKey(const Key('profile-change-nickname')));
      await _settle(tester);
      expect(find.byKey(const Key('nickname-dialog')), findsOneWidget);
      expect(_fieldText(tester), _suggestion);
      expect(find.byKey(const Key('nickname-cancel')), findsOneWidget);
      expect(find.byKey(const Key('nickname-not-now')), findsNothing);
    });
  });
}
