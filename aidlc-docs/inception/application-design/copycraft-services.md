# CopyCraft - Services and Orchestration

**Created**: 2026-12-24
**Stage**: INCEPTION - Application Design
How the components of `copycraft-components.md` work together: the play flow, the session state machine, the
server completion path, error handling per operation, input validation, invariant ownership, testability, and the
mapping onto a later WebView host.

---

## 1. Play Flow

```mermaid
sequenceDiagram
    participant U as Player
    participant S as Setup page P1
    participant G as Game page P2 and session P3
    participant C as Game core G13
    participant GS as Game Service
    participant LB as Leaderboard
    U->>S: open /copycraft/setup
    S->>LB: getUserScoreHistory COPYCRAFT 100
    S-->>U: levels with best stars (cache first)
    U->>S: Start level n
    S->>G: navigate /copycraft/game?level=n
    G->>G: parse level, WebGL 2 check
    G->>GS: startGame COPYCRAFT difficulty n
    GS-->>G: game id
    G->>C: mount
    C-->>G: onReady (timer starts)
    U->>C: build, Check Build previews
    U->>C: Submit build
    C->>G: onSubmit(build, ghostUsed, seconds)
    G->>GS: completeGame with copycraftSubmission
    GS->>GS: validate, evaluate, score
    GS->>LB: GameCompleted event
    GS-->>G: scoreBreakdown and copycraft
    G-->>U: ScoreBreakdownModal with stars and tier
```

**Text alternative**: the setup page reads the player's CopyCraft history for best stars, showing the cached values
first. Start opens the game page, which checks the level parameter and WebGL 2, calls `startGame`, then mounts the
game core. The timer starts when the first frame is drawn. The player builds and may preview with Check Build.
Submit sends the build to `completeGame`; the Game Service validates it, evaluates it against the blueprint, scores
it, publishes the leaderboard event and returns the breakdown and the CopyCraft result, which the page shows in the
result modal.

---

## 2. Session State Machine (P3, `copycraftSession.ts`)

```mermaid
stateDiagram-v2
    [*] --> checking
    checking --> noWebGL: no WebGL 2
    checking --> starting: WebGL 2 ok
    starting --> startFailed: error or canPlay false
    starting --> playing: game id
    playing --> submitting: submit
    submitting --> submitted: result
    submitting --> playing: rejected, unavailable or alreadyCompleted
    playing --> fatal: render failure
    submitted --> [*]
```

**Text alternative**: `checking` runs the WebGL 2 check; without it the session ends in `noWebGL` and never calls
`startGame`. `starting` calls `startGame`; a failure or `canPlay: false` goes to `startFailed` with a route (rate
limit page or setup page with a flag). With a game id the session is `playing`. Submit moves to `submitting`; a result
moves to `submitted`; a failure returns to `playing` with `failure` set and the snapshot kept. A render failure at any
playing time moves to `fatal`.

Rules:
- `start()` runs once per session object; a second call is a no-op (React StrictMode mounts effects twice in
  development; the session is held in a ref created once).
- `submit` is ignored unless `phase === 'playing'`. It stores the snapshot, then calls the API. `retry()` resends the
  stored snapshot with its original `completionSeconds`.
- `alreadyCompleted` means an earlier request was saved but its response was lost. The page shows "This build was
  already saved" with a Back to levels button; no retry.
- `onScored` writes the server's stars and score into the progress cache (G10), merged by maximum.
- No logging in the session; server text is never shown (the classification reads it only).

Start outcome routing (same rules as `circuitGameSession.ts`, minus the paywall: the game is free):

| Start result | Route |
|---|---|
| `canPlay: true` and an id | stay, `playing` |
| error matching rate limit (`isRateLimitError`) | `ROUTES.RATE_LIMIT` |
| `canPlay: false` | `ROUTES.RATE_LIMIT` |
| any other error or a malformed result | `ROUTES.COPYCRAFT_SETUP` with state `{ startFailed: true }`; the setup page shows a translated notice |

---

## 3. Server Completion Path (B2)

Order inside `completeGame` after the existing ownership and IN_PROGRESS checks:

