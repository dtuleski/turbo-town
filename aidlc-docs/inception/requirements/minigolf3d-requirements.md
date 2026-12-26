# Mini Golf 3D: requirements (minimal-to-standard depth)
Source: owner messages "can you analyze the code of the mini golf game? i want to convert that to a 3D version", "I want to add hills as obstacles. Can that be done with option B?", "I accept your recommendations". Background: `.agents/tasks/mini-golf-3d/report.md`.

## Intent
A 3D version of DashDen Mini Golf with hills, web only, delivered as a PR into main. Not merged, not deployed, no production writes.

## Functional requirements
- FR1 Approach B: keep the 2D physics core, render in 3D with vanilla Three.js (version as on origin/main). Reuse the CopyCraft lazy route, error boundary, WebGL2 probe, orbit/pinch/gesture math and procedural textures (`apps/web/src/games/copycraft/`). No physics engine, no react-three-fiber.
- FR2 Rollout: a "Play in 3D" toggle on the Mini Golf setup page, persisted in localStorage. 2D is the default and the fallback (also automatic when WebGL2 is missing or the 3D chunk fails to load). Routes, catalog row, themeId MINI_GOLF, gameType and premium gate are unchanged. Quest Map and Daily Challenge launches stay on 2D.
- FR3 Hills: smooth height field with dome, valley and ramp (steady slope up to a flat top). Each tick the ball gets a downhill acceleration proportional to local slope. 3D ball height follows the terrain.
- FR4 Content: 10 new 3D-only holes in new course ids, with hills. Same hole counts and totals as today: easy 3 holes par 7, medium 4 holes par 13, hard 3 holes par 13. Max strokes per hole 8/7/6. maxTime 40/50/60 s. Difficulty curve: easy one gentle dome or ramp; medium valleys plus walls and a windmill; hard combined hills with sand or water. Every hole must be solvable (validation tests).
- FR5 Cameras: overhead aim camera by default (tilt about 55-65 degrees, frames the whole hole), chase camera while rolling with an on-screen toggle. Reduced motion disables easing. Two-finger orbit and pinch reuse CopyCraft math.
- FR6 Input: one-finger drag starting near the ball always aims (slingshot, 12-unit minimum drag, 80-unit grab radius, same power formula) via a ray cast onto a flat reference ground plane.
- FR7 Fixes in both 2D and 3D pages: fixed-step wrapper (1/60 s accumulator, simulation clock for windmills) to cure the 120 Hz double-speed bug; deterministic sand pattern (no flicker); hard-coded English strings moved to locale keys en/es/pt under the `miniGolf` namespace; 3D ball and cup meshes sized to physics radii.
- FR8 Score contract unchanged: `startGame({themeId:'MINI_GOLF', difficulty})`, `completeGame` with whole-second completionTime, attempts, correctAnswers (0-100, same accuracy formula), totalQuestions 100. Timer counts only while aiming or rolling. ScoreBreakdownModal keeps gameType MINI_GOLF.
- FR9 Mobile untouched. A follow-up doc describes a WebView embed to be done on the owner's Mac.

## Non-functional requirements
- NFR1 Hill-free holes: physics output byte-identical. `physicsTick` numbers are not changed. Dart golden fixtures and `apps/mobile` generated files do not change (proved by `git diff` on those paths and by not exporting the new data file).
- NFR2 Determinism under the fixed step. Hill physics: speed cap on downhills so thin walls are not tunneled, ball never rests on a slope (defined rule), cup captures only on flat ground.
- NFR3 Entry chunk size does not grow beyond noise (baseline 1,886.02 kB); Three.js stays in a lazy chunk.
- NFR4 Quality gates per unit: `npx tsc --noEmit`, `npx vitest run`, `npm run build` in apps/web. No package-lock churn.

## Out of scope
Server-side shot verification (decision 8), mobile changes, physics engine, deployment, production or AWS writes. Flutter/Dart is not installed; app tests do not run.
