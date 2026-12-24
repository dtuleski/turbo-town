# CopyCraft - Component Methods

**Created**: 2026-12-24
**Stage**: INCEPTION - Application Design
Signatures and types per component of `copycraft-components.md`. Business rules (numbers, algorithms, edge cases) are
in the functional design of each unit, written in the Construction phase under `aidlc-docs/construction/copycraft-*/functional-design/` (not yet authored).

---

## 1. Shared rules (S1 to S6) - `packages/shared/src/copycraft/`

```ts
// S1 types.ts
export type CopyCraftBlockType = 'planks' | 'log' | 'cobble' | 'roof' | 'glass' | 'door'
export type CopyCraftDifficulty = 1 | 2 | 3
export type CopyCraftGhostPolicy = 'ON_BY_DEFAULT' | 'OFF_BY_DEFAULT' | 'UNAVAILABLE'
export type CopyCraftReferenceView = 'front' | 'back'
export type CopyCraftTier = 'MASTER_BUILDER' | 'ALMOST_THERE' | 'KEEP_BUILDING'
export type CopyCraftStars = 0 | 1 | 2 | 3
export interface CopyCraftCell { readonly x: number; readonly y: number; readonly z: number }
export interface CopyCraftBlock extends CopyCraftCell { readonly type: CopyCraftBlockType }
export interface CopyCraftLevel {
  readonly id: 'easy' | 'medium' | 'hard'
  readonly difficulty: CopyCraftDifficulty
  readonly nameKey: string                 // locale key, e.g. 'copycraft.levels.easy.name'
  readonly blocks: readonly CopyCraftBlock[]
  readonly targetTimeSeconds: number
  readonly ghost: CopyCraftGhostPolicy
  readonly ghostScoreFactor: number        // 1 on Easy and Hard, 0.85 on Medium
  readonly referenceViews: readonly CopyCraftReferenceView[]
  readonly cameraTargetY: number           // orbit target height for this build
}
export type CopyCraftHit =
  | { readonly kind: 'ground'; readonly x: number; readonly z: number }
  | { readonly kind: 'block'; readonly cell: CopyCraftCell; readonly normal: CopyCraftCell }
export interface CopyCraftEvaluation {
  readonly correct: number   // positions with matching type
  readonly total: number     // blueprint blocks
  readonly extra: number     // placed blocks at positions outside the blueprint
  readonly wrongType: number // blueprint positions holding another type
  readonly missing: number   // blueprint positions with no block
  readonly accuracy: number  // correct / (total + extra), 0 when the denominator is 0
}

// S2 constants.ts
export const COPYCRAFT_THEME_ID = 'COPYCRAFT'
export const COPYCRAFT_CATALOG_ID = 'copycraft'
export const COPYCRAFT_BLOCK_TYPES: readonly CopyCraftBlockType[]   // hotbar order 1..6
export const COPYCRAFT_BOUNDS: { minX: -5; maxX: 5; minZ: -5; maxZ: 5; minY: 0; maxY: 8 }
export const COPYCRAFT_MAX_BUILD_BLOCKS = 1089
export const COPYCRAFT_MAX_COMPLETION_SECONDS = 3600
export const COPYCRAFT_MIN_SECONDS_PER_BLOCK = 0.4
export const COPYCRAFT_ELAPSED_TOLERANCE_SECONDS = 5
export const COPYCRAFT_ONE_STAR_ACCURACY = 0.6
export const COPYCRAFT_SUBMISSION_REJECTED_MESSAGE: string
export const COPYCRAFT_LEVEL_UNAVAILABLE_MESSAGE: string

// S3 blueprints.ts
export const COPYCRAFT_LEVELS: readonly CopyCraftLevel[]            // frozen, ordered by difficulty
export function getCopyCraftLevel(difficulty: number): CopyCraftLevel | null
export function isCopyCraftDifficulty(value: unknown): value is CopyCraftDifficulty

// S4 cells.ts and placement.ts
export function copycraftCellKey(cell: CopyCraftCell): string        // "x,y,z"
export function copycraftParseCellKey(key: string): CopyCraftCell | null
export function copycraftInBounds(cell: CopyCraftCell): boolean
export function copycraftPlaceTarget(hit: CopyCraftHit, occupied: ReadonlySet<string>): CopyCraftCell | null
export function copycraftBreakTarget(hit: CopyCraftHit, occupied: ReadonlySet<string>): CopyCraftCell | null

// S5 evaluate.ts
export function evaluateCopyCraftBuild(
  level: CopyCraftLevel,
  build: ReadonlyMap<string, CopyCraftBlockType> | readonly CopyCraftBlock[]
): CopyCraftEvaluation
export function copycraftStars(e: Pick<CopyCraftEvaluation, 'correct' | 'total' | 'extra'>,
  completionSeconds: number, targetTimeSeconds: number): CopyCraftStars
export function copycraftStarsFromAccuracy(accuracy: number, completionSeconds: number,
  targetTimeSeconds: number): CopyCraftStars
export function copycraftTier(e: Pick<CopyCraftEvaluation, 'correct' | 'total' | 'extra'>): CopyCraftTier

// S6 parse.ts
export type CopyCraftBuildParse =
  | { ok: true; build: CopyCraftBlock[] }
  | { ok: false; reason: 'NOT_ARRAY' | 'EMPTY' | 'TOO_MANY' | 'BAD_ENTRY' | 'OUT_OF_BOUNDS' | 'BAD_TYPE' | 'DUPLICATE' }
export function parseCopyCraftBuild(value: unknown): CopyCraftBuildParse
export interface CopyCraftBlueprintIssue { levelId: string; rule: string }
export function findCopyCraftBlueprintIssues(levels: readonly CopyCraftLevel[]): CopyCraftBlueprintIssue[]
```

