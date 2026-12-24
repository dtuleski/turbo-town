import type { TFunction } from 'i18next'

/** Keys under `copycraft.game` that map one to one onto the game component's text props. */
export const GAME_TEXT_KEYS = [
  'title', 'accuracy', 'timer', 'ghost', 'ghostUsed', 'sound', 'soundOn', 'soundOff',
  'check', 'reset', 'back', 'submit', 'keepBuilding', 'close',
  'confirm', 'cancel', 'resetConfirm', 'leaveConfirm',
  'build', 'breakMode', 'rotate', 'zoomIn', 'zoomOut',
  'reference', 'picture', 'layers', 'front', 'backView', 'extra',
  'tierMaster', 'tierAlmost', 'tierKeep', 'stars', 'toastReset',
] as const

export const GAME_BLOCK_KEYS = ['planks', 'log', 'cobble', 'roof', 'glass', 'door', 'easy', 'medium', 'hard'] as const

/** Builds the translated text object handed to the game component. Pure, no three.js import. */
export function buildGameText(t: TFunction): Record<string, unknown> {
  const text: Record<string, unknown> = {}
  for (const k of GAME_TEXT_KEYS) text[k] = t(`copycraft.game.${k}`)
  const blocks: Record<string, string> = {}
  for (const k of GAME_BLOCK_KEYS) blocks[k] = t(`copycraft.game.blocks.${k}`)
  text.blocks = blocks
  return text
}
