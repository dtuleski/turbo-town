export interface OrbitState {
  theta: number
  phi: number
  radius: number
}
export const ORBIT_LIMITS = Object.freeze({ phiMin: 0.2, phiMax: 1.4, radiusMin: 6, radiusMax: 24 })
export const ORBIT_DEFAULT: OrbitState = Object.freeze({ theta: Math.PI / 4, phi: 0.95, radius: 15 })

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export function clampOrbit(s: OrbitState): OrbitState {
  return {
    theta: s.theta,
    phi: clamp(s.phi, ORBIT_LIMITS.phiMin, ORBIT_LIMITS.phiMax),
    radius: clamp(s.radius, ORBIT_LIMITS.radiusMin, ORBIT_LIMITS.radiusMax),
  }
}
/** Drag in CSS pixels. Dragging right turns the scene with the finger. */
export function orbitDrag(s: OrbitState, dx: number, dy: number, sensitivity = 0.008): OrbitState {
  return clampOrbit({ ...s, theta: s.theta - dx * sensitivity, phi: s.phi - dy * sensitivity })
}
/** Wheel deltaY: positive zooms out. */
export function orbitWheel(s: OrbitState, deltaY: number): OrbitState {
  return clampOrbit({ ...s, radius: s.radius + Math.sign(deltaY) * 1.2 })
}
/** Pinch: ratio of current to previous finger distance. Larger spread zooms in. */
export function orbitPinch(s: OrbitState, ratio: number): OrbitState {
  if (!Number.isFinite(ratio) || ratio <= 0) return s
  return clampOrbit({ ...s, radius: s.radius / ratio })
}
export function orbitZoomStep(s: OrbitState, direction: 1 | -1): OrbitState {
  return clampOrbit({ ...s, radius: s.radius + direction * 2 })
}
export function orbitKeyStep(s: OrbitState, key: 'left' | 'right' | 'up' | 'down'): OrbitState {
  const step = 0.2
  if (key === 'left') return clampOrbit({ ...s, theta: s.theta - step })
  if (key === 'right') return clampOrbit({ ...s, theta: s.theta + step })
  if (key === 'up') return clampOrbit({ ...s, phi: s.phi - step })
  return clampOrbit({ ...s, phi: s.phi + step })
}
export function orbitPosition(s: OrbitState, target: { x: number; y: number; z: number }) {
  return {
    x: target.x + s.radius * Math.sin(s.phi) * Math.sin(s.theta),
    y: target.y + s.radius * Math.cos(s.phi),
    z: target.z + s.radius * Math.sin(s.phi) * Math.cos(s.theta),
  }
}
