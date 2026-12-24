import fc from 'fast-check';
import {
  COPYCRAFT_BLOCK_TYPES,
  COPYCRAFT_LEVELS,
  COPYCRAFT_MAX_BUILD_BLOCKS,
  CopyCraftBlock,
  CopyCraftBlockType,
  CopyCraftLevel,
  copycraftBreakTarget,
  copycraftCellKey,
  copycraftInBounds,
  copycraftParseCellKey,
  copycraftPlaceTarget,
  copycraftStars,
  copycraftStarsFromAccuracy,
  copycraftTier,
  evaluateCopyCraftBuild,
  findCopyCraftBlueprintIssues,
  getCopyCraftLevel,
  isCopyCraftDifficulty,
  parseCopyCraftBuild,
} from './index';
import * as shared from '../index';

const easy = COPYCRAFT_LEVELS[0] as CopyCraftLevel;
const medium = COPYCRAFT_LEVELS[1] as CopyCraftLevel;
const hard = COPYCRAFT_LEVELS[2] as CopyCraftLevel;
const keyed = (blocks: readonly CopyCraftBlock[]) =>
  new Map(blocks.map((b) => [copycraftCellKey(b), b.type] as [string, CopyCraftBlockType]));

/** Spec section 3, written independently of the generator. */
function specEasy(): string[] {
  const out: string[] = [];
  for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) {
    const per = Math.abs(x) === 2 || Math.abs(z) === 2;
    if (per) out.push(`${x},0,${z}=cobble`);
    for (const y of [1, 2]) {
      if (!per) continue;
      let t = 'planks';
      if (Math.abs(x) === 2 && Math.abs(z) === 2) t = 'log';
      else if (z === 2 && x === 0) t = 'door';
      else if (x === 2 && z === 0 && y === 1) t = 'glass';
      out.push(`${x},${y},${z}=${t}`);
    }
    out.push(`${x},3,${z}=roof`);
    if (Math.abs(x) <= 1 && Math.abs(z) <= 1) out.push(`${x},4,${z}=roof`);
  }
  out.push('1,5,-1=cobble');
  return out.sort();
}

describe('CopyCraft blueprints', () => {
  it('Easy equals the spec Cozy Starter House (all 83 positions and types)', () => {
    const actual = easy.blocks.map((b) => `${b.x},${b.y},${b.z}=${b.type}`).sort();
    expect(actual).toHaveLength(83);
    expect(actual).toEqual(specEasy());
  });
  it('has the designed block counts and difficulties', () => {
    expect(COPYCRAFT_LEVELS.map((l) => l.blocks.length)).toEqual([83, 143, 208]);
    expect(COPYCRAFT_LEVELS.map((l) => l.difficulty)).toEqual([1, 2, 3]);
    expect(COPYCRAFT_LEVELS.map((l) => l.targetTimeSeconds)).toEqual([300, 510, 750]);
    expect(COPYCRAFT_LEVELS.map((l) => l.ghost)).toEqual(['ON_BY_DEFAULT', 'OFF_BY_DEFAULT', 'UNAVAILABLE']);
    expect(COPYCRAFT_LEVELS.map((l) => l.ghostScoreFactor)).toEqual([1, 0.85, 1]);
    expect(hard.referenceViews).toEqual(['front', 'back']);
  });
  it('passes every blueprint rule', () => {
    expect(findCopyCraftBlueprintIssues(COPYCRAFT_LEVELS)).toEqual([]);
    expect(new Set(medium.blocks.map((b) => b.type)).size).toBe(6);
    expect(Math.max(...medium.blocks.map((b) => b.y))).toBe(8);
  });
  it('is frozen and looked up by difficulty', () => {
    expect(Object.isFrozen(COPYCRAFT_LEVELS)).toBe(true);
    expect(Object.isFrozen(easy.blocks)).toBe(true);
    expect(getCopyCraftLevel(2)).toBe(medium);
    expect(getCopyCraftLevel(4)).toBeNull();
    expect(isCopyCraftDifficulty(3)).toBe(true);
    expect(isCopyCraftDifficulty(4)).toBe(false);
    expect(isCopyCraftDifficulty('1')).toBe(false);
  });
  it('is exported from the shared package root', () => {
    expect(shared.COPYCRAFT_LEVELS).toBe(COPYCRAFT_LEVELS);
  });
  it('rejects each rule violation (AC2.1)', () => {
    const lv = (o: Partial<CopyCraftLevel>, base = easy): CopyCraftLevel => ({ ...base, ...o });
    const rules = (levels: CopyCraftLevel[]) => findCopyCraftBlueprintIssues(levels).map((i) => i.rule);
    const b = (x: number, y: number, z: number, type: CopyCraftBlockType = 'log'): CopyCraftBlock => ({ x, y, z, type });
    expect(rules([lv({ blocks: [b(6, 0, 0)] })])).toContain('OUT_OF_BOUNDS');
    expect(rules([lv({ blocks: [b(0, 9, 0)] })])).toContain('OUT_OF_BOUNDS');
    expect(rules([lv({ blocks: [b(0, 0, -6)] })])).toContain('OUT_OF_BOUNDS');
    expect(rules([lv({ blocks: [b(0, 0, 0, 'dirt' as CopyCraftBlockType)] })])).toContain('BAD_TYPE');
    expect(rules([lv({ blocks: [b(0, 0, 0), b(0, 0, 0)] })])).toContain('DUPLICATE_POSITION');
    expect(rules([easy, lv({ blocks: medium.blocks.filter((x) => x.type !== 'glass') }, medium), hard])).toContain('MEDIUM_MUST_USE_ALL_TYPES');
    expect(rules([easy, lv({ blocks: easy.blocks }, medium), hard])).toContain('BLOCK_COUNT_NOT_INCREASING');
    expect(rules([easy, lv({ targetTimeSeconds: 300 }, medium), hard])).toContain('TARGET_TIME_NOT_INCREASING');
    expect(rules([easy, lv({ difficulty: 3 }, medium), hard])).toContain('DIFFICULTIES_NOT_1_2_3');
    expect(rules([easy, medium])).toContain('DIFFICULTIES_NOT_1_2_3');
  });
});

