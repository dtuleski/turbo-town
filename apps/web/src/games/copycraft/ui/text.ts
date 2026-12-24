/** All visible text arrives through props; these English defaults exist for tests and hosts without translations. */
export interface CopyCraftText {
  title: string; accuracy: string; timer: string; ghost: string; ghostUsed: string; sound: string; soundOn: string; soundOff: string
  check: string; reset: string; back: string; submit: string; keepBuilding: string; close: string
  confirm: string; cancel: string; resetConfirm: string; leaveConfirm: string
  build: string; breakMode: string; rotate: string; zoomIn: string; zoomOut: string
  reference: string; picture: string; layers: string; front: string; backView: string; extra: string
  tierMaster: string; tierAlmost: string; tierKeep: string; stars: string; toastReset: string
  blocks: Record<string, string>
}
export const DEFAULT_TEXT: CopyCraftText = {
  title: 'CopyCraft', accuracy: 'Match accuracy', timer: 'Time', ghost: 'Guide', ghostUsed: 'Guide used', sound: 'Sound', soundOn: 'On', soundOff: 'Off',
  check: 'Check Build', reset: 'Reset', back: 'Back', submit: 'Submit build', keepBuilding: 'Keep building', close: 'Close',
  confirm: 'Yes', cancel: 'No', resetConfirm: 'Clear every block you placed?', leaveConfirm: 'Leave and lose your build?',
  build: 'Build', breakMode: 'Break', rotate: 'Rotate', zoomIn: 'Zoom in', zoomOut: 'Zoom out',
  reference: 'Reference', picture: 'Picture', layers: 'Layers', front: 'Front', backView: 'Back', extra: 'extra',
  tierMaster: 'MASTER BUILDER!', tierAlmost: 'ALMOST THERE!', tierKeep: 'KEEP BUILDING!', stars: 'Stars', toastReset: 'Build cleared',
  blocks: { planks: 'Oak Planks', log: 'Oak Log', cobble: 'Cobblestone', roof: 'Brick Roof', glass: 'Glass', door: 'Door' },
}
