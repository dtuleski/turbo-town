import {
  CopyCraftBlock,
  CopyCraftBlockType,
  CopyCraftDifficulty,
  CopyCraftLevel,
} from './types';

type Pos = [number, number, number];

function range(a: number, b: number): number[] {
  const r: number[] = [];
  for (let i = a; i <= b; i++) r.push(i);
  return r;
}

/** Perimeter cells of the rectangle [x0..x1] x [z0..z1]. */
function ring(x0: number, x1: number, z0: number, z1: number): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (const x of range(x0, x1)) {
    for (const z of range(z0, z1)) {
      if (x === x0 || x === x1 || z === z0 || z === z1) out.push([x, z]);
    }
  }
  return out;
}

function fill(x0: number, x1: number, z0: number, z1: number): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (const x of range(x0, x1)) for (const z of range(z0, z1)) out.push([x, z]);
  return out;
}

class Builder {
  private readonly map = new Map<string, CopyCraftBlock>();
  set([x, y, z]: Pos, type: CopyCraftBlockType): void {
    this.map.set(`${x},${y},${z}`, { x, y, z, type });
  }
  remove([x, y, z]: Pos): void {
    this.map.delete(`${x},${y},${z}`);
  }
  blocks(): CopyCraftBlock[] {
    return Array.from(this.map.values()).sort((a, b) => a.y - b.y || a.x - b.x || a.z - b.z);
  }
}

function easyBlocks(): CopyCraftBlock[] {
  const b = new Builder();
  for (const [x, z] of ring(-2, 2, -2, 2)) b.set([x, 0, z], 'cobble');
  for (const y of [1, 2]) {
    for (const [x, z] of ring(-2, 2, -2, 2)) {
      let t: CopyCraftBlockType = 'planks';
      if (Math.abs(x) === 2 && Math.abs(z) === 2) t = 'log';
      else if (z === 2 && x === 0) t = 'door';
      else if (x === 2 && z === 0 && y === 1) t = 'glass';
      b.set([x, y, z], t);
    }
  }
  for (const [x, z] of fill(-2, 2, -2, 2)) b.set([x, 3, z], 'roof');
  for (const [x, z] of fill(-1, 1, -1, 1)) b.set([x, 4, z], 'roof');
  b.set([1, 5, -1], 'cobble');
  return b.blocks();
}

/** Stone watchtower: 7 x 7 base, 5 x 5 shaft to y = 5, ledge at y = 6, battlements to y = 8. */
function mediumBlocks(): CopyCraftBlock[] {
  const b = new Builder();
  for (const [x, z] of ring(-3, 3, -3, 3)) b.set([x, 0, z], 'cobble');
  for (const y of range(1, 5)) {
    for (const [x, z] of ring(-2, 2, -2, 2)) {
      let t: CopyCraftBlockType = 'planks';
      if (Math.abs(x) === 2 && Math.abs(z) === 2) t = 'log';
      else if (z === 2 && x === 0 && y <= 2) t = 'door';
      else if (y === 3 && ((Math.abs(x) === 2 && z === 0) || (z === 2 && x === 0))) t = 'glass';
      b.set([x, y, z], t);
    }
  }
  b.remove([0, 3, -2]); // open arrow slit at the back
  for (const [x, z] of ring(-3, 3, -3, 3)) b.set([x, 6, z], 'cobble');
  const crenels: Array<[number, number, boolean]> = [
    [-3, -3, true], [3, -3, true], [-3, 3, true], [3, 3, true],
    [0, -3, false], [0, 3, false], [-3, 0, false], [3, 0, false],
  ];
  for (const [x, z, corner] of crenels) {
    b.set([x, 7, z], corner ? 'log' : 'cobble');
    b.set([x, 8, z], 'roof');
  }
  return b.blocks();
}

/** Modern villa: 9 x 7 footprint, three wall storeys, slab roof, stepped upper deck. */
function hardBlocks(): CopyCraftBlock[] {
  const b = new Builder();
  for (const [x, z] of ring(-4, 4, -3, 3)) b.set([x, 0, z], 'cobble');
  for (const y of [1, 2, 3]) {
    for (const [x, z] of ring(-4, 4, -3, 3)) {
      let t: CopyCraftBlockType = 'planks';
      if (Math.abs(x) === 4 && Math.abs(z) === 3) t = 'log';
      else if (z === 3 && x === 0 && y <= 2) t = 'door';
      else if (y === 2 && ((z === 3 && Math.abs(x) === 2) || (Math.abs(x) === 4 && Math.abs(z) === 1) || (z === -3 && Math.abs(x) <= 2 && x % 2 === 0))) t = 'glass';
      b.set([x, y, z], t);
    }
  }
  for (const [x, z] of fill(-4, 4, -3, 3)) b.set([x, 4, z], 'roof');
  for (const [x, z] of ring(-3, 3, -2, 2)) b.set([x, 5, z], 'roof');
  for (const [x, z] of ring(-2, 2, -1, 1)) b.set([x, 6, z], 'roof');
  b.set([3, 6, -2], 'cobble'); // chimney
  return b.blocks();
}

function freeze(level: CopyCraftLevel): CopyCraftLevel {
  level.blocks.forEach((blk) => Object.freeze(blk));
  Object.freeze(level.blocks);
  Object.freeze(level.referenceViews);
  return Object.freeze(level);
}

/** Frozen, ordered by difficulty. Shared by the browser and the Game Service. */
export const COPYCRAFT_LEVELS: readonly CopyCraftLevel[] = Object.freeze([
  freeze({
    id: 'easy',
    difficulty: 1,
    nameKey: 'copycraft.levels.easy.name',
    blocks: easyBlocks(),
    targetTimeSeconds: 300,
    ghost: 'ON_BY_DEFAULT',
    ghostScoreFactor: 1,
    referenceViews: ['front'],
    cameraTargetY: 2,
  }),
  freeze({
    id: 'medium',
    difficulty: 2,
    nameKey: 'copycraft.levels.medium.name',
    blocks: mediumBlocks(),
    targetTimeSeconds: 510,
    ghost: 'OFF_BY_DEFAULT',
    ghostScoreFactor: 0.85,
    referenceViews: ['front'],
    cameraTargetY: 4,
  }),
  freeze({
    id: 'hard',
    difficulty: 3,
    nameKey: 'copycraft.levels.hard.name',
    blocks: hardBlocks(),
    targetTimeSeconds: 750,
    ghost: 'UNAVAILABLE',
    ghostScoreFactor: 1,
    referenceViews: ['front', 'back'],
    cameraTargetY: 3,
  }),
]);

export function isCopyCraftDifficulty(value: unknown): value is CopyCraftDifficulty {
  return value === 1 || value === 2 || value === 3;
}

export function getCopyCraftLevel(difficulty: number): CopyCraftLevel | null {
  return COPYCRAFT_LEVELS.find((l) => l.difficulty === difficulty) ?? null;
}