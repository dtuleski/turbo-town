export type PointerMode = 'place' | 'break' | 'rotate'
export type GestureAction = 'place' | 'break' | 'orbit'
export const TAP_SLOP_PX = 6

export interface PointerDown {
  button: number
  shiftKey: boolean
  mode: PointerMode
}
/** What a drag with this button does. Right button and Shift+left always orbit; Rotate mode orbits. */
export function dragAction(p: PointerDown): 'orbit' | 'none' {
  if (p.button === 2 || p.shiftKey || p.mode === 'rotate') return 'orbit'
  return 'none'
}
/** What a tap (movement within slop) does. Null when the press was an orbit gesture. */
export function tapAction(p: PointerDown): 'place' | 'break' | null {
  if (p.button !== 0 || p.shiftKey || p.mode === 'rotate') return null
  return p.mode
}
export function isTap(dx: number, dy: number): boolean {
  return Math.hypot(dx, dy) <= TAP_SLOP_PX
}
export function pinchRatio(prev: number, cur: number): number {
  return prev > 0 && cur > 0 ? cur / prev : 1
}
