import { COPYCRAFT_BOUNDS as B } from './constants';
import { CopyCraftCell } from './types';

/** "x,y,z" key; -0 is normalised to 0. */
export function copycraftCellKey(cell: CopyCraftCell): string {
  return `${cell.x + 0},${cell.y + 0},${cell.z + 0}`;
}

export function copycraftParseCellKey(key: string): CopyCraftCell | null {
  if (typeof key !== 'string' || !/^-?\d+,-?\d+,-?\d+$/.test(key)) return null;
  const parts = key.split(',').map((n) => Number(n) + 0);
  return { x: parts[0] ?? 0, y: parts[1] ?? 0, z: parts[2] ?? 0 };
}

export function copycraftInBounds(cell: CopyCraftCell): boolean {
  return (
    Number.isInteger(cell.x) &&
    Number.isInteger(cell.y) &&
    Number.isInteger(cell.z) &&
    cell.x >= B.minX &&
    cell.x <= B.maxX &&
    cell.y >= B.minY &&
    cell.y <= B.maxY &&
    cell.z >= B.minZ &&
    cell.z <= B.maxZ
  );
}