---

## 2. Game core (G1 to G14) - `apps/web/src/games/copycraft/`

```ts
// G2 core/buildStore.ts
export interface BuildStore {
  get(key: string): CopyCraftBlockType | undefined
  occupied(): ReadonlySet<string>
  place(cell: CopyCraftCell, type: CopyCraftBlockType): boolean   // false: out of bounds or filled
  remove(cell: CopyCraftCell): boolean                             // false: empty cell
  reset(): void
  size(): number
  entries(): CopyCraftBlock[]                                      // sorted by y, then z, then x
  evaluation(): CopyCraftEvaluation                                // cached until the next change
  subscribe(listener: (change: BuildChange) => void): () => void
}
export type BuildChange =
  | { kind: 'placed'; key: string; type: CopyCraftBlockType }
  | { kind: 'removed'; key: string }
  | { kind: 'reset' }
export function createBuildStore(level: CopyCraftLevel): BuildStore

// G3 core/orbit.ts
export interface OrbitState { readonly theta: number; readonly phi: number; readonly radius: number }
export const ORBIT_DEFAULT: OrbitState                              // { theta: 0.6, phi: 1.0, radius: 15 }
export function orbitDrag(s: OrbitState, dxPx: number, dyPx: number): OrbitState
export function orbitZoom(s: OrbitState, steps: number): OrbitState  // + zooms in
export function orbitPinch(s: OrbitState, startRadius: number, distanceRatio: number): OrbitState
export function orbitKey(s: OrbitState, key: 'left' | 'right' | 'up' | 'down'): OrbitState
export function orbitCameraPosition(s: OrbitState, targetY: number): { x: number; y: number; z: number }

// G4 core/gesture.ts
export type PointerIntent = 'place' | 'break' | 'orbit' | 'none'
export interface PointerDownInfo { button: number; shiftKey: boolean; pointerType: string; x: number; y: number }
export function intentOnDown(mode: 'build' | 'break' | 'rotate', info: PointerDownInfo): PointerIntent
export function isDrag(down: { x: number; y: number }, now: { x: number; y: number }): boolean  // > 6 px
export function intentOnUp(downIntent: PointerIntent, dragged: boolean): PointerIntent        // drag => 'none' for place/break
export function pinchDistance(a: { x: number; y: number }, b: { x: number; y: number }): number

// G5 core/keys.ts
export type KeyAction =
  | { kind: 'select'; type: CopyCraftBlockType }
  | { kind: 'mode'; mode: 'build' | 'break' | 'rotate' }
  | { kind: 'toggleGhost' } | { kind: 'orbit'; key: 'left' | 'right' | 'up' | 'down' }
  | { kind: 'zoom'; steps: 1 | -1 } | { kind: 'escape' }
export interface KeyContext { dialogOpen: boolean; targetIsEditable: boolean }
export function keyAction(e: { key: string; ctrlKey: boolean; metaKey: boolean; altKey: boolean },
  ctx: KeyContext): KeyAction | null

// G6 core/texturePatterns.ts
export const TEXTURE_SIZE = 64
export function blockPixels(type: CopyCraftBlockType): Uint8ClampedArray   // 64*64*4 RGBA, deterministic

// G7 core/isometric.ts and core/layers.ts
export interface IsoPolygon { points: string; fill: string; stroke: string; type: CopyCraftBlockType; face: 'top' | 'left' | 'right' }
export function isometricPolygons(blocks: readonly CopyCraftBlock[], view: CopyCraftReferenceView,
  scale: number): { polygons: IsoPolygon[]; width: number; height: number }
export interface LayerGrid { y: number; minX: number; maxX: number; minZ: number; maxZ: number;
  cells: (CopyCraftBlockType | null)[][]; blockCount: number }                // rows: z from minZ (back) to maxZ (front)
export function layerGrids(level: CopyCraftLevel): LayerGrid[]

// G8 core/clock.ts and core/submission.ts
export function formatClock(seconds: number): string                          // "mm:ss", minutes not capped at 59
export function elapsedSeconds(readyAtMs: number, nowMs: number): number      // whole seconds, floor, >= 0
export interface CopyCraftSubmission { build: CopyCraftBlock[]; ghostUsed: boolean; completionSeconds: number }
export function buildSubmission(store: BuildStore, ghostUsed: boolean, readyAtMs: number,
  nowMs: number): CopyCraftSubmission                                         // completionSeconds >= 1

// G9 core/webgl.ts
export function canCreateWebGL2(createCanvas: () => HTMLCanvasElement | null): boolean  // never throws

// G10 core/progress.ts
export interface LevelBest { stars: CopyCraftStars; score: number | null }
export type ProgressMap = Record<CopyCraftDifficulty, LevelBest>
export function bestFromHistory(entries: readonly { difficulty: string; score: number; accuracy: number;
  completionTime: number; gameType: string }[]): ProgressMap
export function mergeProgress(a: ProgressMap, b: ProgressMap): ProgressMap    // per level maximum
export function readProgressCache(storage: Storage | null, userId: string): ProgressMap
export function writeProgressCache(storage: Storage | null, userId: string, progress: ProgressMap): void

// G11 three/scene.ts
export interface SceneOptions {
  level: CopyCraftLevel
  reducedMotion: boolean
  onRenderError: (error: unknown) => void
}
export interface CopyCraftSceneHandle {
  setBlock(key: string, type: CopyCraftBlockType | null): void     // null removes
  clearBlocks(): void
  setGhostVisible(visible: boolean): void
  refreshGhost(isSatisfied: (key: string) => boolean): void       // hide ghosts at correctly typed cells
  setHover(cell: CopyCraftCell | null, style: 'build' | 'break'): void
  pick(clientX: number, clientY: number): CopyCraftHit | null
  setOrbit(state: OrbitState): void
  dispose(): void
}
export function createCopyCraftScene(container: HTMLElement, options: SceneOptions): CopyCraftSceneHandle
  // throws SceneStartError when WebGL 2 is missing or the renderer cannot be created

// G13 ui/CopyCraftGame.tsx
export type TranslateFn = (key: string, vars?: Record<string, string | number>) => string
export type CopyCraftCue = 'place' | 'break' | 'success'
export type HostSubmitState = 'idle' | 'submitting' | 'rejected' | 'unavailable'
export interface CopyCraftGameProps {
  level: CopyCraftLevel
  t: TranslateFn
  soundEnabled: boolean
  onSoundChange: (enabled: boolean) => void
  reducedMotion: boolean
  playCue: (cue: CopyCraftCue) => void      // host maps to its audio
  unlockAudio: () => void                    // called from a gesture only while soundEnabled
  submitState: HostSubmitState
  locked: boolean                            // true after a successful submit: no more edits
  onReady: (readyAtMs: number) => void       // first frame drawn
  onSubmit: (submission: CopyCraftSubmission) => void
  onExit: () => void                         // after confirmation when blocks are placed
  onFatalError: (code: 'WEBGL_UNAVAILABLE' | 'RENDER_FAILED') => void
  now?: () => number                         // injected clock; defaults to performance-based Date.now
}
export default function CopyCraftGame(props: CopyCraftGameProps): JSX.Element
```