describe('CopyCraft cells and placement', () => {
  it('builds keys, normalising -0', () => {
    expect(copycraftCellKey({ x: -0, y: 0, z: -0 })).toBe('0,0,0');
    expect(copycraftCellKey({ x: -2, y: 3, z: 4 })).toBe('-2,3,4');
    expect(copycraftParseCellKey('-2,3,4')).toEqual({ x: -2, y: 3, z: 4 });
    expect(copycraftParseCellKey('1,2')).toBeNull();
    expect(copycraftParseCellKey('a,b,c')).toBeNull();
    expect(copycraftParseCellKey('1.5,0,0')).toBeNull();
  });
  it('checks bounds', () => {
    expect(copycraftInBounds({ x: 5, y: 8, z: -5 })).toBe(true);
    expect(copycraftInBounds({ x: 6, y: 0, z: 0 })).toBe(false);
    expect(copycraftInBounds({ x: 0, y: -1, z: 0 })).toBe(false);
    expect(copycraftInBounds({ x: 0, y: 9, z: 0 })).toBe(false);
    expect(copycraftInBounds({ x: 0.5, y: 0, z: 0 })).toBe(false);
  });
  it('places on the grass at y = 0 and on a block along the normal (AC3.1)', () => {
    const occ = new Set(['1,0,1']);
    expect(copycraftPlaceTarget({ kind: 'ground', x: 2, z: -3 }, occ)).toEqual({ x: 2, y: 0, z: -3 });
    expect(copycraftPlaceTarget({ kind: 'ground', x: 1, z: 1 }, occ)).toBeNull();
    expect(copycraftPlaceTarget({ kind: 'block', cell: { x: 1, y: 0, z: 1 }, normal: { x: 0, y: 1, z: 0 } }, occ)).toEqual({ x: 1, y: 1, z: 1 });
    expect(copycraftPlaceTarget({ kind: 'block', cell: { x: 1, y: 0, z: 1 }, normal: { x: 1, y: 0, z: 0 } }, occ)).toEqual({ x: 2, y: 0, z: 1 });
    expect(copycraftPlaceTarget({ kind: 'ground', x: 6, z: 0 }, occ)).toBeNull();
    expect(copycraftPlaceTarget({ kind: 'block', cell: { x: 0, y: 8, z: 0 }, normal: { x: 0, y: 1, z: 0 } }, new Set(['0,8,0']))).toBeNull();
  });
  it('breaks only placed blocks (AC3.2)', () => {
    const occ = new Set(['1,0,1']);
    expect(copycraftBreakTarget({ kind: 'block', cell: { x: 1, y: 0, z: 1 }, normal: { x: 0, y: 1, z: 0 } }, occ)).toEqual({ x: 1, y: 0, z: 1 });
    expect(copycraftBreakTarget({ kind: 'ground', x: 1, z: 1 }, occ)).toBeNull();
    expect(copycraftBreakTarget({ kind: 'block', cell: { x: 2, y: 0, z: 2 }, normal: { x: 0, y: 1, z: 0 } }, occ)).toBeNull();
  });
});

