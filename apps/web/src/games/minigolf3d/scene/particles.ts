// Small particle bursts (cup sink, water splash). One Points object, fixed pool, no allocation per frame.
import { BufferAttribute, BufferGeometry, Points, PointsMaterial, type Scene } from 'three'
const POOL = 48
const LIFE_MS = 700
const GRAVITY = 0.0009 // world units per ms squared
export interface ParticleState {
  pos: Float32Array // x,y,z per particle
  vel: Float32Array
  age: Float32Array // ms; >= LIFE_MS means dead
}
export function createParticleState(): ParticleState {
  return { pos: new Float32Array(POOL * 3), vel: new Float32Array(POOL * 3), age: new Float32Array(POOL).fill(LIFE_MS) }
}
/** Launch a burst of `count` particles from a point. `rand` is injectable for tests. */
export function spawnBurst(s: ParticleState, x: number, y: number, z: number, count = 24, rand: () => number = Math.random): void {
  let n = 0
  for (let i = 0; i < POOL && n < count; i++) {
    if (s.age[i] < LIFE_MS) continue
    const a = rand() * Math.PI * 2
    const speed = 0.08 + rand() * 0.12
    s.pos.set([x, y, z], i * 3)
    s.vel.set([Math.cos(a) * speed, 0.15 + rand() * 0.2, Math.sin(a) * speed], i * 3)
    s.age[i] = 0
    n++
  }
}
/** Advance by dt ms. Dead particles are parked far below the course. */
export function stepParticles(s: ParticleState, dt: number): void {
  for (let i = 0; i < POOL; i++) {
    if (s.age[i] >= LIFE_MS) { s.pos[i * 3 + 1] = -10000; continue }
    s.age[i] += dt
    s.vel[i * 3 + 1] -= GRAVITY * dt
    for (let k = 0; k < 3; k++) s.pos[i * 3 + k] += s.vel[i * 3 + k] * dt
  }
}
export function aliveCount(s: ParticleState): number {
  let n = 0
  for (let i = 0; i < POOL; i++) if (s.age[i] < LIFE_MS) n++
  return n
}
export interface BurstEmitter {
  burst(x: number, y: number, z: number, color: number): void
  update(dtMs: number): void
  dispose(): void
}
export function createBurstEmitter(scene: Scene): BurstEmitter {
  const state = createParticleState()
  for (let i = 0; i < POOL; i++) state.pos[i * 3 + 1] = -10000
  const geometry = new BufferGeometry()
  const attr = new BufferAttribute(state.pos, 3)
  geometry.setAttribute('position', attr)
  const material = new PointsMaterial({ size: 8, color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false })
  const points = new Points(geometry, material)
  points.frustumCulled = false
  scene.add(points)
  return {
    burst(x, y, z, color) { material.color.setHex(color); spawnBurst(state, x, y, z) },
    update(dt) {
      if (aliveCount(state) === 0) return
      stepParticles(state, dt)
      attr.needsUpdate = true
    },
    dispose() { scene.remove(points); geometry.dispose(); material.dispose() },
  }
}
