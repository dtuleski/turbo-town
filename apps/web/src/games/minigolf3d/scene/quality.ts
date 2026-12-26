// Quality profile: decides shadow maps, pixel-ratio cap and particles from coarse device hints.
// Pure so it can be tested without a browser; the page reads the hints and passes them in.
export interface DeviceHints {
  hardwareConcurrency?: number
  deviceMemory?: number
  reducedMotion?: boolean
}
export interface QualityProfile {
  shadows: boolean
  pixelRatioCap: number
  particles: boolean
}
/** Low end: 4 or fewer cores, or 2 GB or less memory. Either one drops shadow maps and caps pixels at 1. */
export function chooseQuality(h: DeviceHints): QualityProfile {
  const lowEnd =
    (h.hardwareConcurrency !== undefined && h.hardwareConcurrency <= 4) ||
    (h.deviceMemory !== undefined && h.deviceMemory <= 2)
  return {
    shadows: !lowEnd,
    pixelRatioCap: lowEnd ? 1 : 2,
    particles: !h.reducedMotion,
  }
}
export function readDeviceHints(reducedMotion: boolean): DeviceHints {
  const n = typeof navigator !== 'undefined' ? (navigator as Navigator & { deviceMemory?: number }) : undefined
  return { hardwareConcurrency: n?.hardwareConcurrency, deviceMemory: n?.deviceMemory, reducedMotion }
}
