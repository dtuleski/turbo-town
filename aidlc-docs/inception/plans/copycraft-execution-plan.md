# CopyCraft - Execution Plan

**Created**: 2026-12-24
**Stage**: INCEPTION - Workflow Planning (closing record)
**Basis**: `../application-design/copycraft-unit-of-work.md`, `../application-design/copycraft-component-dependency.md`,
`../requirements/copycraft-requirements.md`

All decisions here are Decided under owner delegation (owner: "Be as autonomous as possible. Make decisions and let me
know once it's ready for review"). No approval pauses.

---

## 1. Decisions Carried Into Construction

| Decision | Value |
|---|---|
| Levels | Easy, Medium, Hard (difficulty 1, 2, 3); Auto-Build dropped |
| Access | FREE (no paid list entry) |
| Platform | Web only; Flutter WebView follow-up documented (`copycraft-services.md` Section 7, components A1 to A5) |
| Scoring | Server-authoritative: `score = round(1200 x difficulty multiplier x accuracy factor x speed bonus x ghost factor)`; multiplier 1.0, 1.5, 2.0; speed bonus 0.80 to 1.25; ghost factor 0.85 on Medium when the guide was shown; cap 6000 |
| Stars | 1 at accuracy >= 60%, 2 at 100%, 3 at 100% within the target time |
| 3D library | `three` as an npm dependency, exact pin, loaded only by a lazy route |
| IP safety | No Minecraft name, logo, characters, textures, sounds or branded fonts; textures drawn in code; sounds synthesised |
| Shadow map | `PCFShadowMap`, not the spec's `PCFSoftShadowMap` (FR-CC-11): three r188 falls back to it with a warning (design plan D1) |
| Target times | 300, 510, 750 s (design plan D10 replaces 300, 480, 720 of the requirements) |

## 2. Stages

| Stage | Status | Evidence |
|---|---|---|
| Workspace Detection | Done | audit.md |
| Reverse Engineering | Skipped (artifacts exist) | aidlc-state.md |
| Requirements Analysis | Done | `copycraft-requirements.md` |
| User Stories | Skipped (one persona; acceptance criteria per requirement) | aidlc-state.md |
| Workflow Planning | Done (this file) | |
| Application Design | Done | components, methods, services, dependency |
| Units Generation | Done (folded into `copycraft-unit-of-work.md`) | |
| Functional Design | Executed per unit inside its code step, not as separate documents; the blueprints, score rules and target times are already fixed by the design | See Section 3 |
| NFR Requirements, NFR Design | Skipped: requirements NFR-CC-1 to 15 and the Security Baseline table cover them | |
| Infrastructure Design | Skipped: no new infrastructure; seed scripts only, not run | |
| Code Generation | Executed per unit U1 to U4b | Section 3 |
| Build and Test | Executed in U5 | Section 4 |
| Operations | Not executed (placeholder) | |

Extensions: Security Baseline enabled; each unit's commit checks the rules marked in `copycraft-components.md` Section 6
(input validation, logging, supply chain, fail-safe).

## 3. Unit Order and Gates

| Order | Unit | Commit message prefix | Gate before the next unit |
|---|---|---|---|
| 1 | U1 Shared core | `feat(shared): CopyCraft rules` | `packages/shared` tsc and jest pass |
| 2 | U2 Backend and seed scripts | `feat(game): CopyCraft scoring` and `feat(leaderboard): CopyCraft game type` | `services/game` and `services/leaderboard` tsc pass; jest passes except Section 5; `bash -n` on both scripts |
| 3 | U3 Web 3D scene | `feat(web): CopyCraft scene` | `apps/web` tsc, vitest, build; separate CopyCraft chunk |
| 4 | U4a Web UI components | `feat(web): CopyCraft HUD` | Same three web commands |
| 5 | U4b Web flow | `feat(web): CopyCraft setup, game page, registries` | Same three web commands plus locale completeness |
| 6 | U5 Build, test, screenshots, PR | `docs: CopyCraft build and test summary` | Everything in Section 4 |

Rules for each coder step:
1. Work in the worktree `c:\Users\diego.tuleski\Documents\kiro\turbo-town\.worktrees\copycraft`; every git command
   uses `git -C <that path>`. Never touch the main checkout or other worktrees.
2. PowerShell 5.1: no `&&` or `||`; one command per call when the second depends on the first.
3. Keep a unit at about 600 lines of product code; commit each sub-step.
4. Append to `aidlc-docs/audit.md` (never overwrite) and tick the unit in `aidlc-docs/aidlc-state.md`.
5. Stop and report if a gate fails and the cause is not a known failure.

## 4. Verification Commands

Run each in its directory, PowerShell, one at a time.

| Where | Commands |
|---|---|
| `apps/web` | `npx tsc --noEmit`, then `npx vitest run`, then `npm run build` |
| `packages/shared` | `npx tsc --noEmit`, then `npx jest --ci --runInBand` |
| `services/game` | `npx tsc --noEmit`, then `npx jest --ci --runInBand` |
| `services/leaderboard` | `npx tsc --noEmit`, then `npx jest --ci --runInBand` |
| Scripts | `bash -n scripts/seed-copycraft.sh`, `bash -n scripts/verify-copycraft-seed.sh`, and a check that neither file contains a carriage return |
| Supply chain (U3 and U4a) | `npm audit` in `apps/web`; record the result; no new high or critical finding from `three` or the font |

Build check (`npm run build` in `apps/web`): the report lists a separate chunk for the CopyCraft game page that contains
three.js and the Press Start 2P font file; the entry chunk (`index-*.js`) has no three.js code (search the built entry
file for a three.js marker string such as `WebGLRenderer`). A screenshot-harness run records no CSP report-only
violation from the CopyCraft pages.

Screenshot harness (U5, temporary, not committed): headless Chrome against `npm run dev` or `npm run preview`, with a
stubbed API for `startGame` and `completeGame`; Chrome flags `--use-angle=swiftshader --enable-unsafe-swiftshader` if no
WebGL 2 context is created. Screens: setup, Easy, Medium, Hard (with back view), Check Build, result, no-WebGL, at 375 px
and 1280 px. Inspect each for branding.

## 5. Known Environment Facts

- `services/game` has two pre-existing failing suites: `event-publisher.service.test.ts` and
  `tests/integration/event-flow.test.ts`. They fail on `origin/main`. Any other failing suite is a regression.
- Flutter and Dart are not installed on this machine. `apps/mobile` is not changed and its tests do not run. The
  follow-up unit is built and tested on the Mac.
- No AWS command is run. The seed and verify scripts are written but never executed. Production account `342278407349`
  (profile `dashden-new`) is not touched.
- No deploy of any kind: no `deploy-game-lambda.sh`, no `deploy-leaderboard-lambda.sh`, no `vercel`.

## 6. Pull Request (U5)

- Push `feat/copycraft` and open a PR into `main` with `gh pr create`. Never merge.
- Body: summary, unit list, screenshots described (files kept outside the repo or attached by path), verification
  results with the two known failures, owner checklist, release order (merge, check live, seed with `--prod`, verify,
  rollback by deleting both rows), unverified assumptions U1 to U5, Flutter follow-up.
- Merging triggers `deploy-lambdas.yml` and a Vercel deploy; the PR says so and that CopyCraft stays hidden until the
  owner runs the seed.

## 7. Risks

| Risk | Handling |
|---|---|
| U3 and U4a go over 600 lines | Sub-steps with commits; split by the lists in the unit file |
| Headless Chrome has no WebGL 2 | Software rendering flags; if still none, screenshot setup and no-WebGL screens and record it |
| Target times too hard or easy | Owner playtest; one constant per level in `blueprints.ts` |
| Relative `packages/shared` import on Vercel | Same pattern as Daily Challenge; owner checks after merge |
| Type-level conflicts with an existing `export *` name in shared | All new names are prefixed `copycraft`, `CopyCraft`, `COPYCRAFT_`; tsc catches the rest |
