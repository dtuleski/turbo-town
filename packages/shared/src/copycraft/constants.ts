import { CopyCraftBlockType } from './types';

export const COPYCRAFT_THEME_ID = 'COPYCRAFT';
export const COPYCRAFT_CATALOG_ID = 'copycraft';

/** Hotbar order, keys 1..6. */
export const COPYCRAFT_BLOCK_TYPES: readonly CopyCraftBlockType[] = Object.freeze([
  'planks',
  'log',
  'cobble',
  'roof',
  'glass',
  'door',
] as CopyCraftBlockType[]);

export const COPYCRAFT_BOUNDS = Object.freeze({
  minX: -5,
  maxX: 5,
  minZ: -5,
  maxZ: 5,
  minY: 0,
  maxY: 8,
} as const);

/** 11 x 11 x 9 build volume. */
export const COPYCRAFT_MAX_BUILD_BLOCKS = 1089;
export const COPYCRAFT_MAX_COMPLETION_SECONDS = 3600;
export const COPYCRAFT_MIN_SECONDS_PER_BLOCK = 0.4;
export const COPYCRAFT_ELAPSED_TOLERANCE_SECONDS = 5;
export const COPYCRAFT_ONE_STAR_ACCURACY = 0.6;

export const COPYCRAFT_SUBMISSION_REJECTED_MESSAGE =
  'This build could not be accepted. Please try again.';
export const COPYCRAFT_LEVEL_UNAVAILABLE_MESSAGE = 'This CopyCraft level is not available.';