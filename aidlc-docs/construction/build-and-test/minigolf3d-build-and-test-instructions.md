# Mini Golf 3D: build and test instructions
Run everything in `apps/web` of the worktree. Node and npm only.

| Step | Command | Expected |
|---|---|---|
| Install | `npm ci` | no change to `package-lock.json` (revert it if it changes) |
| Types | `npx tsc --noEmit` | exit 0 |
| Unit tests | `npx vitest run` | all files pass (single run, no watch) |
| Build | `npm run build` | exit 0; `MiniGolf3DPage-*.js` is its own lazy chunk; Three.js stays out of the entry chunk |

## What the tests cover
- Physics: `miniGolfHills` (dome, valley, ramp), fixed-step wrapper, round logic, hole data and par search.
- Scene math: terrain grid, wall placement, windmill clock, camera and aim math.
- Polish: quality profile (shadows off and pixel ratio 1 on low-end hints, particles off for reduced motion) and the particle pool.

## Not covered by automation
- WebGL rendering, audio output and touch input need a browser. Manual check: play one hole on each difficulty, toggle the chase camera, toggle sound (cues: putt click, water thud, sink jingle), sink and water bursts, and a low-end browser (4 cores or fewer) for the no-shadow, pixel ratio 1 path.
- Server-side shot verification is out of scope.
- Flutter/Dart tests did not run: Flutter and Dart are not installed on this machine and must not be installed. `apps/mobile` is unchanged. See `minigolf3d-flutter-follow-up.md`.
