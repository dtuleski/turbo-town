# Mini Golf 3D: application design (minimal depth)

## Architecture
Physics stays 2D (x, y). A height field h(x, y) adds slope forces in a separate wrapper. Three.js only renders. Layers, all under `apps/web/src`:

| Layer | Files (new unless noted) | Role |
|---|---|---|
| Existing core | `utils/miniGolfPhysics.ts`, `utils/miniGolfData.ts` (unchanged numbers) | 2D `physicsTick`, hole-free-of-hills behavior |
| Round logic | `utils/miniGolfRound.ts` | Pure strokes, par, accuracy, score-name logic taken out of the 2D page |
| Fixed step | `utils/miniGolfFixedStep.ts` | 1/60 s accumulator, simulation clock (ms) for windmills, max catch-up steps. Used by 2D and 3D pages |
| Hills | `utils/miniGolfHills.ts` | Height field types (dome, valley, ramp), `heightAt`, `slopeAt`, `hillTick` wrapper |
| 3D data | `utils/miniGolf3dCourses.ts` | 10 holes in new course ids. Not read by `apps/mobile/tools/export_physics_data.mjs` |
| Scene | `games/minigolf3d/scene/*` | Terrain mesh from height field, walls, obstacles, ball, cup, procedural textures |
| Camera/input | `games/minigolf3d/camera/*`, `input/*` | Aim and chase cameras, orbit/pinch (CopyCraft math), ground-plane ray cast slingshot |
| Page | `pages/mini-golf/MiniGolf3DPage.tsx` (lazy) | Game loop, HUD, score contract, fallback |

## Hill physics (U3)
- `hillTick(ball, hole, time, env)` calls `physicsTick` unchanged, then applies the slope. Holes with no hills skip the wrapper entirely, so output stays byte-identical.
- Slope force: velocity += -k * grad h(x, y) per tick, k tuned in tests. Gradient by central difference on analytic smooth profiles (cosine falloff for dome and valley, smoothstep ramp up to a flat top).
- Speed cap: after the slope step, speed is clamped to `HILL_MAX_SPEED` below the wall tunneling bound (under the collision radius per tick).
- No rest on a slope: if speed is below `MIN_VELOCITY` and slope magnitude exceeds a static threshold, velocity is set to the downhill direction at a small speed so the ball keeps rolling; if slope is below the threshold, friction wins and the ball stops. Threshold is a named constant.
- Cup: sink only if the terrain slope at the cup is under the flat threshold. Holes place cups on flat ground (validation test).
- Deterministic: pure functions of (state, hole, simulation time). No `Math.random` or `Date.now` inside.

## Fixed step (U2)
`stepFixed(dtMs)` accumulates real time, runs whole 1/60 s ticks (cap to avoid spiral of death), and advances `simTimeMs` by 1000/60 per tick. Windmills read `simTimeMs` instead of `Date.now()`. `physicsTick` numbers are untouched.

## Content (U4)
Easy `meadow-hills` 3 holes (par 2, 2, 3). Medium `seaside-valleys` 4 holes (par 3, 3, 4, 3) with valleys, walls and a windmill. Hard `castle-heights` 3 holes (par 4, 4, 5) combining hills with sand or water. Validation tests check totals, max strokes, bounds, cup on flat ground, and a scripted shot (or search) that sinks the ball within par plus margin.

## Rollout (U7)
Setup page toggle `miniGolf.play3d` stored under a localStorage key. When on and WebGL2 probe passes, route lazy-loads the 3D page inside the CopyCraft-style error boundary. On failure it falls back to the 2D page. Quest Map and Daily Challenge links pass no 3D flag.

## Unit plan
| Unit | Scope |
|---|---|
| U0 | Baseline, requirements, design, questions, audit |
| U1 | Safety-net tests for existing physics and 2D scoring, pure round-logic module |
| U2 | Fixed-step wrapper, 120 Hz fix, deterministic sand, i18n in 2D |
| U3 | Hill physics module and tests |
| U4 | 10 3D holes and validation tests, proof mobile files unchanged |
| U5 | 3D scene builder |
| U6 | Cameras and input |
| U7 | 3D page, toggle, fallback, lazy loading, locale keys |
| U8 | Polish, docs (build-and-test, Flutter follow-up), PR |

## Risks
Slope tuning can make holes unsolvable (validated by tests). Tunneling on fast downhills (speed cap). Entry chunk growth (lazy import only). Mobile WebGL2 gaps (probe plus 2D fallback).
