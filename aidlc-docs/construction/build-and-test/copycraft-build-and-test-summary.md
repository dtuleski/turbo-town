# CopyCraft Build and Test Summary

**Date**: 2026-12-24. **Branch**: `feat/copycraft`, head before this docs commit `429d2d4`.
Detail: `copycraft-build-instructions.md`, `copycraft-unit-test-instructions.md`,
`copycraft-integration-test-instructions.md`, `copycraft-owner-seed-instructions.md`, `copycraft-flutter-follow-up.md`.

## Build
| Check | Result |
|---|---|
| `tsc --noEmit` in `packages/shared`, `services/game`, `services/leaderboard`, `apps/web` | Pass (exit 0 each) |
| `npm run build` in `apps/web` | Pass |
| Separate CopyCraft chunk | `CopyCraftGamePage` 569.58 kB (146.29 kB gzip), contains `WebGLRenderer` |
| Entry chunk free of three.js | Pass (no `WebGLRenderer` in `index-*.js`) |
| Press Start 2P font | latin 400 woff2 and woff emitted |
| `npm audit` (`apps/web`) | 67 vulnerabilities (2 low, 26 moderate, 36 high, 3 critical) in the existing tree; none reported for `three` or `@fontsource/press-start-2p` |
| Seed scripts: no CR characters | Pass for both |
| Seed scripts: `bash -n` | **Not run**: no `bash` on this machine's PATH. Run in Git Bash before seeding |

## Tests
| Package | Result |
|---|---|
| `packages/shared` (jest) | 33 suites, 660 tests pass |
| `services/game` (jest) | 546 tests pass; 2 known failing suites (`event-publisher.service`, `event-flow`), same as `origin/main` |
| `services/leaderboard` (jest) | 191 pass, 9 fail in `auth.util`, `scoring.service` (2), `leaderboard.repository` (1 date-dependent test); unrelated to CopyCraft, not re-run on `main` |
| `apps/web` (vitest) | 73 files, 1126 tests pass |

## Not Done in This Step
- Screenshot harness (setup, three levels, Check Build, result, no-WebGL at 375 px and 1280 px) and the CSP and branding checks: left to the PR step.
- Flutter app work: documented only; no Flutter or Dart on this machine.
- Seed scripts: never executed. No AWS call, no deploy, no merge.

## Unverified Assumptions (`copycraft-components.md` Section 7)
| # | Assumption | Status |
|---|---|---|
| U1 | three tree-shakes to about 150 KB gzip in the game chunk | Met: 146.29 kB gzip |
| U2 | Relative `packages/shared` import works on Vercel | Unverified; owner checks after merge |
| U3 | Headless Chrome creates a WebGL 2 context | Unverified; harness not run |
| U4 | Touch orbit and pinch feel right on iOS and Android | Unverified; owner check |
| U5 | Target times (300, 510, 750 s) suit kids | Unverified; owner playtest |

## Next
Open the PR against `main` (never merge here), run the screenshot harness, then the owner follows
`copycraft-owner-seed-instructions.md`.
