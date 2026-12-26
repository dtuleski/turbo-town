// Mini Golf 3D rollout: the setup-page toggle and the route decision. 2D stays the default.
import { canCreateWebGL2 } from '../../games/copycraft/core/webgl'

export const PLAY_3D_KEY = 'miniGolf.play3d'
/** Query param the setup page adds when 3D is on. Quest Map and Daily Challenge links never set it. */
export const VIEW_PARAM = 'view'

export function readPlay3d(storage: Pick<Storage, 'getItem'> | undefined = safeStorage()): boolean {
  try { return storage?.getItem(PLAY_3D_KEY) === '1' } catch { return false }
}

export function writePlay3d(on: boolean, storage: Pick<Storage, 'setItem'> | undefined = safeStorage()): void {
  try { storage?.setItem(PLAY_3D_KEY, on ? '1' : '0') } catch { /* private mode: toggle just won't persist */ }
}

function safeStorage(): Storage | undefined {
  try { return typeof window === 'undefined' ? undefined : window.localStorage } catch { return undefined }
}

/** 3D only when the launch asked for it and a WebGL 2 context can be created. */
export function shouldUse3d(search: URLSearchParams, probe: () => boolean = probeWebGL2): boolean {
  return search.get(VIEW_PARAM) === '3d' && probe()
}

export function probeWebGL2(): boolean {
  return canCreateWebGL2(() => document.createElement('canvas'))
}
