# CopyCraft Build Instructions

**Branch**: `feat/copycraft` (worktree `.worktrees/copycraft`). **Run date**: 2026-12-24.

## Prerequisites
- Node.js with npm. Each package installs on its own; there is no root workspace install. PowerShell 5.1 was used.
- No environment variables are needed to build or run unit tests.
- No AWS, CDK, Vercel or seed command is part of build and test. Flutter and Dart are not installed and are not needed.

## Build Steps
Run each command in its directory, one at a time (PowerShell 5.1 has no `&&`).

### 1. Install (only if `node_modules` is missing)
```powershell
cd apps/web; npm install        # not npm ci; revert lockfile churn with: git checkout -- package-lock.json
```
`packages/shared`, `services/game` and `services/leaderboard` use their existing `node_modules`.

### 2. Type-check every touched package
```powershell
cd packages/shared;       npx tsc --noEmit
cd services/game;         npx tsc --noEmit
cd services/leaderboard;  npx tsc --noEmit
cd apps/web;              npx tsc --noEmit
```

### 3. Build the web app
```powershell
cd apps/web; npm run build
```

### 4. Check the chunk split (NFR-CC-1)
In the build report:
- `CopyCraftGamePage-*.js` exists as its own chunk (three.js lives here), with `CopyCraftGamePage-*.css`.
- `CopyCraftSetupPage-*.js` is a separate small chunk (no three.js).
- `press-start-2p-latin-400-normal-*.woff2` and `.woff` are emitted (latin 400 only).
- The entry chunk `index-*.js` must not contain three.js. Search the built file for `WebGLRenderer`:
```powershell
Select-String -Path apps/web/dist/assets/index-*.js -Pattern 'WebGLRenderer' -List
```
No match is the expected result.

### 5. Seed scripts (static checks only)
```powershell
bash -n scripts/seed-copycraft.sh
bash -n scripts/verify-copycraft-seed.sh
[IO.File]::ReadAllText("scripts/seed-copycraft.sh").Contains("`r")      # expect False
[IO.File]::ReadAllText("scripts/verify-copycraft-seed.sh").Contains("`r") # expect False
```
`bash` is not on the PATH of this machine, so `bash -n` needs Git Bash or another shell. The scripts are never run here.

### 6. Supply chain
```powershell
cd apps/web; npm audit
```
Record the totals. The check is that `three` and `@fontsource/press-start-2p` add no new high or critical finding.

## Expected Build Output
| Artifact | Observed |
|---|---|
| `CopyCraftGamePage-*.js` | 569.58 kB, 146.29 kB gzip |
| `CopyCraftSetupPage-*.js` | 2.18 kB, 0.95 kB gzip |
| `CopyCraftGamePage-*.css` | 2.93 kB, 1.11 kB gzip |
| Font | `press-start-2p-latin-400-normal` woff2 12.51 kB, woff 6.33 kB |
| Entry `index-*.js` | 1,886.02 kB, 553.77 kB gzip (existing app; pre-existing size warning) |

## Troubleshooting
- **`npm run build` fails on a type error in `packages/shared`**: the web app imports shared by relative path; run `npx tsc --noEmit` in `packages/shared` first to see the real error.
- **Lockfile changed after `npm install`**: revert it with `git checkout -- package-lock.json` unless the change adds a dependency on purpose.