1. `game.themeId === 'COPYCRAFT'` branches to `completeCopyCraftGame`; the generic path never runs.
2. `level = getCopyCraftLevel(game.difficulty)`; `null` (a record from before the start bound) is a rejection with
   stage `shape`.
3. `serverElapsedSeconds = (Date.now() - game.startedAt.getTime()) / 1000`.
4. `validateCopyCraftSubmission(input.copycraftSubmission, input.completionTime, level, serverElapsedSeconds)`.
5. `evaluation = evaluateCopyCraftBuild(level, value.build)`; `stars = copycraftStars(...)`; `tier = copycraftTier(...)`.
6. `effectiveTime = max(value.completionTime, serverElapsedSeconds - 5)`; `calculateCopyCraftBreakdown(evaluation, level, effectiveTime, value.ghostUsed)`. Score and stars use `effectiveTime`, so a client cannot claim a shorter time than the server measured. For COPYCRAFT, any client-sent score, accuracy, stars or tier field is never read.
7. `gameRepository.update` as a conditional write (`ConditionExpression: status = IN_PROGRESS`) with status COMPLETED, `completedAt`, `completionTime: effectiveTime`, `attempts: 1`, `score`. `ConditionalCheckFailed` maps to the existing "already been completed" error, so two concurrent `completeGame` calls cannot both write. Step 8 (event publish) runs only after this write succeeds.
8. Achievements (try/catch, error logged, never blocks), metrics, `publishGameCompleted` with `gameType: 'COPYCRAFT'`,
   difficulty EASY/MEDIUM/HARD, server score, `accuracy: evaluation.accuracy`, `performanceMetrics { attempts: 1,
   hintsUsed: 0, pauseCount: 0, averageResponseTime: effectiveTime }`.
9. `statisticsCache.delete(userId)`, `finalizeQuest(userId, game, score)` (returns nothing: CopyCraft is in no quest).
10. Return `{ game, achievements, scoreBreakdown, copycraft }`.

Steps 2 to 6 run before any write, so a rejection writes nothing, publishes nothing and leaves the game IN_PROGRESS
(FR-CC-24).

---

## 4. Validation of External Inputs

| Input | Owner | Rules | On failure |
|---|---|---|---|
| `startGame.difficulty` with theme `COPYCRAFT` | B1 | Required; integer 1, 2 or 3 (`isCopyCraftDifficulty`). The existing schema already requires an integer 1 to 5 | `ValidationError(COPYCRAFT_LEVEL_UNAVAILABLE_MESSAGE)` before the tier read; no play used; `logger.warn` with `userId`, difficulty |
| `copycraftSubmission` | B3 | The outer `completeGame` schema types it as `z.unknown()`; only B3 parses it. A COPYCRAFT request body over 64 KB (1089 entries x about 50 bytes is about 55 KB) is rejected before the submission is parsed. Required for COPYCRAFT; object with exactly `build` and `ghostUsed` (strict) | stage `shape` |
| `copycraftSubmission.build` | S6 via B3 | Array; length 1 to 1089 checked before any entry is read; each entry an object with exactly `x`, `y`, `z`, `type`; `x`, `y`, `z` safe integers within `|x| <= 5`, `|z| <= 5`, `0 <= y <= 8`; `type` one of the six strings; no two entries with the same cell | stage `build` |
| `copycraftSubmission.ghostUsed` | B3 | Boolean; must be `false` when the level's ghost policy is `UNAVAILABLE` (Hard) | stage `shape` (not boolean) or `ghost` |
| `completionTime` (top level) | B3 | Finite number; `>= max(2 x difficulty, ceil(build.length x 0.4))`; `<= 3600`; `<= serverElapsedSeconds + 5` | stage `time` |
| `attempts` (top level) | existing schema | Positive integer (web sends 1); ignored by CopyCraft | existing `ZodError`, `INTERNAL_ERROR` (pre-existing behaviour) |
| URL `level` | P3 `parseLevelParam` | Exactly one `level` parameter with the string `1`, `2` or `3` | `Navigate` to `ROUTES.COPYCRAFT_SETUP`, no `startGame` (AC7.2) |
| Router state `startFailed` | P1 | `typeof state === 'object' && state.startFailed === true` | Ignored |
| `localStorage` progress cache | G10 | JSON object; per level `stars` integer 0 to 3 and `score` integer 0 to 6000 or `null`; anything else for a level reads as `{ stars: 0, score: null }` | Bad value ignored; never throws (storage access in try/catch) |
| Leaderboard history entries | G10 | Use only entries with `gameType === 'COPYCRAFT'`, `difficulty` in EASY/MEDIUM/HARD, finite `score`, `accuracy` in [0, 1], finite `completionTime`; others skipped | Skipped |

