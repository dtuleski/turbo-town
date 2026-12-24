export type KeyAction =
  | { type: 'select'; index: number }
  | { type: 'mode'; mode: 'place' | 'break' | 'rotate' }
  | { type: 'ghost' }
  | { type: 'orbit'; key: 'left' | 'right' | 'up' | 'down' }
  | { type: 'zoom'; direction: 1 | -1 }
  | { type: 'escape' }

export interface KeyInput {
  key: string
  ctrlKey?: boolean
  metaKey?: boolean
  altKey?: boolean
  inTextField?: boolean
  dialogOpen?: boolean
}
export function mapKey(e: KeyInput): KeyAction | null {
  if (e.key === 'Escape') return { type: 'escape' }
  if (e.ctrlKey || e.metaKey || e.altKey || e.inTextField || e.dialogOpen) return null
  if (/^[1-6]$/.test(e.key)) return { type: 'select', index: Number(e.key) - 1 }
  switch (e.key.toLowerCase()) {
    case 'b': return { type: 'mode', mode: 'place' }
    case 'x': return { type: 'mode', mode: 'break' }
    case 'r': return { type: 'mode', mode: 'rotate' }
    case 'g': return { type: 'ghost' }
    case 'arrowleft': return { type: 'orbit', key: 'left' }
    case 'arrowright': return { type: 'orbit', key: 'right' }
    case 'arrowup': return { type: 'orbit', key: 'up' }
    case 'arrowdown': return { type: 'orbit', key: 'down' }
    case '+': case '=': return { type: 'zoom', direction: -1 }
    case '-': case '_': return { type: 'zoom', direction: 1 }
    default: return null
  }
}
