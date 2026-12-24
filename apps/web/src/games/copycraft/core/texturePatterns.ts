import type { CopyCraftBlockType } from '../shared'

export const TEXTURE_SIZE = 64
export const BLOCK_BASE_COLOR: Readonly<Record<CopyCraftBlockType, string>> = Object.freeze({
  planks: '#c29558',
  log: '#6e5030',
  cobble: '#888888',
  roof: '#b34739',
  glass: '#7dd3fc',
  door: '#5c3a21',
})
export const GLASS_OPACITY = 0.72

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const SEEDS: Record<CopyCraftBlockType, number> = {
  planks: 11, log: 22, cobble: 33, roof: 44, glass: 55, door: 66,
}
function hex(c: string): [number, number, number] {
  return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]
}
const shade = (rgb: [number, number, number], f: number): [number, number, number] => [
  Math.max(0, Math.min(255, Math.round(rgb[0] * f))),
  Math.max(0, Math.min(255, Math.round(rgb[1] * f))),
  Math.max(0, Math.min(255, Math.round(rgb[2] * f))),
]

/** Deterministic 64x64 RGBA pixels (alpha 255, or GLASS_OPACITY on glass) for a block type. */
export function blockPixels(type: CopyCraftBlockType): Uint8ClampedArray {
  const n = TEXTURE_SIZE
  const out = new Uint8ClampedArray(n * n * 4)
  const rnd = mulberry32(SEEDS[type])
  const base = hex(BLOCK_BASE_COLOR[type])
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let f = 0.94 + rnd() * 0.12
      let rgb = base
      let alpha = 255
      switch (type) {
        case 'planks':
          if (y % 16 === 0) f = 0.7
          break
        case 'log':
          if (x % 8 < 2) f = 0.75 + rnd() * 0.05
          break
        case 'cobble': {
          const row = Math.floor(y / 16)
          const off = row % 2 === 0 ? 0 : 10
          if (y % 16 < 2 || (x + off) % 20 < 2) f = 0.6
          else f = 0.85 + rnd() * 0.25
          break
        }
        case 'roof': {
          const row = Math.floor(y / 8)
          const off = row % 2 === 0 ? 0 : 8
          if (y % 8 === 0 || (x + off) % 16 === 0) f = 0.7
          break
        }
        case 'glass': {
          const edge = x < 3 || y < 3 || x >= n - 3 || y >= n - 3
          if (edge) { rgb = [255, 255, 255]; f = 1 } else {
            f = 1
            if (Math.abs(x - y) < 3 && x > 10 && x < 40) rgb = [255, 255, 255]
          }
          alpha = Math.round(GLASS_OPACITY * 255)
          break
        }
        case 'door': {
          const frame = x < 4 || y < 4 || x >= n - 4 || y >= n - 4
          if (frame) f = 0.7
          const knob = Math.hypot(x - 50, y - 34) < 3.5
          if (knob) { rgb = [250, 204, 21]; f = 1 }
          break
        }
      }
      const c = shade(rgb, f)
      const i = (y * n + x) * 4
      out[i] = c[0]; out[i + 1] = c[1]; out[i + 2] = c[2]; out[i + 3] = alpha
    }
  }
  return out
}
