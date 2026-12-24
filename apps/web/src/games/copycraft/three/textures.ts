import {
  DataTexture,
  MeshLambertMaterial,
  NearestFilter,
  RGBAFormat,
  SRGBColorSpace,
  UnsignedByteType,
} from 'three'
import { blockPixels, GLASS_OPACITY, TEXTURE_SIZE } from '../core/texturePatterns'
import { COPYCRAFT_BLOCK_TYPES } from '../shared'
import type { CopyCraftBlockType } from '../shared'

export interface BlockMaterials {
  materials: Record<CopyCraftBlockType, MeshLambertMaterial>
  dispose(): void
}
/** One pixel-art material per block type, built from the deterministic patterns (no image files). */
export function createBlockMaterials(): BlockMaterials {
  const textures: DataTexture[] = []
  const materials = {} as Record<CopyCraftBlockType, MeshLambertMaterial>
  for (const type of COPYCRAFT_BLOCK_TYPES) {
    const px = blockPixels(type)
    const tex = new DataTexture(
      new Uint8Array(px.buffer.slice(0)),
      TEXTURE_SIZE,
      TEXTURE_SIZE,
      RGBAFormat,
      UnsignedByteType
    )
    tex.magFilter = NearestFilter
    tex.minFilter = NearestFilter
    tex.generateMipmaps = false
    tex.colorSpace = SRGBColorSpace
    tex.flipY = true
    tex.needsUpdate = true
    textures.push(tex)
    const glass = type === 'glass'
    materials[type] = new MeshLambertMaterial({
      map: tex,
      transparent: glass,
      opacity: glass ? GLASS_OPACITY : 1,
      depthWrite: !glass,
    })
  }
  return {
    materials,
    dispose() {
      textures.forEach((t) => t.dispose())
      COPYCRAFT_BLOCK_TYPES.forEach((t) => materials[t].dispose())
    },
  }
}
