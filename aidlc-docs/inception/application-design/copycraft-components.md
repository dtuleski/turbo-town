# CopyCraft - Components

**Created**: 2026-12-24
**Stage**: INCEPTION - Application Design
**Basis**: `../requirements/copycraft-requirements.md`, `../plans/copycraft-application-design-plan.md` (D1 to D13,
Q-U1, Q-U2), code read on `feat/copycraft` at `b05d8f3`

## 0. Overview and Locked Stack

CopyCraft is a free 3D block-building game. The player copies a reference build block by block on an 11 x 11 grass
platform and submits it; the Game Service rebuilds the comparison from the same blueprint data and scores it. The
work splits into three layers. A dependency-free rules module in `packages/shared/src/copycraft/` holds the three
blueprints, the bounds, placement, build parsing, accuracy, stars and tiers, and is imported by both the web and the
Game Service. A host-agnostic game core in `apps/web/src/games/copycraft/` holds the three.js scene and the HUD; it
makes no network, router or auth call, so the Flutter app can later show it in a WebView. A thin web host in
`apps/web/src/pages/copycraft/` owns `startGame`, `completeCopyCraftGame`, the setup page and the result modal. The
Game Service gets a CopyCraft completion branch beside the Circuit Builder one; the Leaderboard gets the game type
and a history query fix. Seed scripts are written and not run.

**Technology stack (locked once this design is approved)**

