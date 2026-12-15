import { describe, expect, it } from 'vitest'
import { computeBadgeStats, evaluateBadges, nextBadges, type BadgeInput } from './badges'

const input = (over: Partial<BadgeInput> = {}): BadgeInput => ({
  xp: 0,
  streak: 0,
  bestStreak: 0,
  dailyGoalMinutes: 10,
  days: [],
  hifzKeys: [],
  hifzMastered: 0,
  fatihaMastered: false,
  lessonsDone: 0,
  namesLearned: 0,
  lettersLearned: 0,
  perfectRecitation: false,
  ...over,
})

const allPrayers = { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true }

describe('computeBadgeStats', () => {
  it('sums daily stats and counts active and goal days', () => {
    const s = computeBadgeStats(input({
      days: [
        { date: '2026-01-01', minutes: 15, ayahsRecited: 4, lessons: 1 },
        { date: '2026-01-02', minutes: 5, ayahsRecited: 2 },
        { date: '2026-01-03' },
      ],
    }))
    expect(s.minutes).toBe(20)
    expect(s.recited).toBe(6)
    expect(s.activeDays).toBe(2)
    expect(s.goalDays).toBe(1)
    expect(s.lessons).toBe(1)
  })

  it('finds the longest run of days with all five prayers', () => {
    const s = computeBadgeStats(input({
      days: [
        { date: '2026-01-01', prayers: allPrayers },
        { date: '2026-01-02', prayers: allPrayers },
        { date: '2026-01-03', prayers: { fajr: true } },
        { date: '2026-01-05', prayers: allPrayers },
        { date: '2026-01-06', prayers: allPrayers },
        { date: '2026-01-07', prayers: allPrayers },
      ],
    }))
    expect(s.fullPrayerDays).toBe(5)
    expect(s.fullPrayerRun).toBe(3)
    expect(s.fajrDays).toBe(6)
    expect(s.prayers).toBe(26)
  })

  it('derives memorisation counts from hifz keys', () => {
    const s = computeBadgeStats(input({ hifzKeys: ['1:1', '1:2', '112:1', '112:2', '114:1', '67:1', '78:3'] }))
    expect(s.memorized).toBe(7)
    expect(s.fatiha).toBe(2)
    expect(s.quls).toBe(3)
    expect(s.mulk).toBe(1)
    expect(s.juzAmma).toBe(4)
  })

  it('treats a day with full accuracy as a perfect recitation and ignores bad numbers', () => {
    const s = computeBadgeStats(input({ days: [{ date: '2026-01-01', accuracySum: 2, accuracyN: 2, minutes: Number.NaN }] }))
    expect(s.perfect).toBe(1)
    expect(s.avgAccuracy).toBe(1)
    expect(s.minutes).toBe(0)
  })

  it('never lets the best streak fall below the current streak', () => {
    expect(computeBadgeStats(input({ streak: 9, bestStreak: 4 })).bestStreak).toBe(9)
  })
})

describe('evaluateBadges', () => {
  it('unlocks streak badges once the target is reached', () => {
    const results = evaluateBadges(input({ streak: 7, bestStreak: 7 }))
    const byId = Object.fromEntries(results.map((r) => [r.badge.id, r]))
    expect(byId['streak-3'].unlocked).toBe(true)
    expect(byId['streak-7'].unlocked).toBe(true)
    expect(byId['streak-30'].unlocked).toBe(false)
    expect(byId['streak-30'].progress).toBeCloseTo(7 / 30)
  })

  it('suggests the locked badges that are closest to completion', () => {
    const next = nextBadges(evaluateBadges(input({ bestStreak: 2, streak: 2 })), 2)
    expect(next).toHaveLength(2)
    expect(next.every((r) => !r.unlocked)).toBe(true)
    expect(next[0].progress).toBeGreaterThanOrEqual(next[1].progress)
  })
})
