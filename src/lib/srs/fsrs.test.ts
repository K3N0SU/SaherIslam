import { describe, expect, it } from 'vitest'
import { compareKeys, dueCards, fmtDue, newCard, Rating, review, reviewMany, strength, type HifzCards } from './fsrs'

const NOW = new Date('2026-01-10T12:00:00Z')
const DAY = 86_400_000

describe('review', () => {
  it('creates a new card when none exists and schedules it in the future', () => {
    const card = review(undefined, Rating.Good, NOW)
    expect(card.reps).toBe(1)
    expect(card.due).toBeGreaterThan(NOW.getTime())
    expect(card.last_review).toBe(NOW.getTime())
  })

  it('schedules Easy further out than Again', () => {
    const base = review(undefined, Rating.Good, NOW)
    const later = new Date(base.due)
    const again = review(base, Rating.Again, later)
    const easy = review(base, Rating.Easy, later)
    expect(easy.due).toBeGreaterThan(again.due)
    expect(again.lapses).toBeGreaterThanOrEqual(base.lapses)
  })

  it('stores dates as epoch milliseconds so cards survive JSON', () => {
    const card = review(undefined, Rating.Good, NOW)
    const copy = JSON.parse(JSON.stringify(card))
    expect(review(copy, Rating.Good, new Date(card.due)).reps).toBe(2)
  })
})

describe('newCard', () => {
  it('starts in the new state and is due immediately', () => {
    const card = newCard(NOW)
    expect(card.state).toBe(0)
    expect(card.due).toBe(NOW.getTime())
  })
})

describe('dueCards', () => {
  it('returns only due cards, most overdue first, then in mushaf order', () => {
    const t = NOW.getTime()
    const map: HifzCards = {
      '2:5': { ...newCard(NOW), due: t - 2 * DAY },
      '1:7': { ...newCard(NOW), due: t - DAY },
      '1:2': { ...newCard(NOW), due: t - DAY },
      '3:1': { ...newCard(NOW), due: t + DAY },
    }
    expect(dueCards(map, t)).toEqual(['2:5', '1:2', '1:7'])
  })
})

describe('compareKeys', () => {
  it('sorts numerically by surah then ayah', () => {
    expect(['10:1', '2:10', '2:9', '1:7'].sort(compareKeys)).toEqual(['1:7', '2:9', '2:10', '10:1'])
  })
})

describe('strength', () => {
  it('is zero for missing or new cards', () => {
    expect(strength(undefined, NOW)).toBe(0)
    expect(strength(newCard(NOW), NOW)).toBe(0)
  })

  it('stays between 0 and 1 and fades over time', () => {
    const card = review(review(undefined, Rating.Good, NOW), Rating.Good, new Date(NOW.getTime() + 2 * DAY))
    const soon = strength(card, new Date(card.due))
    const late = strength(card, new Date(card.due + 200 * DAY))
    expect(soon).toBeGreaterThan(0)
    expect(soon).toBeLessThanOrEqual(1)
    expect(late).toBeLessThan(soon)
  })
})

describe('reviewMany', () => {
  it('grades every key without mutating the input map', () => {
    const map: HifzCards = {}
    const next = reviewMany(map, ['1:1', '1:2'], Rating.Good, NOW)
    expect(Object.keys(next)).toEqual(['1:1', '1:2'])
    expect(map).toEqual({})
  })
})

describe('fmtDue', () => {
  const t = NOW.getTime()
  const at = (ms: number) => ({ ...newCard(NOW), due: t + ms })
  it('formats the time until a card is due', () => {
    expect(fmtDue(at(-1000), t)).toBe('due now')
    expect(fmtDue(at(10 * 60_000), t)).toBe('in 10 min')
    expect(fmtDue(at(5 * 3_600_000), t)).toBe('in 5 h')
    expect(fmtDue(at(3 * DAY), t)).toBe('in 3 d')
    expect(fmtDue(at(90 * DAY), t)).toBe('in 3 mo')
  })
})