---

## 5. Error Handling per Operation

### 5.1 Web

| Operation | Failure | Recoverable | Caller or player receives | Logged |
|---|---|---|---|---|
| Lazy chunk load (P4) | Network error, stale deploy | Yes | "CopyCraft could not load." with Reload and Back to hub | `console.error('CopyCraft chunk failed')` (name only) |
| WebGL 2 check (G9) | No context | Fatal for this device | Setup: Start buttons disabled and a notice; game page: `noWebGL` screen with Back; `startGame` not called | No |
| `startGame` (P3) | Rate limit; other error | Rate limit: no (until reset); other: yes | Rate limit page; setup page notice "Could not start. Try again." | No (server logs) |
| Scene creation (G11) | `SceneStartError` after `startGame` | Fatal for this attempt (the play is spent, as any game that fails after start) | "The 3D view could not start." with Back; `onFatalError('RENDER_FAILED')` | `console.error('CopyCraft render failed')` |
| Render frame (G11) | Exception in render; `webglcontextlost` | Context lost: wait for `webglcontextrestored`, rebuild materials and meshes from the store; render exception: fatal | Fatal: same screen as above; the build stays in memory but cannot be submitted (no screen to check it) | `console.error` with error name only |
| Texture creation (G6, G11) | 2D canvas context `null` | Yes | Material falls back to the plain block colour | No |
| Audio (existing service) | Unsupported or failing | Yes | Silence | No |
| `completeCopyCraftGame` | Message equals `COPYCRAFT_SUBMISSION_REJECTED_MESSAGE` | Yes | `rejected`: banner "We could not verify this build. Check it and submit again." Build kept, editing allowed | No |
| `completeCopyCraftGame` | Message contains `already been completed` | No | `alreadyCompleted`: "This build was already saved." Back to levels | No |
| `completeCopyCraftGame` | Any other error, or a response without `scoreBreakdown` or `copycraft` | Yes | `unavailable`: "Could not save right now." with Retry (same snapshot) | No |
| Progress cache read and write | Storage blocked or quota | Yes | Empty values; write skipped | No |
| History request (P1) | Error | Yes | Cached values or empty; page usable | No |

### 5.2 Game Service

| Operation | Failure | Recoverable | Caller receives | Logged |
|---|---|---|---|---|
| Start bound (B1) | Difficulty not 1 to 3 | Yes (pick a level) | `ValidationError`, fixed message | `warn` `{ userId, themeId, difficulty, stage: 'difficulty' }` |
| Validation (B3) | Any stage | Yes | `ValidationError(COPYCRAFT_SUBMISSION_REJECTED_MESSAGE)`; game stays IN_PROGRESS | `warn` `{ userId, gameId, difficulty, stage, blockCount }` (`blockCount` only when `build` is an array) |
| Level lookup | No level for the record's difficulty | No | Same generic rejection | `warn` stage `shape` |
| Evaluation and score | Non-finite result (cannot happen with validated input) | No | Score clamps to 0 (`clampRange` returns the low bound) | No |
| `gameRepository.update` | DynamoDB error | Yes (retry) | `INTERNAL_ERROR` (existing mapper) | `error` (existing handler catch) |
| Achievements | Any error | Yes | Ignored; completion continues | `error` (existing pattern) |
| Concurrent completion | Second call fails the conditional write (`status = IN_PROGRESS`) | No | Existing "already been completed" error; nothing published by the losing call | `warn` |
| Event publish | EventBridge error | Existing behaviour: the error propagates after the record is COMPLETED (same as Circuit Builder); a retry gets `alreadyCompleted` | `INTERNAL_ERROR` | `error` |
| Unexpected exception | Any | No | `INTERNAL_ERROR`, no detail | `error` (existing) |