| Area | Choice | Status |
|---|---|---|
| 3D | `three` 0.188.0 (r188), pinned exactly; `@types/three` 0.188.0 (dev), pinned exactly | New. WebGL 2 only (r163+); `PCFShadowMap` (D1) |
| Font | `@fontsource/press-start-2p` 5.3.1 (SIL OFL 1.1), only `latin-400.css` imported, inside the game chunk | New. woff2 12.5 KB, emitted as a file (above Vite's 4 KB inline limit), served from `'self'` |
| UI | React 18.2, Tailwind 3.4, `react-router-dom` 6, `react-i18next`, Apollo client (existing) | Existing |
| Build and tests | Vite 5.4 (installed), TypeScript 5.3, Vitest 4, `fast-check` (existing) | Existing |
| Sound | Existing `services/audioService.ts` and `hooks/useGameAudio.ts` (synthesised Web Audio cues) | Existing (D6) |
| Shared rules | `packages/shared`, Jest 29, `fast-check` 3 (existing); the CopyCraft module imports nothing | Existing tooling |
| Game Service, Leaderboard | Node Lambda, TypeScript, `zod` 3, Jest (existing) | Existing |
| Not used | `@react-three/fiber`, `OrbitControls` from `three/examples`, Font Awesome, Google Fonts for the game, Inter, image or audio files, CDN scripts, analytics in the game | Locked |

---

## 1. Findings From the Code That Shape the Design

| # | Finding (file read) | Consequence |
|---|---|---|
| F1 | The Game Service routes GraphQL by operation name and returns the full resolver object whatever the selection set (`handlers/game.handler.ts`); `schema.graphql` files are documentation only (no file loads them) | The web can send its own `CompleteGame` document with a `copycraft` selection (D8). `schema.graphql` gets a documentation update only |
| F2 | `completeGame` checks ownership and IN_PROGRESS, then branches to `completeCircuitBuilderGame` before the generic path (`services/game.service.ts`) | `completeCopyCraftGame` branches at the same place |
| F3 | `startGame` order: tier, quest, challenge, paid gate, difficulty-4 gate, `checkLimit`, `validateTheme`, `create`, `incrementUsage` | The CopyCraft difficulty bound runs first, before the tier read, so a refusal costs no play and no read (FR-CC-25) |
| F4 | `completeGameInputSchema` is a plain `z.object` (drops undeclared keys); `circuitSubmission` is `z.unknown().optional()` | `copycraftSubmission: z.unknown().optional()` |
| F5 | `sanitizeError` passes `ValidationError` and `AuthorizationError` messages through; neither class has a `code`, so the client sees `extensions.code: 'INTERNAL_ERROR'` for both (`utils/error-mapper.ts`, `utils/errors.ts`) | The web classifies a rejection by the exact message text, kept in shared constants (`COPYCRAFT_SUBMISSION_REJECTED_MESSAGE`), and "already completed" by `'already been completed'` |
| F6 | `ScoreBreakdownModal` has no slot for extra content; its rows show base, difficulty, speed, accuracy | Optional `extraSection` prop (D7) |
| F7 | `services/audioService.ts` builds nothing until `unlock()`; cues `place`, `spark`, `celebration` exist | Reused (D6) |
| F8 | `usePresentationPreferences` exposes `reducedMotion`, `soundEnabled`, `setSoundEnabled` (key `sound_enabled`) | The page passes these to the core (FR-CC-31, NFR-CC-7) |
| F9 | Leaderboard `queryUserHistory`: `Limit` applies before `FilterExpression`; no caller passes `gameType` today | Repository fix (D9) |
| F10 | Leaderboard event handler rejects a `gameType` not in its enum; `validateScore` needs a config per game; `getConcreteGameTypes` feeds Overall | `COPYCRAFT` in the enum, a `copycraft` config (1 to 3600 s, 0 to 6000), and the Overall list (FR-CC-27, AC27.1) |
| F11 | Leaderboard entries store `difficulty` (EASY, MEDIUM, HARD), `completionTime` and `accuracy` exactly as the event sends them (`leaderboard.repository.ts` `createEntry`) | Stars can be recomputed from history (requirements assumption A1 confirmed) |
| F12 | `App.tsx` imports every page eagerly; no `React.lazy` exists | CopyCraft adds two lazy routes with a local boundary (NFR-CC-1) |
| F13 | `utils/circuitEngine.ts`, `utils/questShared.ts`, `utils/challengeShared.ts` import `packages/shared/src/...` by relative path from one funnel file | `games/copycraft/shared.ts` is the CopyCraft funnel, imported only by lazy chunks |
| F14 | `apps/web/index.html` loads Poppins only; CSP (Report-Only) allows `font-src 'self' https://fonts.gstatic.com`, `img-src 'self' data: ...`, no `blob:` | Bundled font from `'self'`; textures are `CanvasTexture` objects (no URL at all); no CSP change (NFR-CC-3) |
| F15 | `__tests__/circuitBuilderRegistry.test.ts` reads registry sources through `import.meta.glob(..., '?raw')` | `copycraftRegistry.test.ts` follows it, plus the IP-safety scan (AC30.1) |
| F16 | `GameStatus`, `startedAt: Date` on the game record (`packages/shared/src/types/entities.ts`, repository converts ISO strings to `Date`) | Server elapsed time is `now - startedAt` (NFR-CC-8) |

---

## 2. Component Map

```text
packages/shared/src/copycraft/      S1-S6  rules: types, constants, blueprints, placement, evaluation, parsing
apps/web/src/games/copycraft/       G1-G14 game core: pure helpers, three.js scene, HUD, root component
apps/web/src/pages/copycraft/       P1-P5  web host: setup page, game page, session hook, boundary, result section
apps/web/src/(api|config|...)       W1-W6  API, routes, registries, modal slot, locales, tests
services/game/src/                  B1-B6  start bound, completion branch, validator, score, types, handler
services/leaderboard/src/           L1-L2  game type and config, history query fix
scripts/                            D1     seed and verify scripts (not run)
apps/mobile/                        A1-A5  app follow-up (documented only, follow-up unit)
```

Signatures: `copycraft-component-methods.md`. Orchestration and errors: `copycraft-services.md`. Dependencies: `copycraft-services.md` Section 9.

---

## 3. Components

### 3.1 Shared rules - `packages/shared/src/copycraft/` (unit U1)

| Id | Component (file) | Responsibility |
|---|---|---|
| S1 | Types (`types.ts`) | `CopyCraftBlockType`, `CopyCraftCell`, `CopyCraftBlock`, `CopyCraftDifficulty`, `CopyCraftGhostPolicy`, `CopyCraftReferenceView`, `CopyCraftLevel`, `CopyCraftEvaluation`, `CopyCraftTier`, `CopyCraftStars`, `CopyCraftHit` |
| S2 | Constants (`constants.ts`) | Theme id `COPYCRAFT`, catalog id `copycraft`, block type order (hotbar 1 to 6), bounds, volume cap 1089, time bounds, star and tier thresholds, rejection messages |
| S3 | Blueprints (`blueprints.ts`) | Builders for the three blueprints, frozen `COPYCRAFT_LEVELS`, `getCopyCraftLevel`, `isCopyCraftDifficulty`. Single source for web and server (FR-CC-1) |
| S4 | Cells and placement (`cells.ts`, `placement.ts`) | Cell keys `"x,y,z"`, bounds check, `copycraftPlaceTarget` and `copycraftBreakTarget` from a hit (FR-CC-3) |
| S5 | Evaluation (`evaluate.ts`) | `evaluateCopyCraftBuild` (correct, total, extra, wrong type, accuracy as integers and one ratio), `copycraftStars`, `copycraftStarsFromAccuracy`, `copycraftTier` (FR-CC-4 to 6) |
| S6 | Parsing and blueprint checks (`parse.ts`, `index.ts`) | `parseCopyCraftBuild(unknown)` strict parse of a submitted build (array, entries, bounds, types, duplicates); `findCopyCraftBlueprintIssues(levels)` for the blueprint test (FR-CC-2, NFR-CC-8). `index.ts` re-exports; `packages/shared/src/index.ts` gains `export * from './copycraft'` (additive; every name is prefixed `copycraft`, `CopyCraft` or `COPYCRAFT_`) |

### 3.2 Game core - `apps/web/src/games/copycraft/` (units U3 and U4a; G10 belongs to U4b)

Pure helpers (`core/`) import nothing from React, three.js or the DOM, except G6, which takes a canvas factory.

| Id | Component (file) | Responsibility |
|---|---|---|
| G1 | Shared funnel (`shared.ts`) | The only web module naming `packages/shared/src/copycraft/*` (per-file relative imports). Imported only by the game core and the CopyCraft pages, which are lazy |
| G2 | Build store (`core/buildStore.ts`) | Holds the build as `Map<cellKey, type>`; `place`, `remove`, `reset`, `entries`, `evaluation`; change events. Uses S4 and S5 |
| G3 | Orbit model (`core/orbit.ts`) | Spherical camera state `{ theta, phi, radius }`, drag, wheel, pinch, key steps, clamps (phi 0.20 to 1.40 rad, radius 6 to 24), camera position from state and target |
| G4 | Pointer gesture model (`core/gesture.ts`) | Tap-versus-drag rule (6 CSS px), button and modifier routing to place, break or orbit, two-pointer pinch (FR-CC-13, AC13.1, FR-CC-14) |
| G5 | Key map (`core/keys.ts`) | Key to action: 1 to 6, B, X, R, G, arrows, + and -, Esc; ignored with Ctrl, Meta or Alt, in text fields, and while a dialog is open (except Esc) (FR-CC-15) |
| G6 | Texture patterns (`core/texturePatterns.ts`) | Deterministic 64 x 64 RGBA pixel data per block type from a seeded generator (spec colours and motifs); no image files (FR-CC-12) |
| G7 | Reference drawing (`core/isometric.ts`, `core/layers.ts`) | Isometric face polygons for front and back views in painter's order; per-layer top-down grids over the blueprint's bounding box (FR-CC-17) |
| G8 | Clock and submission (`core/clock.ts`, `core/submission.ts`) | `mm:ss` text, elapsed whole seconds from the ready time; the submission object (build entries in key order, ghost-used flag, seconds) |
| G9 | Capability check (`core/webgl.ts`) | `canCreateWebGL2(createCanvas)`: creates a `webgl2` context and releases it through `WEBGL_lose_context` (FR-CC-9) |
| G10 | Progress cache (`core/progress.ts`) | Best stars and best score per level from leaderboard history (S5 star rule), `localStorage` cache per user merged by maximum (FR-CC-8) |
| G11 | Scene (`three/scene.ts`, `three/textures.ts`) | `createCopyCraftScene(container, options)`: renderer (WebGL 2, `PCFShadowMap`, pixel ratio capped at 2), sky `#7ec0ee` and fog, ambient and directional light, 11 x 11 grass at y = -1 with centre tile tint and grid helper, block meshes with shared geometry and per-type materials, ghost meshes, hover wireframe (yellow build, red break), raycast pick, render on demand, resize observer, `dispose()` releasing every geometry, material, texture, listener and the WebGL context (FR-CC-11, FR-CC-16, NFR-CC-6, NFR-CC-10) |
| G12 | HUD components (`ui/*.tsx`, `ui/copycraft.css`) | Top bar (title, level, accuracy meter, timer, ghost toggle, sound toggle, Check Build, Reset, Back), reference card (Picture and Layers tabs), mode switcher, hotbar, zoom buttons, Check Build dialog, confirm dialog, toasts, live region; `mc-panel` and `mc-btn` styles; Press Start 2P import (FR-CC-13 to 21, 29, NFR-CC-5, NFR-CC-7) |
| G13 | Root component (`ui/CopyCraftGame.tsx`) | Host-agnostic root: wires G2 to G12, keyboard and pointer listeners, audio cues (through a host-given `playCue`), ghost-used latch, fatal error capture; reports `onReady`, `onSubmit`, `onExit`, `onFatalError` (NFR-CC-14) |
| G14 | Core index (`index.ts`) | Exports `CopyCraftGame` and its prop types; the game page's only import from the core besides G1 |

### 3.3 Web host - `apps/web/src/pages/copycraft/` (unit U4b; P4 belongs to U3)

| Id | Component (file) | Responsibility |
|---|---|---|
| P1 | Setup page (`CopyCraftSetupPage.tsx`) | Lazy. Three level cards (name, isometric thumbnail from G7, block count, target time, ghost availability, best stars, best score), how-to-play, WebGL 2 check, Start navigates to `/copycraft/game?level=n`. No three.js import |
| P2 | Game page (`CopyCraftGamePage.tsx`) | Lazy (the only importer of G14, so the only chunk with three.js). Parses `level`; runs P3; renders G13 with translated strings and preferences; shows `ScoreBreakdownModal` with P5 |
| P3 | Session hook (`useCopyCraftSession.ts`, `copycraftSession.ts`) | React-free session (`copycraftSession.ts`, injected API and clock) plus a hook: WebGL check, `startGame`, start outcome routing, submit with retry snapshot, rejection classification, progress cache write (`copycraft-services.md` Section 2) |
| P4 | Route boundary (`CopyCraftRouteBoundary.tsx`) | Suspense fallback and error boundary for the lazy chunk: translated "could not load" message, Reload and Back to hub |
| P5 | Result section (`CopyCraftResultSection.tsx`) | Stars, tier, correct / total, extra, ghost factor, from the server's `copycraft` payload only (AC23.1) |

### 3.4 Web shared files (units U3 for W2, U4b for W1, W3 to W6)

| Id | Component (file) | Responsibility |
|---|---|---|
| W1 | API (`api/game.ts`) | `COMPLETE_COPYCRAFT_GAME` document, `completeCopyCraftGame()`, `CopyCraftSubmissionInput`, `CopyCraftResult` (declared locally; `api/game.ts` is eager and imports nothing from G1) (D8) |
| W2 | Routes (`config/constants.ts`, `App.tsx`) | `ROUTES.COPYCRAFT_SETUP = '/copycraft/setup'`, `ROUTES.COPYCRAFT_GAME = '/copycraft/game'`; two `React.lazy` routes under `ProtectedRoute` wrapped in P4 (FR-CC-7, NFR-CC-1) |
| W3 | Registries | `GameType.COPYCRAFT` in `api/leaderboard.ts`; display entries (🧱, "CopyCraft", `#c29558`) in `GameTypeFilter.tsx`, `RecentImprovements.tsx`, `HistoryPage.tsx`, `StatisticsPage.tsx`, `AchievementsPage.tsx`, `AdminDashboard.tsx`. Not in `GAME_FILTER_MAP`, `PREMIUM_GAMES`, `PAID_GAME_THEME_IDS` (FR-CC-27, Q4, Q19) |
| W4 | Modal slot (`components/game/ScoreBreakdownModal.tsx`) | Optional `extraSection?: ReactNode` rendered after the score rows (D7) |
| W5 | Locales (`locales/{en,es,pt}.json`) | `gameTypes.COPYCRAFT`, `games.copycraft.{title,description,category}` (hub tile), `copycraft.*` block (NFR-CC-4) |
| W6 | Tests (`__tests__/copycraftRegistry.test.ts`, `__tests__/copycraftIpSafety.test.ts`, `locales/__tests__/copycraftLocaleCompleteness.test.ts`, core tests under `games/copycraft/**/__tests__/`) | Registry presence and absence checks, IP-safety scan (AC30.1), locale completeness, pure-core tests |

### 3.5 Backend - `services/game/src/`, `services/leaderboard/src/`, `scripts/` (unit U2)

| Id | Component (file) | Responsibility |
|---|---|---|
| B1 | Start bound (`services/game.service.ts`) | For `themeId === 'COPYCRAFT'`, `difficulty` must satisfy `isCopyCraftDifficulty`; otherwise `ValidationError(COPYCRAFT_LEVEL_UNAVAILABLE_MESSAGE)` before the tier read (FR-CC-25) |
| B2 | Completion branch (`services/game.service.ts`, `completeCopyCraftGame`) | Validate (B3), evaluate with S5 against the record's level, score (B4), update, achievements (non-blocking), metrics, event, cache invalidation, `finalizeQuest`; rejection writes nothing (FR-CC-22 to 26) |
| B3 | Submission validator (`utils/copycraft-validation.ts`) | Wrapper parse (strict `zod`: `build`, `ghostUsed`), S6 build parse, ghost rule, time bounds; returns `{ ok: true, value }` or `{ ok: false, stage }` and never throws (NFR-CC-8) |
| B4 | Score breakdown (`services/score-calculator.service.ts`, `calculateCopyCraftBreakdown`; constants in `utils/copycraft.ts`) | base 1200 x multiplier x accuracy factor x speed bonus x ghost factor, clamped 0 to 6000, returned in the existing `ScoreBreakdown` shape plus the ghost factor (FR-CC-22) |
| B5 | Types, schema and handler (`types/index.ts`, `utils/validation.ts`, `handlers/game.handler.ts`, `schema.graphql`, `services/review.service.ts`) | `copycraftSubmission?: unknown` input; `copycraft?: CopyCraftResultPayload` response; handler maps `copycraft: result.copycraft ?? null`; `COPYCRAFT` in the review list |
| B6 | Constants (`utils/copycraft.ts`) | Re-exports the theme id and messages from S2; score weights and cap |
| L1 | Leaderboard game type (`types/index.ts`, `services/scoring.service.ts`, `services/leaderboard.service.ts`, `services/anomaly.service.ts`, `schema.graphql`) | `GameType.COPYCRAFT`; standard-formula case; `copycraft` validation config (1 to 3600 s, score 0 to 6000); Overall list; difficulty list; enum doc |
| L2 | History query (`repositories/leaderboard.repository.ts`, `queryUserHistory`) | With a `gameType` filter, page with `ExclusiveStartKey` until `limit` matches or 10 pages; unchanged without a filter (D9) |
| D1 | Seed and verify (`scripts/seed-copycraft.sh`, `scripts/verify-copycraft-seed.sh`) | Copies of the Circuit Builder scripts with CopyCraft rows; same flags, prod guard (`SEED-PROD`), profile `dashden-new`, read-only verify; LF; not run (FR-CC-28) |

### 3.6 App follow-up - `apps/mobile/` (follow-up unit, documented only)

| Id | Component | Responsibility |
|---|---|---|
| A1 | Registry entry and filter | `kGameRegistry` entry `copycraft`; web `GAME_FILTER_MAP['copycraft'] = 'Puzzles & Logic'` in the same change (Q19) |
| A2 | Embed entry and bridge (web side) | `games/copycraft/embed/` entry, a versioned JSON message protocol mirroring G13's props and callbacks, a page guard, an embed Vite build into `apps/mobile/assets/copycraft/` (Math Rally G14 to G16, T1) |
| A3 | Play screen | Flutter screen hosting the bundled game in a hardened WebView (`flutter_inappwebview`, local asset server, no file access, no external navigation), owning `startGame` and `completeGame` through `GameSessionController` |
| A4 | Leaderboard and meta | `LeaderboardGameType.copycraft`, `gameTypeMeta` icon and name, l10n strings |
| A5 | Tests | Flutter tests for registry, bridge validation and screen states; run on the Mac |

---

## 4. Data Decisions

- **Coordinates**: integer cells; a block at `(x, y, z)` is the unit cube centred on that point. The grass layer is
  y = -1 (top face at y = -0.5). Front is +z; the default camera looks from the front-right (theta 0.6 rad).
- **Build identity**: a cell key `"x,y,z"` with integers written by `String(n)`, so `-0` never occurs (S4 normalises
  `-0` to `0`).
- **Submission**: `{ build: [{ x, y, z, type }], ghostUsed }` plus the existing top-level `completionTime` and
  `attempts: 1`. Sorted by key on the web for a stable payload; the server does not rely on order.
- **Response**: existing `scoreBreakdown` plus `copycraft: { stars, tier, accuracy, correct, total, extra, ghostUsed,
  ghostFactor }`.
- **Persistence**: no new table. Scores through the existing game record and leaderboard event; best stars from
  leaderboard history plus a per-user `localStorage` key `copycraft.progress.v1.<userId>`.

---

## 5. Requirement Coverage

| Requirement | Components |
|---|---|
| FR-CC-1, FR-CC-2 | S3, S6 |
| FR-CC-3 | S4, G2, G11 (pick) |
| FR-CC-4 to FR-CC-6 | S5, G12 (meter, dialog), P5 |
| FR-CC-7 | W2, P2 (level parse), D1 (route in catalog row) |
| FR-CC-8 | P1, G10, L2 |
| FR-CC-9 | G9, P1, P3 |
| FR-CC-10 | P3 |
| FR-CC-11, FR-CC-12 | G11, G6 |
| FR-CC-13 to FR-CC-15 | G3, G4, G5, G12, G13 |
| FR-CC-16 | G11, G13 (ghost-used latch) |
| FR-CC-17 | G7, G12 |
| FR-CC-18 to FR-CC-21 | G12, G13, G8 |
| FR-CC-22 to FR-CC-24 | B2, B3, B4, B5, P3, P5, W1 |
| FR-CC-25 | B1 |
| FR-CC-26 | B2, L1 |
| FR-CC-27 | W2, W3, W5, B5, L1 |
| FR-CC-28 | D1 |
| FR-CC-29 | G12 (confirm dialog), G13 |
| FR-CC-30 | W6 (scan), all text sources |
| FR-CC-31 | G13, P2, existing audio service |
| NFR-CC-1 | W2, P2, G14 |
| NFR-CC-2 | U3 and U4a dependency steps |
| NFR-CC-3 | G6, G11 (`CanvasTexture`), G12 (bundled font) |
| NFR-CC-4 | W5, W6 |
| NFR-CC-5 | G4, G12 |
| NFR-CC-6 | G11 |
| NFR-CC-7 | G12, G13 |
| NFR-CC-8 | B3, S6 |
| NFR-CC-9 | B2, B4 |
| NFR-CC-10 | G11, G13, P4, B2 |
| NFR-CC-11 | B2, B3 |
| NFR-CC-12 | B2 (existing checks) |
| NFR-CC-13 | S1 to S6, G2 to G10, B3, B4 |
| NFR-CC-14 | G13, G14, follow-up A1 to A5 |
| NFR-CC-15 | W1 (D8), B5 (additive), P3 (missing field handling) |

---

## 6. Security Baseline Compliance (application design)

| Rule | Status | Basis |
|---|---|---|
| SECURITY-03 Logging | Compliant for new code | B2 and B3 log `userId`, `gameId`, difficulty, block count, accuracy, score, rejection stage; never the build, token or username. The existing handler catch logs the username for every refused request (pre-existing debt, as Math Rally F17) |
| SECURITY-04 Headers | No change, checked | No new origin; CSP stays Report-Only (pre-existing open item) |
| SECURITY-05 Input validation | Compliant | B3 and S6: length check before any element parse, strict keys, integer and range checks, duplicate check, time bounds |
| SECURITY-08 Access control | Compliant | `userId` from the verified JWT; ownership and IN_PROGRESS checks reused; free tier needs no gate |
| SECURITY-09 Hardening | Compliant | One generic rejection message; no stack in the UI (P4, G13); no source maps change |
| SECURITY-10 Supply chain | Compliant for new dependencies | Exact pins, lockfile, `npm audit` recorded in U3 and U4a; licences MIT (three) and OFL-1.1 (font) |
| SECURITY-11 Secure design | Compliant, with stated limit | Score only from server evaluation; time and ghost flag are browser-reported and bounded (NFR-CC-9) |
| SECURITY-15 Fail-safe | Compliant | Validator never throws; every rejection before any write; scene and audio disposed on unmount; fatal errors end in a message with Back |
| SECURITY-01, 02, 06, 07, 12, 13, 14 | N/A | No new store, network path, IAM, auth flow or alerting |

No blocking finding.

---

## 7. Unverified Assumptions Carried Into Construction

| # | Assumption | Checked in | If false |
|---|---|---|---|
| U1 | three r188 with named imports tree-shakes to about 150 KB gzip in the game chunk | U3 build report | Accept and record; the chunk loads only for CopyCraft players |
| U2 | The relative `packages/shared` import works on Vercel (true for Daily Challenge) | Owner check after merge (PR note) | Same fix as the other funnels |
| U3 | Headless Chrome in the screenshot harness creates a WebGL 2 context (SwiftShader) | Screenshot harness | Run Chrome with `--use-angle=swiftshader --enable-unsafe-swiftshader`; if still none, screenshot the setup page and the no-WebGL screen and record it |
| U4 | Touch orbit and pinch feel right on iOS Safari and Android Chrome | Owner pre-launch check | Tune G3 and G4 constants |
| U5 | Target times suit kids (requirements A3) | Owner playtest | Edit `targetTimeSeconds` in S3 |
