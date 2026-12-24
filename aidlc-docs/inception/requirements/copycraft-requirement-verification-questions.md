# CopyCraft: Requirement Verification Questions

Feature: a new free 3D block-building game on dashden.app, built from the owner's "VoxelCraft Architect" spec
(`.agents/tasks/copycraft/owner-spec.md`, logged verbatim in `aidlc-docs/audit.md`). The player copies a reference
build block by block on a 3D grid.

The owner asked for full autonomy: "Be as autonomous as possible. Make decisions and let me know once it's ready for
review." There is no approval pause in this run. Every question below is already answered and carries one status:

- **Owner answer**: the owner decided it in their own words (quoted).
- **Decided under owner delegation**: the owner asked for a suggestion or did not address it; the answer was decided
  here and the owner can still change it at PR review.

Questions 1 to 6 follow the numbering of the owner's reply ("1. suggest ideas please 2. drop it 3. suggest something
4. Free 5. ... 6. all of it").

---

## Question 1
What levels does CopyCraft have, and what is built in each?

A) Three levels. Easy is the spec's Cozy Starter House exactly, with the ghost guide on by default. Medium is a taller
   stone watchtower that uses all six block types, ghost guide available but off by default. Hard is a modern villa
   that fills more of the build area, with no ghost guide and a reference card that shows front and back views
B) Three levels from the spec's suggestion list (Tower, Treehouse, Modern Villa), Cozy House left out
C) More than three levels
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Owner answer for the count and names ("must have three levels. Easy, medium and hard"). Decided under owner
delegation for the contents (owner: "1. suggest ideas please"). Difficulty values are 1, 2 and 3; there is no
difficulty 4. The functional design may refine the Medium and Hard block layouts but keeps the shapes above, the
bounds |x|<=5, |z|<=5, 0<=y<=8, the six block types, and a block count that grows from Easy to Medium to Hard.

## Question 2
Does the player-facing game keep the spec's Auto-Build button?

A) No. Auto-Build is dropped. Reset stays
B) Yes, as in the spec
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Owner answer ("2. drop it").

## Question 3
How is a build scored?

A) Server-authoritative, like Circuit Builder. The browser submits the final build (a list of x, y, z and block
   type). The Game Service recomputes accuracy against the blueprint, which lives in `packages/shared` so web and server
   use the same data and rules. It rejects out-of-bounds, duplicate or unknown-type entries and computes the score as
   base x difficulty multiplier x accuracy factor x a modest speed bonus against the level's target time, x 0.85 when
   the ghost guide was used on Medium, clamped to the free-game cap of 6000
B) Browser computes the score and the server stores it
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Decided under owner delegation (owner: "3. suggest something"). The proposed constants, which the functional
design may tune only within the properties in requirement FR-CC-22 of `copycraft-requirements.md`:
base 1200; difficulty multiplier 1.0, 1.5, 2.0 (as `getDifficultyMultiplier`); accuracy factor 1.5 x accuracy below
100% and 2.0 at exactly 100%; speed bonus clamp(1 + 0.25 x (target - time) / target, 0.80, 1.25). With these, a
perfect build at its target time scores 2400 (Easy), 3600 (Medium, 3060 with ghost) and 4800 (Hard), and the
highest possible score is 6000 (perfect Hard at 0 s), so the 6000 cap is a safety clamp. An empty build scores 0.

## Question 4
Which subscription tier can play CopyCraft?

A) Free: every signed-in user, on the normal daily play allowance. Not added to any paid-game list
B) Paid tiers only
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Owner answer ("4. Free"). Not added to `PAID_GAME_THEME_IDS` (`packages/shared/src/constants/paid-games.ts`),
the Game Service premium lists, `PREMIUM_GAMES` (`apps/web/src/components/hub/GameTile.tsx`) or the app's
`kPaidGameThemeIds`.

## Question 5
Which platforms get CopyCraft in this run?

