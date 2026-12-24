export interface WebGLCanvasLike {
  getContext(id: string): unknown
}
interface LoseContext { loseContext(): void }
/** True when a WebGL 2 context can be created. The probe context is released immediately. */
export function canCreateWebGL2(createCanvas: () => WebGLCanvasLike): boolean {
  try {
    const gl = createCanvas().getContext('webgl2') as
      | { getExtension(n: string): LoseContext | null }
      | null
    if (!gl) return false
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}
