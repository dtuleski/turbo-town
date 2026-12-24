# CopyCraft - Units of Work

**Created**: 2026-12-24
**Stage**: INCEPTION - Units Generation (folded into Application Design; the dependency order and the requirement map
are in this file)
**Basis**: `../requirements/copycraft-requirements.md`, `copycraft-components.md`, `copycraft-component-methods.md`,
`copycraft-services.md`, `copycraft-component-dependency.md`

Decided under owner delegation: six units, each sized for one coder step. They replace the earlier labels CC1 to CC4 in
`../plans/copycraft-application-design-plan.md` (Q-U1): CC1 is U1, CC2 is U2, CC3 is split into U3, U4a and U4b, CC4
(Flutter) stays a documented follow-up, and U5 is the closing build, test, screenshot and PR unit. Each unit is
committed on `feat/copycraft` in order; the PR is opened against `main` in U5 and never merged here.

Size rule: about 600 lines of product code per unit (tests, locale JSON and the lockfile are not counted). Where an
estimate goes above that, the unit lists ordered sub-steps; the coder commits after each sub-step and stops a sub-step
at 600 lines.

---

## 1. Unit Summary

| Unit | Name | Directory | Product code (est.) | Depends on |
|---|---|---|---|---|
| U1 | Shared core | `packages/shared/src/copycraft/` | 570 lines, plus tests | None |
| U2 | Backend, leaderboard, seed scripts | `services/game`, `services/leaderboard`, `scripts/` | 560 lines, plus tests | U1 |
| U3 | Web 3D scene | `apps/web/src/games/copycraft/{core,three}`, routes | 900 lines in two sub-steps | U1 |
| U4a | Web UI components | `apps/web/src/games/copycraft/{core,ui}` | 800 lines in two sub-steps | U1, U3 |
| U4b | Web flow | `apps/web/src/pages/copycraft/`, registries, locales | 750 lines in two sub-steps | U1, U3, U4a |
| U5 | Build, test, screenshots, PR | No product code | Docs only | U1 to U4b |

---

## 2. Units

### U1 Shared core (`packages/shared`)

**Purpose**: One pure rules module used by the browser and the Game Service.
**Components**: S1 types, S2 constants, S3 blueprints, S4 cells and placement, S5 evaluation, S6 parse and blueprint
checks; one additive export in `packages/shared/src/index.ts`.
**Contents**:
- Three blueprints (Easy Cozy Starter House 83 blocks exactly as the spec; Medium stone watchtower 143 blocks, all six
  types, top layer y = 8; Hard modern villa 208 blocks, 9 x 7 footprint). Difficulty 1, 2, 3. Target times 300, 510,
  750 s (design plan D10 supersedes 300, 480, 720 in the requirements; recorded in the audit). Ghost policy on by
  default, off by default, unavailable. Ghost factor 0.85 on Medium.
- Placement and bounds (`|x| <= 5`, `|z| <= 5`, `0 <= y <= 8`, volume cap 1089), cell keys `"x,y,z"` with `-0`
  normalised.
- Accuracy `correct / (total + extra)`, stars (1 at >= 60%, 2 at 100%, 3 at 100% within target), tier, score inputs
  (the evaluation object, level, time, ghost flag) with no score weights.
- Strict `parseCopyCraftBuild` and `findCopyCraftBlueprintIssues`.

**Out of the unit**: score weights (U2, B6), anything touching React, three.js or the DOM.
**Done when**: `packages/shared` `npx tsc --noEmit` and `npx jest --ci --runInBand` pass; blueprint test lists all 83
Easy positions (AC1.2) and the validation rules of AC2.1; boundary tests for 59.9, 60, 99.9, 100% and target time plus
1 s (AC5.1); parse rejection tests; `fast-check` properties for accuracy range and parse round-trip.
**Requirements**: FR-CC-1 to 6, NFR-CC-8 (parse), NFR-CC-13.

### U2 Backend (`services/game`, `services/leaderboard`, `scripts/`)

**Purpose**: Server-authoritative start and completion for `COPYCRAFT`, leaderboard acceptance, seed scripts.
**Components**: B1 to B6, L1, L2, D1.
**Contents**:
- Game Service: difficulty bound in `startGame` before the tier read; `completeCopyCraftGame` branch beside Circuit
  Builder; validator that never throws (stages `shape`, `build`, `ghost`, `time`); `calculateCopyCraftBreakdown`
  (`round(1200 x multiplier x accuracy factor x speed bonus x ghost factor)`, clamp 0 to 6000); input schema field
  `copycraftSubmission: z.unknown().optional()`; handler maps `copycraft`; review list; `schema.graphql` documentation.
- Leaderboard: `GameType.COPYCRAFT`, scoring case, `copycraft` validation config (1 to 3600 s, 0 to 6000), Overall list,
  anomaly switch, history query paging fix with `ExclusiveStartKey` (D9).
