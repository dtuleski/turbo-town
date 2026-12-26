// Mini-Golf 3D-only courses: the only holes that carry hills. New course ids, same hole counts,
// total par and max strokes as the 2D difficulties (checked by tests). Deliberately NOT imported
// by apps/mobile/tools/export_physics_data.mjs, so the Flutter data stays unchanged.
import { type Difficulty, type Wall, DIFFICULTY_CONFIGS } from './miniGolfData'
import type { HillHole } from './miniGolfHills'

export interface Course3d {
  id: string
  name: string
  emoji: string
  difficulty: Difficulty
  holes: HillHole[]
  description: string
}

function box(x1: number, y1: number, x2: number, y2: number): Wall[] {
  return [
    { start: { x: x1, y: y1 }, end: { x: x2, y: y1 } },
    { start: { x: x1, y: y2 }, end: { x: x2, y: y2 } },
    { start: { x: x1, y: y1 }, end: { x: x1, y: y2 } },
    { start: { x: x2, y: y1 }, end: { x: x2, y: y2 } },
  ]
}
function wall(x1: number, y1: number, x2: number, y2: number): Wall {
  return { start: { x: x1, y: y1 }, end: { x: x2, y: y2 } }
}

// Easy: one gentle dome or ramp per hole. Pars 2, 2, 3 (total 7).
const EASY_3D: HillHole[] = [
  {
    id: 'hills-little-dome', name: 'Little Dome', par: 2,
    ball: { x: 80, y: 200 }, cup: { x: 320, y: 200 },
    walls: box(40, 140, 360, 260), obstacles: [], width: 400, height: 400, theme: '#1a472a',
    hills: [{ kind: 'dome', x: 190, y: 210, radius: 70, height: 14 }],
  },
  {
    id: 'hills-first-ramp', name: 'First Ramp', par: 2,
    ball: { x: 80, y: 320 }, cup: { x: 320, y: 80 },
    walls: box(40, 40, 360, 360), obstacles: [], width: 400, height: 400, theme: '#1a472a',
    hills: [{ kind: 'ramp', x: 150, y: 270, angle: 315, length: 70, top: 40, width: 90, height: 12 }],
  },
  {
    id: 'hills-hill-bank', name: 'Hill Bank', par: 3,
    ball: { x: 80, y: 300 }, cup: { x: 320, y: 300 },
    walls: [...box(40, 40, 360, 360), wall(200, 180, 200, 360)], obstacles: [],
    width: 400, height: 400, theme: '#1a472a',
    hills: [{ kind: 'dome', x: 260, y: 250, radius: 50, height: 12 }],
  },
]

// Medium: valleys plus walls and a windmill. Pars 3, 3, 4, 3 (total 13).
const MEDIUM_3D: HillHole[] = [
  {
    id: 'valleys-twin', name: 'Twin Valleys', par: 3,
    ball: { x: 80, y: 200 }, cup: { x: 320, y: 200 },
    walls: box(40, 100, 360, 300), obstacles: [], width: 400, height: 400, theme: '#1a3a4a',
    hills: [
      { kind: 'valley', x: 170, y: 200, radius: 60, height: 14 },
      { kind: 'valley', x: 255, y: 215, radius: 50, height: 12 },
    ],
  },
  {
    id: 'valleys-windmill-dip', name: 'Windmill Dip', par: 3,
    ball: { x: 80, y: 320 }, cup: { x: 320, y: 80 },
    walls: box(40, 40, 360, 360),
    obstacles: [{ type: 'windmill', x: 200, y: 200, radius: 40, speed: 2 }],
    width: 400, height: 400, theme: '#2a4a1a',
    hills: [{ kind: 'valley', x: 130, y: 260, radius: 55, height: 12 }],
  },
  {
    id: 'valleys-maze', name: 'Valley Maze', par: 4,
    ball: { x: 80, y: 320 }, cup: { x: 320, y: 80 },
    walls: [...box(40, 40, 360, 360), wall(140, 40, 140, 240), wall(260, 160, 260, 360)],
    obstacles: [], width: 400, height: 400, theme: '#1a472a',
    hills: [
      { kind: 'valley', x: 200, y: 300, radius: 50, height: 12 },
      { kind: 'valley', x: 295, y: 130, radius: 40, height: 10 },
    ],
  },
  {
    id: 'valleys-dip-and-pond', name: 'Dip and Pond', par: 3,
    ball: { x: 80, y: 200 }, cup: { x: 320, y: 200 },
    walls: box(40, 100, 360, 300),
    obstacles: [{ type: 'water', x: 180, y: 100, width: 40, height: 110 }],
    width: 400, height: 400, theme: '#1a3a4a',
    hills: [{ kind: 'valley', x: 200, y: 255, radius: 45, height: 12 }],
  },
]

