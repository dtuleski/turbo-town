# CopyCraft Integration Test Instructions

No automated cross-service integration suite exists for CopyCraft. The contract between web, Game Service and
Leaderboard is covered by unit tests on both sides plus the manual and harness checks below. Nothing here calls AWS
or any production system.

## Contract Between Units
| Interface | Producer | Consumer | Checked by |
|---|---|---|---|
| Rules, blueprints, parse (`@memory-game/shared`) | U1 | U2 backend and U3 to U4b web | Same source imported both sides; shared Jest tests |
| `copycraftSubmission { build, ghostUsed }` plus top-level `completionTime` | U4b `api/game.ts` | U2 `completeCopyCraftGame` | `copycraftSession.test.ts` (fake API) and `game.service.copycraft.test.ts` |
| `scoreBreakdown` and `copycraft` result (`stars`, `tier`, accuracy) | U2 | U4b result section | Web tests with fixture responses |
| `GameCompleted` event (`difficulty`, `score`, `accuracy`, `completionTime`) | U2 | Leaderboard `COPYCRAFT` config | `copycraft.leaderboard.test.ts` |
| Hub tile and `/copycraft/setup` route | Catalog row (seed, owner) | Web routes (U3, U4b) | Manual, after seeding |

## Scenario 1: Chunk split (automated by the build)
Follow step 4 of `copycraft-build-instructions.md`. Pass: three.js only in `CopyCraftGamePage-*.js`.
Result: pass (the entry chunk has no `WebGLRenderer`; the game chunk does).

## Scenario 2: Screenshot harness (temporary, not committed)
Headless Chrome against `npm run preview` in `apps/web`, with a stubbed API for `startGame` and `completeGame`.
Chrome flags if no WebGL 2 context is created: `--use-angle=swiftshader --enable-unsafe-swiftshader`.
Screens at 375 px and 1280 px: setup, Easy, Medium, Hard (with back view), Check Build, result, no-WebGL.
Checks: no Minecraft name, logo, character, texture, sound or branded font (AC30.1); no CSP report-only violation
from the CopyCraft pages (NFR-CC-3).
Status: **not run in this step.** It is a caller-side step (the PR step). Record the outcome and any WebGL fallback in
the PR body (assumption U3).

## Scenario 3: Play-through against a stubbed API
1. Open `/copycraft/setup`, choose Easy, start.
2. Place blocks with keys 1 to 6, break one, orbit with right-drag and with Rotate mode, zoom with the wheel.
3. Toggle the ghost guide; a ghost cell disappears once a block sits there.
4. Check Build at under 60%, between 60% and 99%, and at 100%; expect `KEEP BUILDING!`, `ALMOST THERE!`,
   `MASTER BUILDER!`.
5. Submit; the result section shows stars and the score breakdown.
6. Leave mid-game; the confirm dialog appears (FR-CC-29).
7. Repeat on Medium and Hard (Hard shows front and back reference views).
Status: not run in this step; owner or the PR step runs it with the harness.

## Scenario 4: Live check after the owner seeds (owner)
See `copycraft-owner-seed-instructions.md`. Pass: tile visible, a completed level appears on the leaderboard.

## Performance
No separate performance tests. The only target is the lazy-loaded game chunk size (146.29 kB gzip, against the
about 150 KB expectation of assumption U1).
