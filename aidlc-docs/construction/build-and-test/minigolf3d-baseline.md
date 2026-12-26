# Mini Golf 3D: baseline (before any change)
Branch feat/minigolf-3d at f3b0fe9 (= origin/main). Run in apps/web, 2026-12-26T18:19:54Z.

| Check | Command | Result |
|---|---|---|
| Types | `npx tsc --noEmit` | exit 0, no errors |
| Unit tests | `npx vitest run` | 73 files, 1126 tests passed, 0 failed |
| Build | `npm run build` | exit 0, built in about 15 s |

Entry chunk: `dist/assets/index-DCo_LbXq.js` 1,886.02 kB (gzip 553.77 kB). Entry CSS 110.41 kB (gzip 16.64 kB).
Lazy CopyCraft chunk (Three.js inside): `CopyCraftGamePage-YGRtEvcj.js` 569.67 kB (gzip 146.32 kB).

Goal for later units: the entry chunk must not grow beyond noise. Three.js code stays in the lazy 3D chunk.
Not run: Flutter/Dart tests (not installed, must not be installed). App tests did not run.
