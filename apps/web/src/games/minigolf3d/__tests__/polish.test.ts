import { describe, it, expect } from 'vitest'
import { chooseQuality } from '../scene/quality'
import { aliveCount, createParticleState, spawnBurst, stepParticles } from '../scene/particles'

describe('chooseQuality', () => {
  it('keeps shadows and 2x pixels on a capable device', () => {
    expect(chooseQuality({ hardwareConcurrency: 8, deviceMemory: 8 })).toEqual({ shadows: true, pixelRatioCap: 2, particles: true })
  })
  it('drops shadows and caps pixels at 1 on few cores or low memory', () => {
    expect(chooseQuality({ hardwareConcurrency: 4 })).toMatchObject({ shadows: false, pixelRatioCap: 1 })
    expect(chooseQuality({ deviceMemory: 2 })).toMatchObject({ shadows: false, pixelRatioCap: 1 })
  })
  it('treats unknown hints as capable and turns particles off for reduced motion', () => {
    expect(chooseQuality({})).toMatchObject({ shadows: true })
    expect(chooseQuality({ reducedMotion: true }).particles).toBe(false)
  })
})

describe('particles', () => {
  it('spawns a burst, moves it, and lets it expire', () => {
    const s = createParticleState()
    spawnBurst(s, 1, 2, 3, 10, () => 0.5)
    expect(aliveCount(s)).toBe(10)
    stepParticles(s, 100)
    expect(s.pos[0]).not.toBe(1)
    stepParticles(s, 1000)
    expect(aliveCount(s)).toBe(0)
  })
  it('never spawns more than the pool holds', () => {
    const s = createParticleState()
    spawnBurst(s, 0, 0, 0, 40, () => 0.1)
    spawnBurst(s, 0, 0, 0, 40, () => 0.1)
    expect(aliveCount(s)).toBe(48)
  })
})
