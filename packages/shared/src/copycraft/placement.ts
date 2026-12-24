import { copycraftCellKey, copycraftInBounds } from './cells';
import { CopyCraftCell, CopyCraftHit } from './types';

/** Cell a Build click targets, or null when out of bounds or occupied. Ground hits place at y = 0. */
export function copycraftPlaceTarget(
  hit: CopyCraftHit,
  occupied: ReadonlySet<string>
): CopyCraftCell | null {
  const target: CopyCraftCell =
    hit.kind === 'ground'
      ? { x: hit.x + 0, y: 0, z: hit.z + 0 }
      : {
          x: hit.cell.x + hit.normal.x + 0,
          y: hit.cell.y + hit.normal.y + 0,
          z: hit.cell.z + hit.normal.z + 0,
        };
  if (!copycraftInBounds(target)) return null;
  return occupied.has(copycraftCellKey(target)) ? null : target;
}

/** Cell a Break click removes. Only a placed block can be broken; the grass cannot. */
export function copycraftBreakTarget(
  hit: CopyCraftHit,
  occupied: ReadonlySet<string>
): CopyCraftCell | null {
  if (hit.kind !== 'block') return null;
  return occupied.has(copycraftCellKey(hit.cell)) ? { ...hit.cell } : null;
}