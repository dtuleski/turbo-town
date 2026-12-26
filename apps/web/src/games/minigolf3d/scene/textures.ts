// Procedural textures as pure RGBA pixel buffers (deterministic, no images, no fonts, no canvas).
import { seededRandom } from '../../../utils/miniGolfFixedStep'

export const TEX_SIZE = 32
export type SurfaceKind = 'grass' | 'sand' | 'water' | 'brick'

const BASE: Record<SurfaceKind, [number, number, number]> = {
  grass: [58, 140, 66],
  sand: [222, 198, 140],
  water: [52, 120, 200],
  brick: [160, 82, 64],
}

/** TEX_SIZE x TEX_SIZE RGBA pixels with seeded noise around a base colour. Same kind gives the same pixels. */
export function surfacePixels(kind: SurfaceKind): Uint8Array {
  const rnd = seededRandom(kind.length * 7919 + kind.charCodeAt(0))
  const out = new Uint8Array(TEX_SIZE * TEX_SIZE * 4)
  const [r, g, b] = BASE[kind]
  for (let y = 0; y < TEX_SIZE; y++) {
    for (let x = 0; x < TEX_SIZE; x++) {
      let k = 1 + (rnd() - 0.5) * 0.18
      if (kind === 'grass' && (x + y) % 8 < 4) k *= 1.06
      if (kind === 'water') k *= 1 + 0.08 * Math.sin((x + y) * 0.8)
      if (kind === 'brick' && (y % 8 === 0 || (x + (Math.floor(y / 8) % 2) * 8) % 16 === 0)) k *= 0.65
      const i = (y * TEX_SIZE + x) * 4
      out[i] = Math.min(255, Math.round(r * k))
      out[i + 1] = Math.min(255, Math.round(g * k))
      out[i + 2] = Math.min(255, Math.round(b * k))
      out[i + 3] = 255
    }
  }
  return out
}
