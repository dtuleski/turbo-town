# CopyCraft Flutter App Follow-Up

**Status**: Not built. Flutter and Dart are not installed on this machine, so `apps/mobile` is unchanged and its tests
did not run. Decided under owner delegation: CopyCraft ships on web first; the app is a documented follow-up unit,
built and tested on the Mac. Owner request: "I want it for both web and app."

## What the web build already provides
The root component (G13, `apps/web/src/games/copycraft/ui/CopyCraftGame.tsx`) is host-agnostic. All text, level,
sound and motion settings arrive through props, and it makes no network, router or auth call. A WebView host can
therefore reuse it without changing the core.

## Work items (components A1 to A5, `copycraft-components.md`)
| # | Item | Notes |
|---|---|---|
| A1 | Registry entry | Add `copycraft` to `kGameRegistry`. Add `GAME_FILTER_MAP['copycraft'] = 'Puzzles & Logic'` on web in the same change (Q19). Today it is left out of the web map on purpose. |
| A2 | Embed entry and bridge | New `games/copycraft/embed/` entry, versioned JSON messages, page guard, and an embed Vite build into `apps/mobile/assets/copycraft/`. Pattern: Math Rally G14 to G16. |
| A3 | Play screen | Flutter screen with a hardened WebView (`flutter_inappwebview`, local asset server, no file access, no external navigation). It owns `startGame` and `completeGame` through `GameSessionController`, holds the token, and validates every message. |
| A4 | Leaderboard and meta | `LeaderboardGameType.copycraft`, `gameTypeMeta` icon and name, l10n strings. |
| A5 | Tests | Flutter tests for the registry, bridge validation and screen states. Run on the Mac. |

## Message mapping (from `copycraft-services.md` Section 7)
| Core prop or callback | Message |
|---|---|
| `level`, `soundEnabled`, `reducedMotion`, translations | host to game `init { v, level, sound, reducedMotion, lang }` |
| `onReady` | game to host `ready { v }` |
| `onSubmit` | game to host `submit { build, ghostUsed, completionSeconds }` |
| `submitState`, `locked` | host to game `submitState { state }` and `result { stars, tier, ... }` |
| `onSoundChange` | game to host `soundChanged { enabled }` |
| `onExit` | game to host `exit {}` |
| `onFatalError` | game to host `error { code }` |
| `playCue`, `unlockAudio` | The embed entry wires the same audio service inside the WebView |

## Preconditions for the follow-up
1. The web PR is merged and CopyCraft is live (seed done), so the backend contract is stable.
2. The Mac has Flutter and Dart installed; run `flutter test` in `apps/mobile` after the change.
3. Check touch orbit and pinch on a real iOS and Android device (assumption U4).
