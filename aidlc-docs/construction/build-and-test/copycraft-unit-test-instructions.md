# CopyCraft Unit Test Instructions

Run each command in its directory, one at a time, in single-run mode (never watch mode).

## Commands and Results (2026-12-24)
| Package | Command | Result |
|---|---|---|
| `packages/shared` | `npx jest --ci --runInBand` | 33 suites, 660 tests, all pass |
| `services/game` | `npx jest --ci --runInBand` | 36 of 38 suites pass, 546 tests pass; 2 known failing suites (below) |
| `services/leaderboard` | `npx jest --ci --runInBand` | 11 of 14 suites pass; 9 tests fail in 3 suites unrelated to CopyCraft (below) |
| `apps/web` | `npx vitest run` | 73 files, 1126 tests, all pass |

## CopyCraft Test Coverage
| Layer | Test files | What they cover |
|---|---|---|
| Shared rules | `packages/shared/src/copycraft/copycraft.test.ts` | Easy blueprint lists all 83 positions (AC1.2), blueprint validation rules (AC2.1), placement bounds, accuracy and star boundaries (59.9, 60, 99.9, 100%, target time plus 1 s), strict parse rejections, `fast-check` properties for accuracy range and parse round-trip |
| Game Service | `services/game/tests/unit/services/game.service.copycraft.test.ts` | Start and completion for `COPYCRAFT` (AC22.1 to AC22.6, AC24 to AC26), validator stages `shape`, `build`, `ghost`, `time`, score formula and clamp |
| Leaderboard | `services/leaderboard/tests/copycraft.leaderboard.test.ts` | `COPYCRAFT` scoring config (1 to 3600 s, 0 to 6000), game type acceptance, history paging with `ExclusiveStartKey` |
| Web pure core | `apps/web/src/games/copycraft/__tests__/core.test.ts`, `hud.test.ts` | Build store, orbit, gesture, key map, texture patterns, WebGL check with a fake canvas, isometric and layer drawing, clock, submission, HUD helpers (no DOM or WebGL) |
| Web render | `apps/web/src/games/copycraft/__tests__/hudRender.test.tsx` | HUD render, Check Build dialog, live region |
| Web flow | `apps/web/src/services/__tests__/copycraftSession.test.ts`, `apps/web/src/__tests__/copycraftRegistry.test.ts` | Session state machine with a fake API and clock, registries, IP-safety text check, locale completeness (en, es, pt), `copycraft` absent from `GAME_FILTER_MAP`, `PREMIUM_GAMES`, `PAID_GAME_THEME_IDS` |

The three.js scene (`three/scene.ts`, `three/textures.ts`) and the root component are not unit tested. They are covered
by the screenshot harness and manual play (see integration instructions).

## Known Failures (not caused by CopyCraft)
- `services/game`: `tests/unit/services/event-publisher.service.test.ts` and `tests/integration/event-flow.test.ts`
  fail on `origin/main` (execution plan Section 5). Any other failing suite is a regression.
- `services/leaderboard`, 9 failing tests, none about CopyCraft:
  - `tests/auth.util.test.ts`: 6 `validateToken` and `authenticateRequest` tests (token handling).
  - `tests/scoring.service.test.ts`: "should apply zero speed bonus for slow Memory Match completion" and
    "should reject score above maximum".
  - `tests/leaderboard.repository.test.ts`: "queryByGameTypeAndTimeframe should query daily leaderboard". The fixture
    row carries the fixed timestamp `2026-03-11`, so the Daily filter drops it on any other day. The branch's change to
    this repository (paging loop) only applies when `LastEvaluatedKey` is present and the test mock returns none.
  - These were not re-run against `origin/main` in this step (a baseline copy could not be built cleanly); the
    attribution is by reading the failing assertions and the CopyCraft diff. Confirm on `main` before merging if in doubt.

## Fixing Failures
Fix the code, rerun the single failing package. Do not skip or deselect an existing test.