### 5.3 Leaderboard

| Operation | Failure | Caller receives | Logged |
|---|---|---|---|
| Event with `COPYCRAFT` before L1 deploys | `Invalid gameType` | Event retried then DLQ; no entry (why the seed runs last) | Existing `error` |
| `validateScore` | Score above 6000 or time outside 1 to 3600 | Event rejected | Existing `error` |
| History paging (L2) | DynamoDB error on a later page | Error propagates as today (`INTERNAL_ERROR`) | Existing |

Mixed deploy order (NFR-CC-15): the web before the Game Service gets `copycraft: null` or a validation failure; the
session treats a missing field as `unavailable`, and CopyCraft is unreachable anyway until the seed runs. The Game
Service before the web changes nothing for other games (additive branch and field).

---

## 6. Invariant Ownership

| Invariant | Owner | Why there |
|---|---|---|
| Web and server use the same blueprints and rules | S3, S5 (one module, imported by both through G1 and `@memory-game/shared`) | One source of truth (FR-CC-1) |
| Blueprints obey bounds, types, uniqueness, ordering | S6 test over `COPYCRAFT_LEVELS` | Caught at build time, never at run time |
| A placed block is inside the bounds and on an empty cell | S4, enforced by G2 | The store is the only writer of the build |
| Score, stars and tier come only from the server | B2, B4; P5 renders the payload | SECURITY-11 |
| A rejected submission writes nothing | B2 step order | SECURITY-15 |
| Ghost-used latch never resets during an attempt | G13 (latched on Medium the first time the guide shows) | The core owns the guide; Reset does not clear it (AC16.2) |
| Hard never shows a ghost and never submits `ghostUsed: true` | G13 (no toggle) and B3 (rejects) | Client for UX, server for trust |
| Three.js only in the game chunk | P2 is the only importer of G14; W6 registry test asserts `App.tsx` uses `lazy(() => import('./pages/copycraft/...'))` and no eager file imports `games/copycraft` | NFR-CC-1 |
| No brand names, logos, third-party assets or branded fonts | W6 IP-safety test scans the locale block, the catalog seed entry and the game chunk for `minecraft`, `mojang`, `creeper`, `steve`, and fails on image or audio files under `games/copycraft`. Textures are generated in code (G6); sounds come only from the existing synthesised audio service; fonts are OFL; the catalog seed lists CopyCraft with a neutral description and no third-party artwork | FR-CC-30 |
| No external URL in the game chunk | W6 test fails if the game chunk references an external URL | SECURITY-13 |
| Fonts, CSP and headers | Press Start 2P and Inter are self-hosted woff2 files (OFL licence files included) served from the same origin; no external font or script CDN; CSP unchanged from the web app baseline, no `unsafe-eval`, no new origins for CopyCraft; no player IP goes to a third party | SECURITY-04, SECURITY-13, NFR-CC-2 |

---

### 6.1 Accepted risks

- `ghostUsed` on Medium is client-asserted and cannot be verified server-side, so the 0.85 ghost penalty can be skipped by a modified client. Accepted.
- A failed event publish after COMPLETED leaves the score off the leaderboard and a retry reports "already saved". Accepted, shared with Circuit Builder.

---

## 7. WebView Host Mapping (for the follow-up unit)

The core's props map one-to-one onto messages, so the follow-up adds a channel without changing the core:

| Core prop or callback | Later message (game to host or host to game) |
|---|---|
| `level`, `soundEnabled`, `reducedMotion`, translations | host `init { v, level, sound, reducedMotion, lang }`; the embed loads the `copycraft` locale block |
| `onReady` | game `ready { v }` |
| `onSubmit` | game `submit { build, ghostUsed, completionSeconds }` |
| `submitState`, `locked` | host `submitState { state }`, host `result { stars, tier, ... }` |
| `onSoundChange` | game `soundChanged { enabled }` |
| `onExit` | game `exit {}` |
| `onFatalError` | game `error { code }` |
| `playCue`, `unlockAudio` | embed entry wires the same audio service inside the WebView |