---

## 3. Web host (P1 to P5) and shared web files (W1 to W5)

```ts
// P3 pages/copycraft/copycraftSession.ts (React-free) and useCopyCraftSession.ts (hook)
export interface CopyCraftSessionApi {
  startGame(input: { themeId: 'COPYCRAFT'; difficulty: CopyCraftDifficulty }): Promise<StartGameResult>
  completeCopyCraftGame(input: CompleteCopyCraftGameInput): Promise<CompleteCopyCraftGameResult>
}
export type SessionPhase = 'checking' | 'noWebGL' | 'starting' | 'startFailed' | 'playing'
  | 'submitting' | 'submitted' | 'fatal'
export type SubmitFailure = 'rejected' | 'unavailable' | 'alreadyCompleted' | null
export interface CopyCraftSessionState {
  phase: SessionPhase
  gameId: string | null
  startRoute: { path: string; state?: Record<string, boolean> } | null
  failure: SubmitFailure
  result: CompleteCopyCraftGameResult | null
}
export interface CopyCraftSession {
  getState(): CopyCraftSessionState
  subscribe(listener: () => void): () => void
  start(): Promise<void>                      // once per session object
  submit(submission: CopyCraftSubmission): Promise<void>
  retry(): Promise<void>                      // resubmits the kept snapshot
  fatal(): void
  detach(): void
}
export function createCopyCraftSession(deps: { api: CopyCraftSessionApi; level: CopyCraftLevel;
  webgl: () => boolean; onScored: (result: CompleteCopyCraftGameResult) => void }): CopyCraftSession
export function classifySubmitError(err: unknown): Exclude<SubmitFailure, null>
export function parseLevelParam(search: string): CopyCraftLevel | null       // level=1|2|3 only

// W1 api/game.ts
export interface CopyCraftSubmissionInput {
  build: readonly { x: number; y: number; z: number; type: string }[]
  ghostUsed: boolean
}
export interface CompleteCopyCraftGameInput {
  gameId: string; completionTime: number; attempts: 1; copycraftSubmission: CopyCraftSubmissionInput
}
export interface CopyCraftResult {
  stars: number; tier: string; accuracy: number; correct: number; total: number; extra: number
  ghostUsed: boolean; ghostFactor: number
}
export interface CompleteCopyCraftGameResult extends Omit<CompleteGameResult, 'quest' | 'challenge'> {
  copycraft: CopyCraftResult | null
}
export const completeCopyCraftGame: (input: CompleteCopyCraftGameInput) => Promise<CompleteCopyCraftGameResult>

// W4 components/game/ScoreBreakdownModal.tsx (added prop)
extraSection?: React.ReactNode
```

