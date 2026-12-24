# CopyCraft - Requirements

**Feature**: CopyCraft, a free 3D block-building game on dashden.app: the player copies a reference build block by
block on a 3D grid
**Depth**: Standard (style reference: `quest-map-requirements.md`)
**Sources**: owner request and full spec "VoxelCraft Architect - Build Specification for Kiro & dashden.app"
(`.agents/tasks/copycraft/owner-spec.md`, logged verbatim in `aidlc-docs/audit.md`); decisions in
`copycraft-requirement-verification-questions.md` (21 questions, each marked "Owner answer" or "Decided under owner
delegation"; no approval pause, at the owner's request)
**Reverse engineering basis**: `aidlc-docs/inception/reverse-engineering/` (HEAD `a328c74`). The code cited below was
read on branch `feat/copycraft` at `2e6a8b0` (origin/main).

---

## 1. Intent Analysis

| Dimension | Assessment |
|---|---|
| User request | "build a new game on dashden.app called CopyCraft. This game is a minecraft-style and [m]ust have three levels. Easy, medium and hard", using the attached spec |
| Request type | New Feature (new game type) |
| Clarity | Clear for scene, controls and the Easy blueprint; open points (levels, scoring, tier, platforms, extras) answered by the owner or decided under delegation |
| Scope | Multiple components: `apps/web` (new lazy route, Three.js), `packages/shared` (blueprints and rules), `services/game` (scored completion path), `services/leaderboard` (game type), seed scripts. `apps/mobile` is not changed |
| Complexity | Moderate to complex: the first WebGL 3D game in the app and the first lazy-loaded route, plus a server-authoritative scoring path |
| Audience | Kids 8 to 16 and families; en, es, pt; desktop and phone browsers |

**Personas**: Free kid player (main audience; 3 plays per 24 h); paid player (same game, higher allowance); parent
(sees a safe, non-branded game in the hub).

---

## 2. Scope

**In v1 (web only)**: setup page with three levels and per-level best stars and best score; 3D build scene from the
spec (sky, fog, lights, shadows, 11 x 11 grass, grid, six procedural block textures); Build, Break and Rotate modes;
orbit and zoom with mouse, touch and keyboard; hotbar 1 to 6; reference card with isometric picture and Layers view;
ghost guide (Easy, Medium); live accuracy meter; Check Build modal (free preview); Reset; timer; Submit with
server-authoritative scoring and stars; result through `ScoreBreakdownModal`; Web Audio sounds with a toggle;
leaderboard, history and statistics entries; hub tile through the catalog; seed and verify scripts (not run).

**Not in v1**: see Section 11.

### Levels (Q1)

All three fit |x| <= 5, |z| <= 5, 0 <= y <= 8 and use only the six block types. Difficulty equals the level number.

| Level | Difficulty | Build | Ghost guide | Reference card | Target time |
|---|---|---|---|---|---|
| Easy | 1 | Cozy Starter House, exactly as spec Section 3 (83 blocks, below) | Available, on by default | Isometric front view, Layers view | 300 s |
| Medium | 2 | Stone watchtower: taller than the house, uses all six types, top layer at y = 7 or 8 | Available, off by default; using it costs 15% of the score | Isometric front view, Layers view | 480 s (FD may re-derive, Q10) |
| Hard | 3 | Modern villa: larger footprint filling more of the 11 x 11 area, more blocks than Medium | Not available | Isometric front and back views, Layers view | 720 s (FD may re-derive, Q10) |

Cozy Starter House block count (derived from spec Section 3): foundation y = 0 perimeter 16 cobble; walls y = 1 and
y = 2 perimeter 32 (8 log corners, 2 door at x = 0 z = 2, 1 glass at (2, 1, 0), 21 planks); roof y = 3 full 5 x 5 = 25;
roof y = 4 centred 3 x 3 = 9; chimney (1, 5, -1) 1 cobble. Total 83: 17 cobble, 8 log, 2 door, 1 glass, 21 planks,
34 roof. The Easy build already uses all six types; the rule "uses all six" is required of Medium only.

The functional design authors the Medium and Hard block lists; it may refine them but keeps these shapes, the bounds,
and Easy < Medium < Hard in block count.

---

## 3. Functional Requirements and Acceptance Criteria

### Shared rules (`packages/shared`)

**FR-CC-1 Blueprint data.** The three blueprints, their difficulty, target time, ghost policy (on by default, off by
default, unavailable), ghost score factor, reference views and minimum completion time live in `packages/shared` and
are exported for web and server.
- AC1.1: Web and Game Service import the same blueprint objects; no copy of the block lists exists elsewhere.
- AC1.2: The Easy blueprint equals the spec's Cozy Starter House: a test lists all 83 positions and types.

**FR-CC-2 Blueprint validation.** A test rejects any blueprint that breaks the rules.
- AC2.1: The test fails if any block is outside |x| <= 5, |z| <= 5, 0 <= y <= 8, has a type outside the six, or
  repeats a position; if Medium does not use all six types; if block counts are not Easy < Medium < Hard; if target
  times are not strictly increasing; if difficulties are not exactly 1, 2, 3.

**FR-CC-3 Placement rules (pure).** Given a build and a hit (cell and face normal), the shared rules decide the target
cell for Build (the cell adjacent to the hit face; the grass top places at y = 0) and Break (the hit block), and refuse
cells outside the bounds or already filled.
- AC3.1: Placing on the grass at (x, -1, z) targets (x, 0, z); placing on a block face targets the neighbour along the
  normal; a target outside the bounds or occupied is refused with no change.
- AC3.2: Break removes only a placed block; the grass cannot be broken.

**FR-CC-4 Accuracy (Q8).** A block is correct when position and type both match the blueprint. Extra blocks are placed
blocks at positions the blueprint does not contain. accuracy = correct / (blueprint total + extra).
- AC4.1: Exact copy gives 1.0. The exact copy plus one extra block gives total / (total + 1), below 1.0.
- AC4.2: A wrong-type block on a blueprint position counts neither as correct nor as extra.
- AC4.3: An empty build gives 0.

**FR-CC-5 Stars (Q9).** 0 stars below 60%; 1 star at >= 60%; 2 stars at 100%; 3 stars at 100% with completion time
<= the level's target time.
- AC5.1: Boundary tests at 59.9%, 60%, 99.9% and 100%, and at target time and target time + 1 s.

**FR-CC-6 Result tier.** MASTER BUILDER! at 100%, ALMOST THERE! at >= 60%, KEEP BUILDING! below 60% (spec 2.3). The tier
labels are translated (NFR-CC-4).

### Setup page and launch

**FR-CC-7 Route and catalog.** Catalog id `copycraft`, theme id `COPYCRAFT`, routes `/copycraft/setup` and
`/copycraft/game?level=<1|2|3>`, protected like other games. The hub tile comes from the catalog row (FR-CC-27).
- AC7.1: A signed-in user reaches the setup page from the hub tile; a signed-out user is redirected as for other games.
- AC7.2: A `level` value other than 1, 2 or 3 sends the player to the setup page without calling `startGame`.

**FR-CC-8 Setup page.** Shows the three levels with name, picture, block count, target time, ghost availability, best
stars and best score, and a Start button per level.
- AC8.1: Best stars and best score come from the player's CopyCraft entries in the leaderboard score history, stars
  recomputed with FR-CC-5 from the stored accuracy, completion time and difficulty (Q11). A player with no entries sees
  0 stars and no score.
- AC8.2: The last values are cached in `localStorage` per user and shown at once; if the history request fails, the
  cache (or empty values) is shown and the page stays usable.

**FR-CC-9 WebGL check before a play is spent.** Before `startGame`, the page checks that a WebGL context can be created.
- AC9.1: Without WebGL, the player sees a translated message and a Back button, and `startGame` is not called.

**FR-CC-10 Start.** Start calls the existing `startGame({ themeId: 'COPYCRAFT', difficulty })`. Failures follow the
existing patterns (rate limit page, generic error).
- AC10.1: An exhausted free allowance routes to `ROUTES.RATE_LIMIT` as other games do.

### Build scene and controls

**FR-CC-11 Scene (spec 2.1).** Three.js `WebGLRenderer` with shadows (`PCFSoftShadowMap`), sky `#7ec0ee` with matching
fog, ambient and directional light, 11 x 11 grass platform at y = -1 with a subtle grid on top, canvas resized with its
container and device pixel ratio capped (NFR-CC-6).

**FR-CC-12 Procedural textures (spec 2.1).** Six 64 x 64 canvas textures with nearest filtering, colours and patterns as
the spec lists (planks `#c29558`, log `#6e5030`, cobble `#888888`, roof `#b34739`, glass `#7dd3fc` at opacity 0.72,
door `#5c3a21`). No image files.

**FR-CC-13 Modes (spec 2.2).** Build places the selected block (yellow wireframe preview), Break removes a block (red
wireframe preview), Rotate orbits on drag. A visible mode switcher shows the current mode.
- AC13.1: In Build and Break, a pointer that moves more than a small threshold between down and up is a drag (orbit)
  and places or breaks nothing.

**FR-CC-14 Camera (spec 2.2).** Orbit by right-drag, Shift + left-drag, Rotate-mode drag, one-finger drag in Rotate mode,
and arrow keys; polar angle clamped so the camera never goes below the ground; zoom radius 6 to 24 by wheel, pinch,
on-screen + and - buttons, and + and - keys.

**FR-CC-15 Hotbar and keys.** Bottom hotbar with the six blocks; keys 1 to 6 select a block; B, X and R select Build,
Break and Rotate; G toggles the ghost guide where available; Esc closes an open modal. Keys are ignored while a text
field or modal button has focus where they would conflict.

**FR-CC-16 Ghost guide (spec 2.3, Q7).** Translucent sky-blue blocks at every blueprint position that has no correctly
typed block. A position with a wrong-type block keeps its ghost.
- AC16.1: Easy starts with the guide on; Medium starts with it off; Hard shows no ghost toggle and no ghost blocks.
- AC16.2: On Medium, turning the guide on at any time marks the attempt as ghost-used, shown in the HUD, and that
  mark stays after turning it off or after Reset.

**FR-CC-17 Reference card (spec 2.3, Q17).** Floating, collapsible card (top-right on desktop, collapsible panel on
phones) with an isometric SVG picture drawn from the blueprint data and a Layers view with one top-down grid per y
layer. Hard adds a back view.
- AC17.1: Every blueprint block can be read from the Layers view (position and type, by colour and pattern plus a
  legend with block names).

**FR-CC-18 Live accuracy meter (spec 2.3).** Percentage, progress bar and "correct / total", plus "extra: n" when n > 0;
updated on every place, break and reset.

**FR-CC-19 Timer.** Shows elapsed mm:ss from the moment the scene is ready after a successful `startGame`; wall-clock,
no pause; Reset does not restart it (Q15).

**FR-CC-20 Reset.** Clears all placed blocks and restores the ghost guide after a confirmation; shows a toast.

**FR-CC-21 Check Build (Q14).** Opens a modal with the tier, accuracy, correct / total, extra count and the stars the build
would earn now, with "Keep building" and "Submit build". It records nothing.
- AC21.1: Checking does not call any API.
- AC21.2: "Submit build" is disabled when no block is placed.

### Submission and scoring

**FR-CC-22 Server-authoritative completion (Q3).** `completeGame` for a `COPYCRAFT` game takes its own path, like Circuit
Builder: the browser sends the build (list of x, y, z, type), the completion time and the ghost-used flag; the Game
Service validates them (NFR-CC-8), recomputes accuracy and stars with the shared rules against the blueprint of the
game record's difficulty, and computes the score. Client-sent accuracy, stars or score are never read.
- AC22.1 (formula): score = round(base x difficulty multiplier x accuracy factor x speed bonus x ghost factor), clamped
  to 0..6000. Constants are fixed in the functional design and must satisfy AC22.2 to AC22.6. Proposal (Q3): base 1200;
  multiplier 1.0 / 1.5 / 2.0; accuracy factor 1.5 x accuracy below 1.0 and 2.0 at 1.0; speed bonus
  clamp(1 + 0.25 x (target - time) / target, 0.80, 1.25); ghost factor 0.85 for ghost-used on Medium, else 1.0.
- AC22.2: At a fixed time, the score never decreases as accuracy rises. At a fixed accuracy, it never increases as time
  rises.
- AC22.3: On the same level and ghost setting, a 100% build at or under the target time scores more than any build
  below 100% at any time.
- AC22.4: The speed bonus stays within 0.80 to 1.25.
- AC22.5: A perfect build at its target time scores Easy < Medium < Hard; no input exceeds 6000.
- AC22.6: An empty or all-wrong build scores 0.

**FR-CC-23 Result.** The response carries the existing `scoreBreakdown` shape plus an additive `copycraft` field with
stars, accuracy, correct, total, extra and ghost-used. The game page shows the result through `ScoreBreakdownModal`
with the stars and tier.
- AC23.1: Stars shown after Submit are the server's, not the preview's.

**FR-CC-24 Rejected submission.** Any validation failure returns one generic message, writes no score, publishes no event,
and leaves the game IN_PROGRESS so the player can fix and resubmit (same contract as Circuit Builder).
- AC24.1: The game page shows a translated generic error and keeps the build on screen.

**FR-CC-25 Difficulty bound.** `startGame` with theme `COPYCRAFT` and a difficulty other than 1, 2 or 3 is rejected
before the rate limiter, costing no play.

**FR-CC-26 Side effects as other games.** A scored CopyCraft game updates the game record, achievements tracking, metrics,
the leaderboard event (`gameType: 'COPYCRAFT'`, difficulty EASY/MEDIUM/HARD, server score, server accuracy) and the
statistics cache, as the Circuit Builder path does.
- AC26.1: A completed game appears in the web leaderboard (CopyCraft filter and Overall), history and statistics with
  its own name and icon.

### Registries, hub and seed

**FR-CC-27 Registries.** Add `COPYCRAFT` wherever a new game type is registered, following Circuit Builder:
leaderboard `GameType` enum, scoring switch, `getConcreteGameTypes`, anomaly switch; Game Service review game types;
web `api/leaderboard.ts` `GameType`, `GameTypeFilter`, `RecentImprovements`, History, Statistics, Achievements and Admin
display maps, `ROUTES`, `App.tsx`, locales (`gameTypes` and the game's own block). Not added to any paid list (Q4),
the Daily Challenge rotation or the Quest Map (Q16), or `GAME_FILTER_MAP` (Q19).
- AC27.1: The Leaderboard accepts a `COPYCRAFT` event (its event handler rejects unknown game types today).

**FR-CC-28 Seed scripts (not run).** `scripts/seed-copycraft.sh` writes a PUBLISHED `COPYCRAFT` row to the themes table and
an ACTIVE `copycraft` catalog row (title "CopyCraft", route `/copycraft/setup`, category "Puzzles & Logic", age 8-16,
non-branded icon and description); `scripts/verify-copycraft-seed.sh` checks both read-only. Same flags, profile
handling and prod guard as `seed-circuit-builder.sh` and `verify-circuit-builder-seed.sh`.
- AC28.1: Both scripts pass `bash -n` and are LF. Neither is run in this task.

**FR-CC-29 Leave confirmation.** The in-game Back button asks for confirmation when at least one block is placed.

**FR-CC-30 IP safety (Q18).** "Minecraft-style" is visual inspiration only. No Minecraft name, logo, characters, textures,
sounds or branded fonts anywhere: code, comments shipped to the browser, UI text, locales, catalog row, metadata,
PR screenshots. Textures are generated in code. Press Start 2P is an OFL font not associated with the brand.
- AC30.1: A test finds no case-insensitive "minecraft" or "mojang" in `apps/web/src`, the shared CopyCraft module, the
  locales and the seed script (none exist there today; the AI-DLC docs may name the brand when describing this rule).

**FR-CC-31 Sound (Q13).** Short Web Audio sounds, synthesised in code, for place, break and success (MASTER BUILDER! on
Check Build or a 100% submitted result). They follow the app's sound setting (`STORAGE_KEYS.SOUND_ENABLED` through
`usePresentationPreferences`); the HUD toggle changes that same setting.
- AC31.1: With sound off, no audio context is created and nothing plays.
- AC31.2: The audio context is created on the first user gesture, never at page load; an unsupported or failing audio
  API means silence, never an error.

---

## 4. Non-Functional Requirements

- **NFR-CC-1 Separate chunk.** The CopyCraft pages load with `React.lazy`; Three.js and the CopyCraft font are only in that
  chunk. AC: after `npm run build`, the entry chunk contains no Three.js code and a separate CopyCraft chunk exists.
  This is the app's first lazy route (`App.tsx` imports every page eagerly today).
- **NFR-CC-2 Dependencies (SECURITY-10).** `three` (and its types) and the Press Start 2P font package as npm
  dependencies, pinned to exact versions, lockfile updated, `npm audit` result recorded; no CDN script or stylesheet.
- **NFR-CC-3 CSP.** No new origin and no CSP change expected: canvas textures need no `data:` or `blob:` URLs, the
  bundled font is `'self'`. AC: the screenshot harness records no CSP report-only violations from the CopyCraft pages; if
  one appears, the design narrows the fix and documents it (`apps/web/vercel.json`, Report-Only today).
- **NFR-CC-4 i18n.** Every visible string (levels, blocks, modes, HUD, tiers, toasts, errors, setup page) in en, es and
  pt; the existing locale completeness test passes with the new keys.
- **NFR-CC-5 Responsive and touch.** Playable at 375 px and 1280 px wide: HUD, hotbar and mode switcher fit without
  covering the build; touch targets at least 44 px; pinch zoom and zoom buttons; the page does not scroll or zoom while
  the player drags on the canvas.
- **NFR-CC-6 Performance (targets, checked by hand).** Up to the 1089-cell volume renders smoothly; geometry and
  materials shared per block type; pixel ratio capped at 2; render on demand or a light loop. Target 60 fps on a desktop
  and 30 fps on a mid-range phone; not measured automatically.
- **NFR-CC-7 Reduced motion and accessibility.** With `prefers-reduced-motion`, no camera easing, no animated progress
  bar, no toast slide. All HUD controls are buttons with accessible names and keyboard focus; the Check Build and result
  modals announce their result in a live region. Building by keyboard only (3D cursor) is out of scope.
- **NFR-CC-8 Input validation (SECURITY-05).** The submission is bounded before processing: build is an array of at most
  1089 entries (the volume); each entry has integer x, y, z within the bounds and a type among the six; no duplicate
  positions; at least one entry; completion time a finite number between the level's minimum (shared config) and 3600 s
  and not more than the server's elapsed time since `startedAt` plus a small tolerance; ghost-used a boolean, and false on
  Hard; unknown keys stripped. Any failure gives the FR-CC-24 generic rejection.
- **NFR-CC-9 Secure design (SECURITY-11), with stated limit.** Score and stars derive only from the server's
  recomputation. Limits: completion time and the ghost-used flag are reported by the browser and only bounded; a script
  can submit a perfect build, so it can equal (never exceed) a perfect, fast, ghost-free human result. Acceptable because
  the game is free and scores grant no money value.
- **NFR-CC-10 Fail closed and generic errors (SECURITY-09, SECURITY-15).** No stack trace or internal detail reaches the
  browser; a WebGL or render failure shows a translated message with a Back button; the game core catches its own errors
  and disposes the renderer, textures and listeners on unmount.
- **NFR-CC-11 Logging (SECURITY-03).** Log ids, level, block count, accuracy, score and rejection stage only; never the
  build payload, tokens or user details.
- **NFR-CC-12 Access control (SECURITY-08).** `userId` from the verified JWT; ownership and IN_PROGRESS checks reused.
- **NFR-CC-13 Testability.** Blueprints, placement, bounds, accuracy, stars, tiers and score inputs are pure TypeScript,
  unit tested without WebGL (shared Jest, web Vitest); Game Service tests cover validation, rejection and scoring; the
  Three.js layer is checked by the screenshot harness and manual play.
- **NFR-CC-14 WebView-ready core (Q5).** The playable surface (scene, HUD, modals) is a host-agnostic module that takes
  the level, translated strings, sound setting and callbacks (submit, exit) and makes no network call, no router call and
  no auth call; the dashden.app page wraps it with `startGame` and `completeGame`. It works with touch input only and in
  a full-viewport container, so the Flutter app can later show it in a WebView as Math Rally planned
  (`origin/feat/math-kart`, `math-rally-components.md`: one core, a typed host channel, the host owns API calls).
- **NFR-CC-15 Compatibility.** Additive API changes only; web and backend can deploy in either order without breaking any
  other game, and CopyCraft is unreachable until the seed runs.

---

## 5. Data Sketch

```text
CopyCraftBlockType = planks | log | cobble | roof | glass | door
CopyCraftLevel     { id, difficulty 1|2|3, nameKey, blocks: [{ x, y, z, type }], targetTimeSeconds,
                     minCompletionSeconds, ghost: ON_BY_DEFAULT | OFF_BY_DEFAULT | UNAVAILABLE,
                     ghostScoreFactor, referenceViews: [front] or [front, back] }
Submission (completeGame input, new optional field)
                   copycraftSubmission: { build: [{ x, y, z, type }], ghostUsed: boolean }
                   completionTime: existing field
Response addition  copycraft: { stars 0..3, accuracy, correct, total, extra, ghostUsed }
```

```mermaid
flowchart TD
    Setup["Setup page"] --> Check["WebGL check"]
    Check --> Start["startGame COPYCRAFT"]
    Start --> Build["Build scene"]
    Build --> Preview["Check Build preview"]
    Preview --> Build
    Preview --> Submit["Submit build"]
    Submit --> Server["Game Service validates and rescores"]
    Server --> Result["Result modal with server stars"]
    Server --> Board["Leaderboard event"]
```

**Text alternative:** The setup page checks WebGL, then calls `startGame`. The player builds and may preview with Check
Build as often as they like. Submit sends the build; the Game Service validates it, recomputes accuracy, stars and
score with the shared rules, stores the result and publishes the leaderboard event; the page shows the server's result.

---

## 6. Integration Points (read in code)

- `packages/shared/src/index.ts`: export the new CopyCraft module (additive, as `circuit` and `quest`).
- `services/game/src/services/game.service.ts`: `completeGame` branches to a new CopyCraft path before the generic
  logic, like `completeCircuitBuilderGame`; `startGame` gets the difficulty bound (FR-CC-25). Generic path caps free
  games at 6000; CopyCraft clamps to the same 6000.
- `services/game/src/services/score-calculator.service.ts`: new breakdown method returning the existing
  `ScoreBreakdown` shape.
- `services/game/src/utils/validation.ts` (`completeGameInputSchema` gets the optional submission field, passed as
  `unknown` like `circuitSubmission`), `handlers/game.handler.ts` (response mapping), `services/review.service.ts`
  (game type list).
- `services/leaderboard/src/types/index.ts`, `services/scoring.service.ts`, `services/leaderboard.service.ts`
  (`getConcreteGameTypes`), `services/anomaly.service.ts`, `handlers/event.handler.ts` (validates against the enum).
- `apps/web`: `App.tsx`, `config/constants.ts`, `api/game.ts` (complete input and response), `api/leaderboard.ts`,
  `components/leaderboard/GameTypeFilter.tsx`, `components/dashboard/RecentImprovements.tsx`,
  `pages/dashboard/{History,Statistics,Achievements}Page.tsx`, `pages/admin/AdminDashboard.tsx`,
  `components/game/ScoreBreakdownModal.tsx`, `hooks/usePresentationPreferences.ts`, `locales/{en,es,pt}.json`; a funnel
  module for the shared import, like `utils/circuitEngine.ts` and `utils/challengeShared.ts` (relative source import;
  the Daily Challenge web release shows this works on Vercel today).
- Seed: `scripts/seed-circuit-builder.sh`, `scripts/verify-circuit-builder-seed.sh` as templates.
- Deploy: `.github/workflows/deploy-lambdas.yml` runs on push to `main` for `services/game/src/**`,
  `services/leaderboard/src/**`, `services/email-sender/**` and `packages/shared/**`, deploying
  `MemoryGame-GameService-prod`, `MemoryGame-LeaderboardService-prod` and `DashDen-EmailSender`. Merging also deploys
  dashden.app through Vercel. CopyCraft stays unreachable until the owner runs the seed.

---

## 7. Release Order (for the PR)

1. Merge the PR: CI deploys the Game and Leaderboard Lambdas (CopyCraft path is additive; no row means no tile); Vercel
   deploys the web with the routes in place.
2. Owner checks the live web and Lambdas.
3. Owner runs `scripts/seed-copycraft.sh --prod` (profile `dashden-new`, account 342278407349), then
   `scripts/verify-copycraft-seed.sh --prod`. Rollback: delete both rows.

Nothing in this task writes to production. Any AWS command run here is read-only.

---

## 8. Conflicts and Gaps Found

1. **Spec accuracy ignores extra blocks**: changed (Q8, FR-CC-4).
2. **Hidden blocks**: the Easy house's nine y = 3 roof blocks under the y = 4 layer are invisible from every outside view,
   so a picture alone does not fully specify the build; the Layers view fixes this (Q17).
3. **Fonts**: only Poppins is loaded (`index.html`); Inter replaced by Poppins, Press Start 2P bundled (Q12).
4. **Icons**: the app has no icon library; Font Awesome is not added (Q12).
5. **Free users cannot read `getGameHistory`** (paid-only); best stars use the leaderboard history (Q11).
6. **No lazy routes exist yet**; CopyCraft introduces the pattern (NFR-CC-1).
7. **Server time check is weak** (`validateCompletionTime` floor is 2 s x difficulty); CopyCraft adds a per-level floor
   and a bound against server elapsed time (NFR-CC-8).

---

## 9. apps/mobile Finding (how the app treats a catalog game it has no screen for)

Read in `apps/mobile` at `2e6a8b0`; Flutter was not run.

- **Hub**: `buildHubTiles` (`lib/game/hub_logic.dart`) loops over the app's own `kGameRegistry`
  (`lib/game/game_registry.dart`, 21 games) and looks each up in the catalog; catalog rows the registry does not know
  are skipped (its comment: "Games the registry does not know (color-by-number, traffic-lab, anything new) are left
  out"). An ACTIVE `copycraft` row therefore shows no tile in the app and causes no error. `GameCatalogItem.fromJson`
  defaults every field, so the row parses.
- **History and statistics**: `gameTypeMeta` and `gameTypeName` (`lib/stats/game_meta.dart`) fall back to a 🎮 icon, grey
  colour and a name built from the wire value ("Copycraft"), so CopyCraft scores from web play show without a crash.
- **Leaderboard picker**: `LeaderboardGameType` (`lib/api/stats_models.dart`) is a fixed enum, so the app cannot select
  a CopyCraft board; CopyCraft scores still count in Overall, which the server computes.
- **Test coupling**: `test/game/game_registry_test.dart` reads the web `GAME_FILTER_MAP` and fails when it holds an id
  that is neither in the registry nor in its Coming Soon set. The web therefore leaves `copycraft` out of that map
  (Q19). No CI runs Flutter (`deploy-lambdas.yml` is the only workflow). `test/paid_games_test.dart` reads
  `paid-games.ts`, which does not change (free game).
- **Conclusion**: nothing breaks and no fix is needed on the web or backend side beyond Q19. App support is the
  follow-up unit below.

### App follow-up unit (documented, not built)

Add a `copycraft` registry entry, the `GAME_FILTER_MAP` web entry in the same change, a CopyCraft play screen that
hosts the NFR-CC-14 core in a WebView (bundled files, host-owned `startGame` and `completeGame`, typed message channel,
hardened WebView as in the Math Rally design), the `LeaderboardGameType.copycraft` value, meta and l10n strings, and
Flutter tests; built and tested on the Mac.

---

## 10. Security Baseline Compliance (requirements stage)

| Rule | Status | Basis |
|---|---|---|
| SECURITY-03 Logging | Addressed | NFR-CC-11 |
| SECURITY-04 Headers | No change needed, checked | NFR-CC-3; CSP stays Report-Only (pre-existing open item) |
| SECURITY-05 Input validation | Addressed | NFR-CC-8 |
| SECURITY-08 Access control | Addressed | NFR-CC-12 |
| SECURITY-09 Hardening | Addressed | NFR-CC-10 |
| SECURITY-10 Supply chain | Addressed for new dependencies | NFR-CC-2 |
| SECURITY-11 Secure design | Addressed, with stated limit | FR-CC-22, NFR-CC-9 |
| SECURITY-15 Fail-safe | Addressed | FR-CC-24, NFR-CC-10 |
| SECURITY-01, 02, 06, 07, 12, 13, 14 | N/A | No new data store, network layer, IAM, auth flow or alerting; seed scripts reuse the existing tables |

No blocking finding.

---

## 11. Out of Scope

Flutter app screens (follow-up unit, Section 9); Auto-Build (Q2); difficulty 4; Daily Challenge and Quest Map (Q16);
saving an unfinished build across reloads or resuming an attempt; pause; undo and redo; keyboard-only 3D building;
level editor or free-build sandbox; multiplayer; new achievements; flipping the CSP to enforcing; running the seed
scripts, deploying, or any production write.

---

## 12. Unverified Assumptions

- A1 Leaderboard score history keeps accuracy unrounded (0 to 1) and the difficulty per entry, enough to recompute stars
  (event handler stores `detail.accuracy` as sent; design confirms the query fields).
- A2 Three.js tree-shakes and code-splits cleanly with Vite 5 into the lazy chunk; size measured in Build and Test.
- A3 Target times suit kids; not playtested (pre-launch owner check).
- A4 Touch orbit and pinch work in iOS Safari and Android Chrome; checked only in headless Chrome emulation here.
- A5 The `ScoreBreakdownModal` can show stars and a tier through props without changing other games.
- A6 Relative imports from `apps/web` into `packages/shared` keep working on Vercel (true for Daily Challenge today).

## 13. Decision Traceability

Q1 Section 2, FR-CC-1/2; Q2 Section 11; Q3 FR-CC-22; Q4 FR-CC-27; Q5 NFR-CC-14, Section 9; Q6 FR-CC-5/8/19, NFR-CC-4;
Q7 FR-CC-16; Q8 FR-CC-4; Q9 FR-CC-5; Q10 Section 2; Q11 FR-CC-8; Q12 NFR-CC-2; Q13 FR-CC-31;
Q14 FR-CC-21; Q15 FR-CC-19/20/29; Q16 FR-CC-27; Q17 FR-CC-17; Q18 FR-CC-30; Q19 FR-CC-27, Section 9; Q20 Section 9;
Q21 Section 10.
