# CopyCraft - Application Design and Units Plan

**Created**: 2026-12-24
**Stage**: INCEPTION - Application Design and Units Generation (one merged plan, as `quest-map-application-design-plan.md`)
**Basis**: `../requirements/copycraft-requirements.md` (FR-CC-1 to 31, NFR-CC-1 to 15),
`../requirements/copycraft-requirement-verification-questions.md` (Q1 to Q21); code read on `feat/copycraft` at `b05d8f3`
(origin/main `2e6a8b0` plus the requirements commit)
**Approval mode**: owner delegation ("Be as autonomous as possible. Make decisions and let me know once it's ready for
review."). Every question below is answered and marked "Owner answer" or "Decided under owner delegation". No approval
pause; the design review and the code review still run.

---

## Part 1 - Application Design Checklist

- [x] Read requirements, questions, reverse-engineering artifacts, and the Circuit Builder and Quest Map design docs
- [x] Read the code the design touches (listed in `copycraft-components.md` Section 1, findings F1 to F16)
- [x] Read the Math Rally WebView pattern (`origin/feat/math-kart`, `aidlc-docs/inception/application-design/math-rally-components.md`;
      the brief's file name `math-kart-components.md` does not exist on that branch)
- [x] Check current npm versions of the new dependencies (three 0.188.0, @types/three 0.188.0,
      @fontsource/press-start-2p 5.3.1, OFL-1.1) and the three.js r188 renderer constraints
- [x] Answer the design questions below
- [x] Generate `copycraft-components.md` (components, responsibilities, locked stack)
- [x] Generate `copycraft-component-methods.md` (signatures and types)
- [x] Generate `copycraft-services.md` (orchestration, state machines, error handling)
- [x] Dependency matrix and data flows: merged into `copycraft-services.md` Section 9 (separate file not written; this step is limited to four files)
- [x] Validate completeness: every FR-CC and NFR-CC maps to a component (components Section 5)
- [x] Security Baseline compliance summary (components Section 6)

## Part 2 - Units Checklist

- [x] Decide the unit split (Q-U1) (recorded in Part 4)
- [ ] Generate `copycraft-unit-of-work.md` (deferred: not written in this step)
- [ ] Generate `copycraft-unit-of-work-dependency.md` (deferred: Section 9 of services covers component dependencies; unit order is in Q-U1)
- [ ] Generate `copycraft-unit-of-work-story-map.md` (deferred; components Section 5 maps requirements to components)
- [x] Validate: dependency matrix acyclic (services Section 9); per-unit requirement ownership is deferred with the unit documents

---

## Part 3 - Design Questions

### Question D1
three.js r188 (current `three` on npm) throws on WebGL 1 ("WebGL 1 is not supported since r163") and has removed
`PCFSoftShadowMap` (it logs a warning and falls back to `PCFShadowMap`). The spec names "r128 or newer" and
`PCFSoftShadowMap`. Which version and shadow type?

A) three 0.188.0 pinned exactly, `PCFShadowMap`, and a WebGL 2 check before `startGame`
B) three 0.128 to keep `PCFSoftShadowMap` and WebGL 1
X) Other

[Answer]: A
**Status**: Decided under owner delegation. The spec allows "r128 or newer". r128 is five years old and gets no
security fixes. WebGL 2 is in every browser the app supports (Safari 15+, Chrome, Firefox, Android WebView).

### Question D2
How is the 3D layer structured?

A) Plain three.js objects owned by a framework-free scene module (`createCopyCraftScene`), driven by a React component
   through an imperative handle; React renders only the HUD
B) `@react-three/fiber`
X) Other

[Answer]: A
**Status**: Decided under owner delegation. One new runtime dependency instead of three; the scene can be mounted
by any host (NFR-CC-14); React state never re-renders the canvas.

### Question D3
How are blocks drawn?

A) One `Mesh` per placed block, sharing one `BoxGeometry` and one material per block type; ghost blocks the same with
   one shared ghost material; render on demand (a frame only after a change or camera move)
B) `InstancedMesh` per type
X) Other

[Answer]: A
**Status**: Decided under owner delegation. The largest build is 208 blocks and the volume cap is 1089; plain meshes
keep raycasting and add/remove simple. Render-on-demand keeps phones cool. `InstancedMesh` is the lever if the
manual performance check fails (NFR-CC-6).

