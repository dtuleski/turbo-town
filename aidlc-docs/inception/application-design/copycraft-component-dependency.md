# CopyCraft - Component Dependency

**Created**: 2026-12-24
**Stage**: INCEPTION - Application Design (dependency view)
**Basis**: `copycraft-components.md` (component ids S, G, P, W, B, L, D, A), `copycraft-services.md` Section 9,
`copycraft-unit-of-work.md` (units U1 to U5)

Arrows read "imports or calls". The graph has no cycle. Decided under owner delegation: this file is the single place
where dependencies are mapped from components to units; the per-component table stays in `copycraft-services.md`
Section 9.

---

## 1. Layer Graph

```mermaid
flowchart TD
    SH["packages/shared copycraft (S1-S6) - U1"]
    BE["services/game B1-B6, services/leaderboard L1-L2, scripts D1 - U2"]
    CORE["web core helpers G2-G6, G9 - U3"]
    SCENE["web three.js scene G11, lazy route W2, boundary P4 - U3"]
    UI["web UI G7, G8, G12, root G13 - U4a"]
    FLOW["web flow P1-P3, P5, G10, W1, W3-W5 - U4b"]
    MOB["apps/mobile A1-A5 - follow-up"]
    SH --> BE
    SH --> CORE
    CORE --> SCENE
    SCENE --> UI
    CORE --> UI
    UI --> FLOW
    SH --> FLOW
    BE -. "runtime contract only" .-> FLOW
    UI -. "props and callbacks" .-> MOB
```

**Text alternative**: the shared rules module (U1) is the root. The backend (U2) and the web core helpers (U3) both
import it. The three.js scene (U3) uses the core helpers. The UI components and root component (U4a) use the scene
handle and the core helpers. The web flow (U4b) uses the UI root component and the shared rules, and talks to the
backend only at run time through the `completeGame` contract (dotted line, no import). The Flutter app follow-up reuses
the root component's props and callbacks through a WebView and is not built here.

---

## 2. Component Dependencies by Unit

| Unit | Components | Imports from other units | External packages |
|---|---|---|---|
| U1 | S1 to S6 | None | None (pure TypeScript) |
| U2 | B1 to B6, L1, L2, D1 | U1 through `@memory-game/shared` | `zod` (existing) |
| U3 | G1, G2, G3, G4, G5, G6, G9, G11, W2 (routes), P4, game page stub | U1 through G1 | `three`, `@types/three` (new, exact pins) |
| U4a | G7, G8, G12, G13, G14, CSS, font import | U1 (G1), U3 (G2 to G6, G9, G11 handle) | `@fontsource/press-start-2p` (new), React, existing `useGameAudio` types |
| U4b | P1, P2, P3, P5, G10, W1, W3, W4, W5, W6 tests | U1 (G1), U3 (W2, P4), U4a (G14) | Existing: Apollo, router, i18next |
| U5 | No product code | All | Existing tooling, headless Chrome for screenshots |

Rules that keep the graph acyclic and the chunk split intact:
- `packages/shared/src/copycraft/` imports nothing outside itself (NFR-CC-13).
- Only `games/copycraft/shared.ts` (G1) names the shared module on the web; it is imported only by lazy chunks.
- Only the game page (P2) imports G14, so only that chunk contains three.js (NFR-CC-1). `api/game.ts` (W1) declares its
  own types and never imports G1.
- U2 and U3 do not import each other. U4b needs U2's response field at run time, not at build time.

---

## 3. Build-Time and Run-Time Order

| Relation | Build time | Run time |
|---|---|---|
| U2 on U1 | Yes (types, blueprints, evaluation, parse) | Same code in the Lambda |
| U3 on U1 | Yes (cells, placement, types) | Same code in the browser |
| U4a on U3 | Yes (scene handle, store, orbit, gestures, keys) | Same chunk |
| U4b on U4a | Yes (root component) | Same chunk |
| U4b on U2 | No | Needs `copycraft` in the `completeGame` response and the `COPYCRAFT` game type; a missing field is shown as "Could not save right now" (`copycraft-services.md` Section 5.1) |
| Seed (U2 D1) on all deploys | No | Runs last, by the owner, after deploy; CopyCraft has no hub tile until then |

---

## 4. Parallelism and Critical Path

The only branch point is U2 versus U3, which both start once U1 is committed. One coder works the units in series, so
the order is fixed as U1, U2, U3, U4a, U4b, U5 (rationale in `copycraft-unit-of-work.md` Section 3). If a second coder
joins, U2 and U3 can run at the same time with no merge conflict: they touch disjoint directories. The critical path
for the playable game is U1, U3, U4a, U4b, U5; U2 sits beside it and must finish before U5's end-to-end checks.

## 5. Shared Files Touched by More Than One Unit

| File | Units | Handling |
|---|---|---|
| `packages/shared/src/index.ts` | U1 only | One additive export line |
| `apps/web/package.json`, lockfile | U3 (`three`), U4a (font) | Separate commits; exact pins |
| `apps/web/src/config/constants.ts`, `App.tsx` | U3 (routes) | U4b adds no route; it replaces the stub page and adds the setup page lazy import |
| `apps/web/src/locales/*.json` | U4b only | U3 and U4a use keys through a props object with English defaults in tests; U4b adds all keys in en, es, pt |
| `services/game/src/services/game.service.ts` | U2 only | |
| `apps/web/src/api/game.ts` | U4b only | |

Decision (Decided under owner delegation): locale keys are added once, in U4b, so the completeness test is run against
one finished block instead of three partial ones. U3 and U4a receive every string through props (the host-agnostic
core takes translated strings, NFR-CC-14), so this costs nothing.