A) Web now. The game is built so the Flutter app can later show the same web game in a WebView (the approach the Math
   Rally design chose). The app integration is a documented follow-up unit
B) Web and Flutter app now
C) Web only, no app plan
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Owner answer for the goal ("5. I want it for both web and app. If you can't build on flutter on this
computer, can you start building the web now?"). Decided under owner delegation for the WebView approach: Flutter is
not installed on this laptop and must not be installed, so no app code can be built or tested here.

## Question 6
Which of the spec's optional extras are in v1?

A) All of them: a timer, a 1 to 3 star rating per level, Web Audio sound effects for place, break and success with a
   sound toggle, and persisted progress and high scores
B) Some of them
C) None
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Owner answer ("6. all of it"). How each is realised is decided in Questions 9 to 13.

---

## Question 7
How does the ghost guide work per level?

A) Easy: available, on by default, no score effect. Medium: available, off by default; turning it on at any moment of
   the attempt multiplies the score by 0.85. Hard: not available
B) Ghost guide on every level with no score effect
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Decided under owner delegation (from the owner's level brief). The ghost-used flag is reported by the browser;
the server cannot verify it (stated limit, NFR-CC-9). A ghost-used flag on Hard is rejected.

## Question 8
The spec's accuracy formula is correct / total blueprint blocks. Extra blocks placed where the blueprint has none do
not lower it, so a cluttered build can reach 100% and "MASTER BUILDER!". What counts as accuracy?

A) accuracy = correct / (blueprint blocks + extra blocks). A block is correct when its position and type both match.
   A wrong-type block on a blueprint position is not correct and is not extra. The meter still shows "correct / total"
   and adds an "extra blocks" count when there are any
B) The spec's formula unchanged (extras ignored)
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Decided under owner delegation. Deviation from the spec, so that 100% means an exact copy.

## Question 9
How are stars awarded?

A) 1 star at accuracy >= 60%, 2 stars at 100%, 3 stars at 100% with a completion time at or under the level's target
   time; 0 stars below 60%. Stars come only from a submitted build and are computed by the server
B) Stars from score thresholds
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Decided under owner delegation. The ghost guide does not change stars (it changes the score on Medium only).

## Question 10
What are the target times?

A) Easy 300 s, Medium 480 s, Hard 720 s, stored with each level in `packages/shared`
B) One target time for all levels
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Decided under owner delegation. Easy has 83 blocks, about 3.6 s per block. The functional design sets the
Medium and Hard values from their final block counts at about the same rate, rounded to 30 s, and keeps them
increasing. They are not measured with players; owner playtest is listed as a pre-launch check.

## Question 11
Where do "persisted progress and high scores" live?

A) Scores go through the existing flow: `completeGame` stores the game record and publishes the leaderboard event, so
   CopyCraft appears in history, statistics and the leaderboard. The setup page shows each level's best stars and best
   score, read from the player's own CopyCraft entries in the leaderboard score history (`getUserScoreHistory`, not
   tier-gated) with stars recomputed by the shared star rule, and cached in `localStorage` so the last known values show
   at once and when the request fails. Unfinished builds are not saved
B) `localStorage` only
C) A new DynamoDB table for CopyCraft progress
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Decided under owner delegation. The Game Service's `getGameHistory` is paid-only (`game.service.ts`), so it
cannot serve free users; the leaderboard history can. A new table was rejected as unneeded infrastructure. Each level
maps one-to-one to a difficulty, so the stored difficulty identifies the level.

## Question 12
How are the spec's fonts and icons handled?

A) Press Start 2P (SIL Open Font License) bundled from an npm font package into the CopyCraft chunk only, used for the
   title and pixel accents. UI labels use Poppins, which the app already loads, instead of Inter. Icons are emoji and
   inline SVG, as elsewhere in the app; no Font Awesome
B) Add Press Start 2P and Inter to `index.html` from Google Fonts and add Font Awesome
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Decided under owner delegation. `apps/web/index.html` loads only Poppins; the app has no icon library.
A bundled font is served from `'self'`, needs no CSP change and is downloaded only by CopyCraft players.