describe('CopyCraft evaluation', () => {
  it('scores an exact copy 1.0, with extra below 1.0, wrong type neither, empty 0 (AC4)', () => {
    const exact = evaluateCopyCraftBuild(easy, keyed(easy.blocks));
    expect(exact).toEqual({ correct: 83, total: 83, extra: 0, wrongType: 0, missing: 0, accuracy: 1 });
    expect(evaluateCopyCraftBuild(easy, easy.blocks).accuracy).toBe(1);
    const withExtra = keyed(easy.blocks).set('5,0,5', 'log');
    const e = evaluateCopyCraftBuild(easy, withExtra);
    expect(e.extra).toBe(1);
    expect(e.accuracy).toBeCloseTo(83 / 84, 12);
    const wrong = keyed(easy.blocks).set(copycraftCellKey(easy.blocks[0] as CopyCraftBlock), 'glass');
    const w = evaluateCopyCraftBuild(easy, wrong);
    expect(w).toMatchObject({ correct: 82, wrongType: 1, extra: 0, missing: 0 });
    expect(evaluateCopyCraftBuild(easy, new Map())).toMatchObject({ accuracy: 0, missing: 83, correct: 0 });
  });
  it('computes stars at the boundaries (AC5.1)', () => {
    const c = (correct: number, total = 1000, extra = 0) => ({ correct, total, extra });
    expect(copycraftStars(c(599), 10, 300)).toBe(0); // 59.9%
    expect(copycraftStars(c(600), 10, 300)).toBe(1); // 60%
    expect(copycraftStars(c(999), 10, 300)).toBe(1); // 99.9%
    expect(copycraftStars(c(1000), 300, 300)).toBe(3);
    expect(copycraftStars(c(1000), 301, 300)).toBe(2);
    expect(copycraftStars(c(1000, 1000, 1), 10, 300)).toBe(1);
    expect(copycraftStars(c(0, 0), 10, 300)).toBe(0);
    expect(copycraftStarsFromAccuracy(0.599, 1, 300)).toBe(0);
    expect(copycraftStarsFromAccuracy(0.6, 1, 300)).toBe(1);
    expect(copycraftStarsFromAccuracy(0.999, 1, 300)).toBe(1);
    expect(copycraftStarsFromAccuracy(1, 300, 300)).toBe(3);
    expect(copycraftStarsFromAccuracy(1, 301, 300)).toBe(2);
    expect(copycraftStarsFromAccuracy(NaN, 1, 300)).toBe(0);
  });
  it('maps tiers', () => {
    expect(copycraftTier({ correct: 83, total: 83, extra: 0 })).toBe('MASTER_BUILDER');
    expect(copycraftTier({ correct: 83, total: 83, extra: 1 })).toBe('ALMOST_THERE');
    expect(copycraftTier({ correct: 60, total: 100, extra: 0 })).toBe('ALMOST_THERE');
    expect(copycraftTier({ correct: 59, total: 100, extra: 0 })).toBe('KEEP_BUILDING');
    expect(copycraftTier({ correct: 0, total: 83, extra: 0 })).toBe('KEEP_BUILDING');
  });
  it('keeps accuracy within [0, 1] for any build (property)', () => {
    const cell = fc.record({
      x: fc.integer({ min: -5, max: 5 }), y: fc.integer({ min: 0, max: 8 }), z: fc.integer({ min: -5, max: 5 }),
      type: fc.constantFrom(...COPYCRAFT_BLOCK_TYPES),
    });
    fc.assert(fc.property(fc.constantFrom(0, 1, 2), fc.array(cell, { maxLength: 300 }), (i, blocks) => {
      const e = evaluateCopyCraftBuild(COPYCRAFT_LEVELS[i] as CopyCraftLevel, blocks);
      expect(e.accuracy).toBeGreaterThanOrEqual(0);
      expect(e.accuracy).toBeLessThanOrEqual(1);
      expect(e.correct + e.wrongType + e.missing).toBe(e.total);
    }));
  });
});

