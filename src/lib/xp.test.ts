import { describe, expect, it } from 'vitest'
import { levelFromXp, titleFor, TITLES, xpForLevel } from './xp'

describe('xp curve', () => {
  it('needs no xp for level 1 and grows with n^1.5', () => {
    expect(xpForLevel(1)).toBe(0)
    expect(xpForLevel(2)).toBe(100)
    expect(xpForLevel(5)).toBe(800)
  })

  it('maps xp to a level with progress toward the next one', () => {
    expect(levelFromXp(0)).toEqual({ level: 1, progress: 0, toNext: 100 })
    const mid = levelFromXp(50)
    expect(mid.level).toBe(1)
    expect(mid.progress).toBeCloseTo(0.5)
    expect(levelFromXp(100).level).toBe(2)
    expect(levelFromXp(799).level).toBe(4)
    expect(levelFromXp(800).level).toBe(5)
  })

  it('gives a title every three levels and caps at the last one', () => {
    expect(titleFor(1)).toBe(TITLES[0])
    expect(titleFor(4)).toBe(TITLES[1])
    expect(titleFor(500)).toBe(TITLES[TITLES.length - 1])
  })
})