// Hard: combined hills with sand or water. Pars 4, 4, 5 (total 13).
const HARD_3D: HillHole[] = [
  {
    id: 'heights-summit-windmill', name: 'Summit Windmill', par: 4,
    ball: { x: 80, y: 320 }, cup: { x: 320, y: 80 },
    walls: box(40, 40, 360, 360),
    obstacles: [
      { type: 'windmill', x: 200, y: 200, radius: 50, speed: 2 },
      { type: 'sand', x: 250, y: 260, width: 60, height: 50 },
    ],
    width: 400, height: 400, theme: '#2a1a4a',
    hills: [
      { kind: 'dome', x: 120, y: 250, radius: 60, height: 18 },
      { kind: 'valley', x: 290, y: 150, radius: 45, height: 12 },
    ],
  },
  {
    id: 'heights-hill-chaos', name: 'Hill Chaos', par: 4,
    ball: { x: 80, y: 320 }, cup: { x: 320, y: 80 },
    walls: [...box(40, 40, 360, 360), wall(160, 40, 160, 180), wall(240, 220, 240, 360)],
    obstacles: [
      { type: 'bumper', x: 200, y: 200, radius: 16 },
      { type: 'sand', x: 270, y: 280, width: 60, height: 50 },
    ],
    width: 400, height: 400, theme: '#3a1a2a',
    hills: [
      { kind: 'dome', x: 110, y: 250, radius: 50, height: 16 },
      { kind: 'valley', x: 290, y: 140, radius: 50, height: 14 },
    ],
  },
  {
    id: 'heights-the-heights', name: 'The Heights', par: 5,
    ball: { x: 60, y: 340 }, cup: { x: 340, y: 60 },
    walls: [
      ...box(40, 40, 360, 360),
      wall(120, 40, 120, 200), wall(200, 160, 200, 360), wall(280, 40, 280, 200),
    ],
    obstacles: [
      { type: 'water', x: 60, y: 160, width: 50, height: 60 },
      { type: 'sand', x: 230, y: 60, width: 40, height: 80 },
      { type: 'windmill', x: 320, y: 280, radius: 30, speed: 3 },
    ],
    width: 400, height: 400, theme: '#1a1a3a',
    hills: [
      { kind: 'dome', x: 160, y: 290, radius: 45, height: 14 },
      { kind: 'ramp', x: 70, y: 120, angle: 0, length: 30, top: 10, width: 60, height: 8 },
    ],
  },
]

export const COURSES_3D: Course3d[] = [
  { id: 'meadow-hills', name: 'Meadow Hills', emoji: '🌿', difficulty: 'easy', holes: EASY_3D,
    description: 'A gentle dome or ramp on open greens' },
  { id: 'seaside-valleys', name: 'Seaside Valleys', emoji: '🏖️', difficulty: 'medium', holes: MEDIUM_3D,
    description: 'Valleys, walls and a windmill' },
  { id: 'castle-heights', name: 'Castle Heights', emoji: '🏰', difficulty: 'hard', holes: HARD_3D,
    description: 'Combined hills with sand, water and windmills' },
]

/** 3D course for a difficulty. Hole counts, total par and max strokes match the 2D difficulty. */
export function getCourse3d(difficulty: Difficulty): Course3d {
  const id = ({ easy: 'meadow-hills', medium: 'seaside-valleys', hard: 'castle-heights' } as const)[difficulty]
  return COURSES_3D.find(c => c.id === id)!
}

/** Max strokes per hole is shared with the 2D difficulty config (8/7/6). */
export function maxStrokes3d(difficulty: Difficulty): number {
  return DIFFICULTY_CONFIGS[difficulty].maxStrokes
}