- Scripts: `scripts/seed-copycraft.sh` and `scripts/verify-copycraft-seed.sh` copied from the Circuit Builder scripts.
  Written, checked with `bash -n` and an LF check, **not executed**. No AWS call of any kind.

**Done when**: `services/game` and `services/leaderboard` `npx tsc --noEmit` and `npx jest --ci --runInBand` pass,
except the two known failing game suites (execution plan Section 4); service tests cover AC22.1 to AC22.6, AC24, AC25,
AC26; validator tests cover every stage; scripts pass `bash -n` and contain no CRLF.
**Requirements**: FR-CC-22 to 28, NFR-CC-8 to 12, NFR-CC-15.
**Sub-steps if over 600 lines**: U2.1 Game Service; U2.2 Leaderboard and scripts.

### U3 Web 3D scene (`apps/web`)

**Purpose**: The three.js scene and its pure input models, reachable through a lazy route, with no HUD.
**Components**: G1 funnel, G2 build store, G3 orbit, G4 gesture, G5 keys, G6 texture patterns, G9 WebGL check, G11 scene
(renderer, sky, fog, lights, shadows, grass, grid, block meshes, ghost meshes, hover wireframes, raycast pick,
dispose), W2 routes (`ROUTES.COPYCRAFT_SETUP`, `ROUTES.COPYCRAFT_GAME`, the game route as `React.lazy`), P4 route
boundary, and a stub game page that mounts the scene so the chunk split can be verified.
**Dependency step**: add `three` and `@types/three` (exact pins from `copycraft-components.md`) to `apps/web`; lockfile
updated; `npm audit` output recorded in the commit message and in U5's summary.
**Sub-steps**: U3.1 dependency, G1, G2 to G6, G9 with Vitest tests (about 450 lines); U3.2 G11, routes, boundary, stub
page (about 450 lines).
**Done when**: `apps/web` `npx tsc --noEmit`, `npx vitest run` and `npm run build` pass; the build report shows a
separate chunk for the CopyCraft game page that contains three.js and the entry chunk does not; pure-core tests pass
without DOM or WebGL.
**Requirements**: FR-CC-3 (pick), 9 (check), 11 to 14, 15 (key map), 16 (ghost meshes), NFR-CC-1, 2, 3, 6, 10.

### U4a Web UI components (`apps/web`)

**Purpose**: Everything the player sees around the canvas, assembled into the host-agnostic root component.
**Components**: G7 reference drawing (isometric and Layers) and the SVG reference card with the Easy and Medium front
views and the Hard front and back views, G8 clock and submission, G12 HUD (top bar, accuracy meter, timer, stars,
ghost toggle, sound toggle with Web Audio cues through the host `playCue`, mode switcher, hotbar, zoom buttons, Check
Build dialog, confirm dialog, toasts, live region), `ui/copycraft.css` (`mc-panel`, `mc-btn`), Press Start 2P import
(`@fontsource/press-start-2p` latin-400 only), G13 root component, G14 index.
**Sub-steps**: U4a.1 G7, G8, reference card, font and CSS (about 400 lines); U4a.2 HUD, dialogs, G13, G14 (about 400
lines).
**Rules**: all text arrives through props (English defaults for tests only); no network, router or auth call; touch
targets at least 44 px; reduced motion honoured; no branded names, textures, sounds or fonts (FR-CC-30).
**Done when**: `apps/web` `npx tsc --noEmit`, `npx vitest run` and `npm run build` pass; helper tests for G7, G8 and
the HUD logic pass; the stub page from U3 renders the root component in the screenshot harness without error.
**Requirements**: FR-CC-4 (meter), 6, 13 (switcher), 15, 16 (ghost-used latch), 17 to 21, 29, 31, NFR-CC-3, 5, 7, 14.

### U4b Web flow (`apps/web`)

**Purpose**: Setup page, game page wiring, hub registration, translations, result modal and best-stars persistence.
**Components**: P1 setup page (lazy route), P2 game page (replaces the U3 stub), P3 session and hook, P5 result
section, G10 progress cache, W1 `completeCopyCraftGame` and result types in `api/game.ts`, W3 registries (`GameType`,
`GameTypeFilter`, `RecentImprovements`, History, Statistics, Achievements, Admin), W4 `ScoreBreakdownModal` slot
`extraSection`, W5 locales en, es, pt, W6 tests (registry, IP safety, locale completeness). The hub tile comes from the
catalog row seeded later; the code registers the game type and route only.
**Sub-steps**: U4b.1 W1, G10, P3, P5, W4 (about 400 lines); U4b.2 P1, P2, W3, W5 keys, W6 tests (about 350 lines plus
JSON).
**Done when**: `apps/web` `npx tsc --noEmit`, `npx vitest run` (including the locale completeness, registry and IP
safety tests) and `npm run build` pass; session state machine tests pass with a fake API and clock; `copycraft` is not in
`GAME_FILTER_MAP`, `PREMIUM_GAMES` or `PAID_GAME_THEME_IDS` (Q4, Q19).
**Requirements**: FR-CC-7, 8, 9, 10, 21 (submit), 23, 24, 27, 30, 31, NFR-CC-4, 15.