### Question D4
Where do the rules live?

A) `packages/shared/src/copycraft/`, dependency-free TypeScript: blueprints, bounds, placement, build parsing,
   accuracy, stars, tier. The score formula lives in the Game Service (like Circuit Builder), because only the server
   computes a score
B) Everything, score included, in `packages/shared`
X) Other

[Answer]: A
**Status**: Decided under owner delegation. The browser never shows a score before Submit (the preview shows stars
and tier only), so the formula has one user.

### Question D5
How does the game core stay host-agnostic for the later Flutter WebView (NFR-CC-14)?

A) `apps/web/src/games/copycraft/` holds the scene, the HUD components and pure helpers. Its root component
   `CopyCraftGame` takes the level, a translate function, sound and reduced-motion flags, the submit state, and
   callbacks; it imports no router, no API module, no auth context and no `react-i18next`. The web page
   (`pages/copycraft/`) wraps it with `startGame` and `completeGame`. A message protocol and an embed entry are built
   in the app follow-up unit, as Math Rally's G14 to G16
B) Build the message protocol and embed entry now
X) Other

[Answer]: A
**Status**: Decided under owner delegation. Flutter cannot run here, so a protocol built now would be untested on its
far side. Math Rally's lesson (one core, typed host channel, host owns API calls) is kept by the prop boundary,
which maps one-to-one onto messages later (`copycraft-services.md` Section 7).

### Question D6
Sound: new audio code or the existing service?

A) Reuse `services/audioService.ts` through `hooks/useGameAudio.ts` (gesture unlock, synthesised cues, disposal,
   tested): place uses cue `place`, break uses `spark`, success uses `celebration`. `unlock()` is called only from a
   gesture while sound is on, so no audio context exists while sound is off (AC31.1)
B) A new CopyCraft audio module
X) Other

[Answer]: A
**Status**: Decided under owner delegation.

### Question D7
How does the result modal show stars and the tier?

A) `ScoreBreakdownModal` gains one optional prop `extraSection?: ReactNode`, rendered under the score rows; CopyCraft
   passes a section with stars, tier, correct / total, extra blocks and the ghost factor. Other games pass nothing and
   render as today
B) A CopyCraft-only modal
X) Other

[Answer]: A
**Status**: Decided under owner delegation (resolves requirements assumption A5).

### Question D8
How does the web call `completeGame` for CopyCraft?

A) A separate document `COMPLETE_COPYCRAFT_GAME` (operation name `CompleteGame`, so the Game Service routes it as
   today) with a `copycraft { ... }` selection, and a function `completeCopyCraftGame()`. The shared `COMPLETE_GAME`
   document of every other game is not touched
B) Add `copycraft` to the shared `COMPLETE_GAME` selection
X) Other

[Answer]: A
**Status**: Decided under owner delegation. With B, every game would select a field an older Lambda does not return
while web and backend deploy in either order (NFR-CC-15).

### Question D9
The leaderboard's `queryUserHistory` applies `Limit` before the `gameType` `FilterExpression`
(`services/leaderboard/src/repositories/leaderboard.repository.ts`), so `getUserScoreHistory(COPYCRAFT, 100)` reads the
user's 100 newest entries of any game and keeps only the CopyCraft ones. A player who played 100 other games since
their last CopyCraft game would see no best stars. What does the setup page rely on?

A) Fix the repository: with a `gameType` filter, page through the index (`ExclusiveStartKey`) until `limit` matching
   items are found or 10 pages have been read; without a filter, behaviour is unchanged. No caller passes `gameType`
   today (web: `RecentImprovements`, `ScoreTrendsChart`, `AchievementsPage`, `DashboardPage`, `HistoryPage`,
   `StatisticsPage`; app: `feature_providers.dart`), so only CopyCraft sees the change. The `localStorage` cache keeps
   the best value ever seen on the device (merge by maximum)
B) Rely on the cache only
X) Other

[Answer]: A
**Status**: Decided under owner delegation. Additive to the Leaderboard unit; bounded read cost (at most 10 pages).

### Question D10
Medium and Hard blueprints and target times (requirements Q1, Q10 let the functional design author them).