describe('parseCopyCraftBuild', () => {
  const ok = { x: 1, y: 0, z: -1, type: 'log' };
  const reason = (v: unknown) => { const r = parseCopyCraftBuild(v); return r.ok ? 'OK' : r.reason; };
  it('rejects bad input with a reason', () => {
    expect(reason('x')).toBe('NOT_ARRAY');
    expect(reason({})).toBe('NOT_ARRAY');
    expect(reason([])).toBe('EMPTY');
    expect(reason(new Array(COPYCRAFT_MAX_BUILD_BLOCKS + 1).fill(ok))).toBe('TOO_MANY');
    expect(reason([null])).toBe('BAD_ENTRY');
    expect(reason([[1, 2, 3]])).toBe('BAD_ENTRY');
    expect(reason([{ ...ok, x: 1.5 }])).toBe('BAD_ENTRY');
    expect(reason([{ ...ok, y: '0' }])).toBe('BAD_ENTRY');
    expect(reason([{ ...ok, z: NaN }])).toBe('BAD_ENTRY');
    expect(reason([{ ...ok, type: 'dirt' }])).toBe('BAD_TYPE');
    expect(reason([{ ...ok, type: 5 }])).toBe('BAD_TYPE');
    expect(reason([{ ...ok, x: 6 }])).toBe('OUT_OF_BOUNDS');
    expect(reason([{ ...ok, y: 9 }])).toBe('OUT_OF_BOUNDS');
    expect(reason([{ ...ok, y: -1 }])).toBe('OUT_OF_BOUNDS');
    expect(reason([ok, { ...ok }])).toBe('DUPLICATE');
    expect(reason([ok, { ...ok, x: -0 + 1 }])).toBe('DUPLICATE');
  });
  it('treats -0 and 0 as the same cell and strips unknown keys', () => {
    expect(reason([{ x: 0, y: 0, z: 0, type: 'log' }, { x: -0, y: 0, z: -0, type: 'roof' }])).toBe('DUPLICATE');
    const r = parseCopyCraftBuild([{ ...ok, extra: 'x', __proto__: { a: 1 } }]);
    expect(r).toEqual({ ok: true, build: [ok] });
  });
  it('accepts the maximum volume', () => {
    const all: CopyCraftBlock[] = [];
    for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) for (let y = 0; y <= 8; y++) all.push({ x, y, z, type: 'planks' });
    expect(all).toHaveLength(COPYCRAFT_MAX_BUILD_BLOCKS);
    expect(parseCopyCraftBuild(all).ok).toBe(true);
  });
  it('round-trips any valid build through JSON (property)', () => {
    const cell = fc.record({
      x: fc.integer({ min: -5, max: 5 }), y: fc.integer({ min: 0, max: 8 }), z: fc.integer({ min: -5, max: 5 }),
      type: fc.constantFrom(...COPYCRAFT_BLOCK_TYPES),
    });
    fc.assert(fc.property(fc.uniqueArray(cell, { minLength: 1, maxLength: 200, selector: (c) => copycraftCellKey(c) }), (blocks) => {
      const r = parseCopyCraftBuild(JSON.parse(JSON.stringify(blocks)));
      expect(r).toEqual({ ok: true, build: blocks });
    }));
  });
  it('accepts each blueprint as a build', () => {
    for (const l of COPYCRAFT_LEVELS) expect(parseCopyCraftBuild(l.blocks).ok).toBe(true);
  });
});