## Question 13
How does sound work?

A) Short sounds synthesised with Web Audio (no audio files) for place, break and success. They follow the app's
   existing sound setting (`STORAGE_KEYS.SOUND_ENABLED` through `usePresentationPreferences`, already used by Circuit
   Builder); the HUD sound toggle changes that same setting. The audio context is created on the first user gesture
B) Separate CopyCraft-only sound setting
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Decided under owner delegation.

## Question 14
How do Check Build and Submit relate?

A) Check Build is a free preview: it opens the result modal with the spec's tier (MASTER BUILDER! at 100%, ALMOST THERE!
   at >= 60%, KEEP BUILDING! below 60%), the accuracy and the stars the build would earn, and offers "Keep building" and
   "Submit build". Only Submit ends the game and records a score. Submit needs at least one placed block
B) Check Build submits the build
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Decided under owner delegation (owner brief: "Only a submitted build counts").

## Question 15
What happens to the timer on Reset, and when the player leaves?

A) The timer starts when the build scene is ready after `startGame` succeeds and runs on wall-clock time until Submit.
   Reset clears the blocks and restores the ghost guide but does not restart the timer. Leaving the page forfeits the
   attempt (the play is already counted, as in every other game); the in-game Back button asks for confirmation when
   blocks are placed. There is no pause
B) Reset restarts the timer
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Decided under owner delegation.

## Question 16
Is CopyCraft part of the Daily Challenge rotation or the Quest Map?

A) Neither in v1
B) Add it to one or both
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Decided under owner delegation. Both have their own configuration and validation; adding a game there is a
separate change.

## Question 17
What does the reference card show, so each build can be fully worked out from it?

A) An isometric picture drawn from the blueprint data (front view; Hard also has a back view) and a Layers view that
   shows each y level as a top-down grid of block colours. Easy and Medium need the Layers view too: for example the
   Cozy House's nine y = 3 roof blocks under the y = 4 layer are hidden from every outside view
B) Hand-drawn pictures only
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Decided under owner delegation. Drawing from the data keeps the card and the scored blueprint from drifting.

## Question 18
How is the Minecraft resemblance kept safe?

A) "Minecraft-style" is visual inspiration only. No Minecraft name, logo, characters, textures, sounds or branded fonts
   in code, text, metadata or the catalog row. Block textures are generated in code as the spec describes
B) No restriction
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Decided under owner delegation (requirement FR-CC-30).

## Question 19
Where does CopyCraft appear in the web hub's subject filter?

A) Under "All" only for now (left out of `GAME_FILTER_MAP`, like mini-golf). The app's test
   `apps/mobile/test/game/game_registry_test.dart` reads that map and fails when it lists a game the app registry does
   not know; Flutter cannot be run here, so the web avoids breaking it. The app follow-up unit adds the app registry
   entry and the `GAME_FILTER_MAP` entry ("Puzzles & Logic") together
B) Add it to "Puzzles & Logic" now and leave the app test failing
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Decided under owner delegation.

## Question 20
What happens in the Flutter app when the CopyCraft catalog row goes live?

A) Nothing breaks and no app change ships in this run. The app builds hub tiles from its own registry and skips
   catalog games it does not know; history and statistics show an unknown game type with a fallback icon and the name
   "Copycraft"; the leaderboard picker does not list it. All of this is documented in the app follow-up unit
B) Change the app now
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Decided under owner delegation (owner brief: fix only if the fix is web or backend side). Details in
Section 9 of `copycraft-requirements.md`.

## Question 21
Does the Security Baseline extension apply?

A) Yes, enforced on all new CopyCraft code
B) No
X) Other (please describe after [Answer]: tag below)

[Answer]: A
**Status**: Owner answer (project setting in `aidlc-state.md`, Extension Configuration: Security Baseline enabled; the
task brief repeats it).