A) Medium "Stone Watchtower" (5 x 5 footprint, top layer y = 8, 143 blocks, all six types); Hard "Modern Villa"
   (9 x 7 footprint, flat roofs, upper storey and glass-railed terrace, top layer y = 6, 208 blocks). Target times
   from the Easy rate (300 s / 83 blocks), rounded to 30 s: Easy 300 s, Medium 510 s, Hard 750 s. Full rules go in the CC1 functional design (Construction phase, not yet authored)
B) Keep the provisional 480 s and 720 s
X) Other

[Answer]: A
**Status**: Decided under owner delegation. Requirements Q10 set the rule ("about the same rate, rounded to 30 s");
480 and 720 were placeholders.

### Question D11
Requirements NFR-CC-8 says unknown keys in the submission are "stripped". Strip or reject?

A) Reject (strict parse), like `circuitSubmission`. The web sends exactly the declared keys, so only a hand-made
   request can carry extra keys
B) Strip
X) Other

[Answer]: A
**Status**: Decided under owner delegation. Supersedes the word "stripped" in requirements NFR-CC-8 (the requirements file is not edited in this step; see Part 6).

### Question D12
NFR-CC-8 asks for a per-level minimum completion time. A fixed per-level floor would reject an honest early submit of
a small partial build. What floor?

A) `max(2 x difficulty, ceil(build.length x 0.4))` seconds: every submitted block needs at least one tap or click,
   and 0.4 s per block is faster than a person can aim and click. The existing `validateCompletionTime` floor
   (2 s per difficulty level) stays. Upper bounds: 3600 s and server elapsed time since `startedAt` plus 5 s
B) A fixed floor per level
X) Other

[Answer]: A
**Status**: Decided under owner delegation. Supersedes requirements FR-CC-1 and NFR-CC-8 (not edited in this step; see Part 6) ("minimum completion
time" becomes the shared constant `COPYCRAFT_MIN_SECONDS_PER_BLOCK`).

### Question D13
Hub tile icon, history colour, catalog display order.

A) Icon 🧱 (brick, a generic emoji), colour `#c29558` (the planks colour), `displayOrder` 24 (Circuit Builder is 23;
   the verify script warns on a collision)
X) Other

[Answer]: A
**Status**: Decided under owner delegation.

---

## Part 4 - Unit Questions

### Question Q-U1
How is CopyCraft split into units?

A) Four units, built in order CC1, CC2, CC3 (CC2 and CC3 can run in parallel once CC1 is done), plus CC4 documented
   only:
   - CC1 Shared core (`packages/shared/src/copycraft/`)
   - CC2 Backend and seed (`services/game`, `services/leaderboard`, `scripts/`)
   - CC3 Web game (`apps/web`: dependencies, game core, pages, API, registries, locales)
   - CC4 App follow-up (`apps/mobile`), documented, not built in this run
B) One unit per package with the registries split out
X) Other

[Answer]: A
**Status**: Decided under owner delegation. One branch and one PR (owner brief); units order the work and the
reviews. The web registries sit in CC3 because they change the same files as the routes.

### Question Q-U2
Does CC2 depend on CC3 or the reverse?

A) Neither depends on the other at build time. Both import CC1. At run time CC3 needs CC2's `copycraft` response
   field; the web treats a missing field as "unavailable" and never crashes (`copycraft-services.md` Section 5.3)
X) Other

[Answer]: A
**Status**: Decided under owner delegation.

---

## Part 5 - Ambiguity Check

No answer above combines options or defers a choice. Two items stay unverified and are carried into construction
(`copycraft-components.md` Section 7): bundle size of three r188 after tree-shaking (U1) and touch behaviour on real
phones (U4).
---
## Part 6 - Deltas Against the Requirements File
The requirements file (copycraft-requirements.md) is unchanged by this step. These design decisions supersede it and must be applied when the requirements are next edited (or read as overriding):
- D10: target times Easy 300 s, Medium 510 s, Hard 750 s (requirements say 300, 480, 720).
- D11: unknown keys in the submission are rejected, not stripped (NFR-CC-8).
- D12: minimum completion time is `max(2 x difficulty, ceil(build.length x 0.4))` seconds (FR-CC-1, NFR-CC-8).
- D9: Leaderboard history query fix (L2) is added to the Leaderboard unit.
