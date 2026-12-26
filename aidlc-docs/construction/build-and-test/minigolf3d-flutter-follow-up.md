# Mini Golf 3D Flutter App Follow-Up
**Status**: Not built. Flutter and Dart are not installed on this machine, so `apps/mobile` is unchanged in this PR and its tests did not run. Mini Golf 3D ships on web first. The app is a follow-up built and tested on the owner's Mac, as a WebView embed. Owner request: "I want it for both web and app" (the 3D mini golf conversion).
## What the web build provides
- `MiniGolf3DPage` is lazy-loaded and falls back to the 2D page when WebGL 2 is missing.
- Game logic (`miniGolfHills`, `miniGolfRound`, `miniGolf3dCourses`) is pure TypeScript with no network or router calls, so an embed entry can reuse it.
- The page owns `startGame` and `completeGame` today. In the app, the Flutter host must own them (token held natively) as in the CopyCraft and Math Rally embeds.
## Work items
| # | Item | Notes |
|---|---|---|
| 1 | Embed entry and bridge | New `games/minigolf3d/embed/` entry, versioned JSON messages (`init`, `ready`, `submit`, `soundChanged`, `exit`, `error`), and an embed Vite build into `apps/mobile/assets/`. Pattern: `copycraft-flutter-follow-up.md`. |
| 2 | Play screen | Flutter screen with a hardened WebView (`flutter_inappwebview`, local asset server, no file access, no external navigation). Owns `startGame` and `completeGame` through `GameSessionController` and validates every message. |
| 3 | Registry and meta | Offer the 3D mode next to the existing mini golf entry; add l10n strings. |
| 4 | Tests | Flutter tests for bridge validation and screen states. Run `flutter test` in `apps/mobile` on the Mac. |
## Preconditions
1. The web PR is merged and verified in a browser.
2. The Mac has Flutter and Dart installed.
3. Check slingshot aiming, pinch and orbit on real iOS and Android devices, and the low-end fallback (no shadows, pixel ratio 1).
## Out of scope
Server-side shot verification.