The web host stays the reference implementation; the Flutter host owns `startGame` and `completeGame`, holds the
token, and validates every message (Math Rally A3, G14).

---

## 8. Testability

| Layer | Test type | Tool |
|---|---|---|
| S1 to S6 | Unit and property tests (blueprint counts and positions, placement, parse rejections, accuracy and star boundaries, `fast-check` for parse round-trip and accuracy range) | Jest in `packages/shared` |
| G2 to G10 | Unit tests without DOM or WebGL (`G9` with a fake canvas factory, `G10` with a fake `Storage`) | Vitest |
| G12 HUD components | Render tests with Testing Library if present in `apps/web`; otherwise covered by pure helpers and screenshots | Vitest |
| G11, G13 with three.js | Not unit tested; screenshot harness (temporary, not committed) and manual play | Headless Chrome |
| P3 session | Unit tests with a fake API and clock | Vitest |
| B1 to B4 | Service tests with mocked repositories (pattern `game.service.circuit.test.ts`), validator tests, score property tests | Jest in `services/game` |
| L1, L2 | Scoring config test, repository paging test with a mocked client | Jest in `services/leaderboard` |
| D1 | `bash -n`, LF check | Shell |

---

## 9. Dependencies and Data Flow

Arrows read "imports or calls". The graph has no cycle.

| Component | Depends on |
|---|---|
| S1 to S6 | Nothing (S2 to S6 import S1 and each other in the order S1, S2, S4, S3, S5, S6) |
| G1 | S1 to S6 |
| G2 to G10 | G1 (types and rules only); G6 and G9 take injected factories |
| G11 | `three`, G1, G3 (types), G6 |
| G12, G13 | React, G2 to G9 (G12 also G7; neither imports G10, which is U4b), G11 through a handle, host callbacks |
| P1 | G1, G7, G9, G10, W1 (history through the existing leaderboard API module), `usePresentationPreferences` |
| P2, P3 | G14 (P2 only), G9, G10, W1, `useGameAudio`, `ScoreBreakdownModal` (W4), P5 |
| W1 to W5 | Existing web modules; W1 imports nothing from G1 |
| B1 to B4 | S1 to S6 through `@memory-game/shared`; existing repositories and event publisher |
| L1, L2 | Existing Leaderboard modules only |

Data flow: S3 blueprints reach the browser (G13 ghost, G7 reference) and the Game Service (B2 evaluation) from the same
source. A build travels once, browser to Game Service, inside `copycraftSubmission`. The score, stars and tier travel
back in `scoreBreakdown` and `copycraft`, and to the Leaderboard in the `GameCompleted` event (`difficulty`, `score`,
`accuracy`, `completionTime`). The setup page reads those entries back to derive best stars (F11). Unit order for
construction: U1, U2, U3, U4a, U4b, U5, then the follow-up unit documented only (`copycraft-unit-of-work.md` Section 3).

## 10. Score Formula (decided)

Decided under owner delegation: the proposal in requirements AC22.1 is adopted unchanged. `score = round(1200 x
multiplier x accuracyFactor x speedBonus x ghostFactor)`, clamped to 0 to 6000. Multiplier 1.0, 1.5, 2.0 for Easy,
Medium, Hard. Accuracy factor `1.5 x accuracy` below 100% and 2.0 at 100%. Speed bonus
`clamp(1 + 0.25 x (target - time) / target, 0.80, 1.25)`. Ghost factor 0.85 on Medium when the guide was shown, else
1.0. Stars: 1 at accuracy >= 60%, 2 at 100%, 3 at 100% within the target time. The maximum, Hard at 100% in time with
no ghost, is `1200 x 2 x 2 x 1.25 = 6000`, which equals the cap. Constants live in B6 (`utils/copycraft.ts`); the
tests in U2 fix tests for AC22.2 to AC22.6.