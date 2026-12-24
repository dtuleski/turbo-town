# CopyCraft Owner Seed and Release Instructions

**Run these yourself.** The seed scripts were written, checked statically, and never executed by the build agent.
No AWS call, deploy or merge was made. The production account is `342278407349` (profile `dashden-new`).

The seed is the "go live" switch. It writes exactly two DynamoDB items (one themes row, one catalog row). Until it
runs, CopyCraft has no hub tile and sessions cannot start.

## Order (production)
1. Merge the PR into `main`. Merging triggers `deploy-lambdas.yml` (Game Service and Leaderboard Lambdas) and a Vercel
   deploy of the web app. If you prefer manual deploys, use `./scripts/deploy-leaderboard-lambda.sh` first, then
   `./scripts/deploy-game-lambda.sh`, then the Vercel `web-prod` project, as in the deployment rules.
2. Confirm the Leaderboard Lambda with `GameType.COPYCRAFT` is deployed. If you seed first, players finish levels but
   the Leaderboard rejects the event ("Invalid gameType") and they silently get no leaderboard entry.
3. Confirm `https://dashden.app/copycraft/setup` loads (the route must be live before the tile exists).
4. Seed:
   ```bash
   bash scripts/seed-copycraft.sh --prod
   ```
   The script asks you to type `SEED-PROD` before it writes anything. It uses profile `dashden-new`. It is safe to
   re-run (same item overwrites itself). An argument other than `--prod` exits 2. Running without `--prod` targets
   `-dev` tables, which do not exist in the production account, so it fails with `ResourceNotFoundException`
   and writes nothing.
5. Verify (read-only):
   ```bash
   bash scripts/verify-copycraft-seed.sh --prod
   ```
   Exit 0 means both rows pass. 1 means a check failed. 2 is a usage error. 3 is an AWS CLI error (credentials, access,
   network). A pass does not prove the Leaderboard is deployed; check step 2 yourself.
6. Play one level on dashden.app and confirm the entry shows on the CopyCraft leaderboard.

## Rollback
Delete both rows. Deleting only the themes row stops sessions but leaves the tile visible.
- Themes table: key `themeId = COPYCRAFT`.
- Catalog table: key `gameId = copycraft`.
Use `--profile dashden-new` for each AWS CLI command.

## Owner Checklist
- [ ] Seed order followed (above).
- [ ] Playtest target times: Easy 300 s, Medium 510 s, Hard 750 s. Edit `targetTimeSeconds` in
      `packages/shared/src/copycraft/blueprints.ts` if they feel too hard or easy (assumption U5).
- [ ] Touch check on iOS Safari and Android Chrome: orbit, pinch, place, break (assumption U4).
- [ ] After merge, confirm the relative `packages/shared` import works on Vercel (assumption U2; same pattern as Daily Challenge).
- [ ] Confirm no browser console CSP report-only violation on `/copycraft/*`.
- [ ] Flutter app work scheduled on the Mac (`copycraft-flutter-follow-up.md`).

## Notes
- CopyCraft is FREE: it is in no paid list (`PREMIUM_GAMES`, `PAID_GAME_THEME_IDS`).
- Windows needs Git Bash (or similar) and the AWS CLI configured with the `dashden-new` profile to run the scripts.
