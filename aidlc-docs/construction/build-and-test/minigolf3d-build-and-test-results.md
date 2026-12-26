# Mini Golf 3D: build and test results (U8)
Run in `apps/web`, branch feat/minigolf-3d. Baseline is `minigolf3d-baseline.md` (f3b0fe9, before U0).

| Check | Baseline | After U8 |
|---|---|---|
| `npx tsc --noEmit` | exit 0 | exit 0 |
| `npx vitest run` | 73 files, 1126 tests | 83 files, 1231 tests (+10 files, +105 tests), 0 failed |
| `npm run build` | exit 0, entry chunk 1,886.02 kB | exit 0, entry chunk 1,896.12 kB (+10.1 kB) |
| Lazy 3D page chunk | none | `MiniGolf3DPage` 23.74 kB (gzip 9.79 kB), Three.js sits in a shared lazy chunk and is absent from the entry |

Per-unit test counts are in each U-commit message.

## Not run
- Flutter/Dart tests did not run. Flutter and Dart are not installed on this machine and must not be installed. `apps/mobile` is unchanged.
- No WebGL, audio or touch run (no browser in this environment). Rendering is unverified until a manual check.
- Server-side shot verification: out of scope.