---

## 4. Backend (B1 to B6, L1, L2)

```ts
// B3 services/game/src/utils/copycraft-validation.ts
export interface ValidatedCopyCraftSubmission {
  build: CopyCraftBlock[]; ghostUsed: boolean; completionTime: number
}
export type CopyCraftRejectStage = 'shape' | 'build' | 'ghost' | 'time'
export type CopyCraftValidationResult =
  | { ok: true; value: ValidatedCopyCraftSubmission }
  | { ok: false; stage: CopyCraftRejectStage }
export function validateCopyCraftSubmission(raw: unknown, completionTime: unknown,
  level: CopyCraftLevel, serverElapsedSeconds: number): CopyCraftValidationResult

// B4 services/game/src/services/score-calculator.service.ts
calculateCopyCraftBreakdown(evaluation: CopyCraftEvaluation, level: CopyCraftLevel,
  completionTime: number, ghostUsed: boolean): { breakdown: ScoreBreakdown; ghostFactor: number }

// B2 services/game/src/services/game.service.ts
private completeCopyCraftGame(userId: string, input: CompleteGameInput, username: string,
  game: Game): Promise<CompleteGameResponse>

// B5 services/game/src/types/index.ts
export interface CopyCraftResultPayload {
  stars: 0 | 1 | 2 | 3; tier: 'MASTER_BUILDER' | 'ALMOST_THERE' | 'KEEP_BUILDING'
  accuracy: number; correct: number; total: number; extra: number; ghostUsed: boolean; ghostFactor: number
}
CompleteGameInput.copycraftSubmission?: unknown
CompleteGameResponse.copycraft?: CopyCraftResultPayload

// L2 services/leaderboard/src/repositories/leaderboard.repository.ts (signature unchanged)
queryUserHistory(userId: string, gameType?: GameType, limit?: number): Promise<LeaderboardEntry[]>
```

GraphQL documentation (`services/game/schema.graphql`):

```graphql
type CopyCraftResult {
  stars: Int!
  tier: String!
  accuracy: Float!
  correct: Int!
  total: Int!
  extra: Int!
  ghostUsed: Boolean!
  ghostFactor: Float!
}
# CompleteGameResponse gains: copycraft: CopyCraftResult
# CompleteGameInput: CopyCraft sends an optional `copycraftSubmission` object (documented in a comment, as circuitSubmission)
```