### U5 Build, test, screenshots, PR

**Purpose**: Prove the whole change, document it, open the PR. No product code except fixes for failures found.
**Contents**: run every command in the execution plan; temporary screenshot harness (not committed) captures setup,
Easy, Medium, Hard, Check Build, result and the no-WebGL screen at 375 px and 1280 px; write the build-and-test
summary, the App follow-up note (Flutter WebView, `copycraft-services.md` Section 7) and the owner checklist (seed
order, playtest of target times, touch check); push; open the PR against `main` with `gh pr create`. No merge, no deploy,
no AWS call, no seed run.
**Done when**: all verification passes as listed (known failures aside), the PR exists, and the summary lists the
unverified assumptions U1 to U5 of `copycraft-components.md` Section 7.
**Requirements**: all (verification), AC30.1 (screenshots checked for branding), NFR-CC-3 (no CSP report-only violations).

---

## 3. Dependency Order

```mermaid
flowchart LR
    U1 --> U2
    U1 --> U3
    U3 --> U4a
    U4a --> U4b
    U2 --> U5
    U4b --> U5
```

**Text alternative**: U1 first. U2 and U3 both need only U1. U4a needs U3, U4b needs U4a, and U5 needs U2 and U4b.

Build order: **U1, U2, U3, U4a, U4b, U5**. Decided under owner delegation: U2 is built before U3 because it is small,
fully testable on its own, and fixes the response contract (`copycraft` payload) that U4b codes against. U3 comes before
U4a because the HUD needs the scene handle and the store. U4b is last among the product units because it wires
everything and holds the registries and translations. Details: `copycraft-component-dependency.md`.

---

## 4. Requirement and Story Map

No user stories were written (one main persona, acceptance criteria per requirement; state file). The map below is
requirement-to-unit and replaces a story map.

| Requirement | Unit | Notes |
|---|---|---|
| FR-CC-1, 2 | U1 | Blueprints and the blueprint test |
| FR-CC-3 | U1 (rules), U3 (pick) | Pure placement in U1, raycast hit in U3 |
| FR-CC-4, 5, 6 | U1 (rules), U4a (meter and dialog), U4b (result) | |
| FR-CC-7 | U3 (routes), U4b (level parse, hub through catalog) | |
| FR-CC-8 | U4b | Setup page and G10 |
| FR-CC-9 | U3 (G9), U4b (setup and game page use) | |
| FR-CC-10 | U4b | `startGame` and routing |
| FR-CC-11, 12 | U3 | Scene and textures |
| FR-CC-13, 14 | U3 (models, scene), U4a (switcher, zoom buttons) | |
| FR-CC-15 | U3 (key map), U4a (hotbar, wiring) | |
| FR-CC-16 | U3 (ghost meshes), U4a (toggle, latch) | |
| FR-CC-17 | U4a | Reference card |
| FR-CC-18 to 21 | U4a | Meter, timer, reset, Check Build |
| FR-CC-22 | U2 | Server scoring |
| FR-CC-23, 24 | U2 (server), U4b (display, rejection banner) | |
| FR-CC-25, 26 | U2 | |
| FR-CC-27 | U2 (backend registries), U4b (web registries) | |
| FR-CC-28 | U2 | Scripts written, not run |
| FR-CC-29 | U4a | Leave confirmation |
| FR-CC-30 | U4b (IP-safety test), U5 (screenshots), all units (text) | |
| FR-CC-31 | U4a (cues, toggle), U4b (preferences wiring) | |
| NFR-CC-1 | U3 (split), U5 (build report) | |
| NFR-CC-2 | U3 (three), U4a (font) | |
| NFR-CC-3 | U3, U4a, U5 | |
| NFR-CC-4 | U4b | |
| NFR-CC-5, 7 | U4a | |
| NFR-CC-6 | U3 | |
| NFR-CC-8 | U1 (parse), U2 (validator) | |
| NFR-CC-9 to 12 | U2 | |
| NFR-CC-13 | U1 to U4b | Pure logic tested without WebGL |
| NFR-CC-14 | U4a (root), documented follow-up | Flutter WebView in `copycraft-services.md` Section 7 |
| NFR-CC-15 | U2, U4b | Additive changes |

Every FR-CC-1 to 31 and NFR-CC-1 to 15 appears at least once.

---

## 5. Out of Scope for All Units

Flutter app screens (follow-up; A1 to A5 in `copycraft-components.md`), Auto-Build, difficulty 4, Daily Challenge and
Quest Map entries, running the seed scripts, deploying, any production or AWS write, merging the PR.
