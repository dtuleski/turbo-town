import { describe, it, expect } from 'vitest'
import {
  addStroke,
  applyWaterPenalty,
  hasReachedMaxStrokes,
  computeAccuracy,
  encodeAccuracy,
} from '../miniGolfRound'

describe('miniGolfRound', () => {
  it('a shot adds one stroke', () => {
    expect(addStroke(2)).toBe(3)
  })

  it('water adds one stroke', () => {
    expect(applyWaterPenalty(1)).toBe(2)
  })

  it('max strokes is reached at the limit, not before', () => {
    expect(hasReachedMaxStrokes(7, 8)).toBe(false)
    expect(hasReachedMaxStrokes(8, 8)).toBe(true)
    expect(hasReachedMaxStrokes(9, 8)).toBe(true)
  })

  it('accuracy: par is 100%, the stroke limit is 0%, squared in between', () => {
    const acc = (totalStrokes: number) =>
      encodeAccuracy(computeAccuracy({ totalStrokes, totalPar: 7, holes: 3, maxStrokesPerHole: 8 })).correctAnswers
    expect(acc(7)).toBe(100)
    expect(acc(5)).toBe(100)
    expect(acc(24)).toBe(0)
    expect(acc(30)).toBe(0)
    expect(acc(15)).toBe(28)
    expect(encodeAccuracy(0.5).totalQuestions).toBe(100)
  })
})
