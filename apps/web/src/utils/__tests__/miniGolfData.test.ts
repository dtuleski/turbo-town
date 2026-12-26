import { describe, it, expect } from 'vitest'
import {
  COURSES,
  DIFFICULTY_CONFIGS,
  getCourse,
  getTotalPar,
  getScoreName,
  difficultyToNumber,
  type Difficulty,
} from '../miniGolfData'

const DIFFS: Difficulty[] = ['easy', 'medium', 'hard']

describe('miniGolfData', () => {
  it('has 3 courses and 10 holes', () => {
    expect(COURSES.map(c => c.difficulty)).toEqual(DIFFS)
    expect(COURSES.flatMap(c => c.holes)).toHaveLength(10)
    expect(DIFFS.map(d => getCourse(d).holes.length)).toEqual([3, 4, 3])
  })

  it('easy course par is 7', () => {
    expect(getTotalPar(getCourse('easy'))).toBe(7)
  })

  it('difficulty numbers and max strokes', () => {
    expect(DIFFS.map(difficultyToNumber)).toEqual([1, 2, 3])
    expect(DIFFS.map(d => DIFFICULTY_CONFIGS[d].maxStrokes)).toEqual([8, 7, 6])
  })

  it('every hole has walls, a ball and a cup inside its field', () => {
    for (const h of COURSES.flatMap(c => c.holes)) {
      expect(h.walls.length).toBeGreaterThan(0)
      expect(h.par).toBeGreaterThan(0)
      for (const p of [h.ball, h.cup]) {
        expect(p.x).toBeGreaterThan(0)
        expect(p.x).toBeLessThan(h.width)
        expect(p.y).toBeGreaterThan(0)
        expect(p.y).toBeLessThan(h.height)
      }
    }
  })

  it('score names', () => {
    expect(getScoreName(1, 4)).toBe('Albatross!')
    expect(getScoreName(1, 3)).toBe('Eagle!')
    expect(getScoreName(2, 3)).toBe('Birdie!')
    expect(getScoreName(3, 3)).toBe('Par')
    expect(getScoreName(4, 3)).toBe('Bogey')
    expect(getScoreName(5, 3)).toBe('Double Bogey')
    expect(getScoreName(9, 3)).toBe('Triple Bogey+')
  })
})
