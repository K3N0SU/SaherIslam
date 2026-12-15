import { describe, expect, it, vi } from 'vitest'

vi.mock('../../lib/firebase/data', () => ({ today: () => '2026-01-10' }))
vi.mock('../../lib/useProfileState', () => ({ useProfileState: vi.fn() }))

import type { Chapter } from '../../lib/quran/api'
import { firstUnmemorized, goalLabel, groupConsecutive, newChunks, scopeKeys, toChunk, type HifzGoal } from './hifz'

const chapter = (id: number, verses: number, name: string) => ({ id, verses_count: verses, name_simple: name }) as Chapter
const CHAPTERS = [chapter(1, 7, 'Al-Fatihah'), chapter(112, 4, 'Al-Ikhlas'), chapter(113, 5, 'Al-Falaq'), chapter(114, 6, 'An-Nas')]
const goal = (over: Partial<HifzGoal>): HifzGoal => ({ scope: 'quran', daily: 5, order: 'forward', createdAt: 0, ...over })

describe('scopeKeys', () => {
  it('lists a surah in order', () => {
    expect(scopeKeys(goal({ scope: 'surah', surah: 112 }), CHAPTERS)).toEqual(['112:1', '112:2', '112:3', '112:4'])
  })

  it('clamps an ayah range to the surah length', () => {
    expect(scopeKeys(goal({ scope: 'range', surah: 113, fromAyah: 0, toAyah: 99 }), CHAPTERS)).toHaveLength(5)
    expect(scopeKeys(goal({ scope: 'range', surah: 1, fromAyah: 3, toAyah: 4 }), CHAPTERS)).toEqual(['1:3', '1:4'])
  })

  it('walks surahs from the end in reverse order but keeps ayahs ascending', () => {
    const keys = scopeKeys(goal({ scope: 'quran', order: 'reverse' }), CHAPTERS)
    expect(keys.slice(0, 3)).toEqual(['114:1', '114:2', '114:3'])
    expect(keys[keys.length - 1]).toBe('1:7')
  })

  it('returns nothing before chapters have loaded', () => {
    expect(scopeKeys(goal({}), [])).toEqual([])
  })
})

describe('groupConsecutive', () => {
  it('splits on gaps, surah changes and the size limit', () => {
    expect(groupConsecutive(['1:1', '1:2', '1:3', '1:5', '112:1'], 2)).toEqual([['1:1', '1:2'], ['1:3'], ['1:5'], ['112:1']])
  })
})

describe('newChunks', () => {
  it('skips ayahs that already have cards and respects the daily amount', () => {
    const cards = { '1:1': {} as never, '1:2': {} as never }
    const chunks = newChunks(goal({ scope: 'surah', surah: 1 }), CHAPTERS, cards, 4, 3)
    expect(chunks).toEqual([toChunk(['1:3', '1:4', '1:5']), toChunk(['1:6'])])
    expect(chunks[0]).toMatchObject({ chapter: 1, from: 3, to: 5 })
  })

  it('returns no chunks when the daily amount is used up', () => {
    expect(newChunks(goal({}), CHAPTERS, {}, 0)).toEqual([])
  })
})

describe('labels and helpers', () => {
  it('describes goals in plain words', () => {
    expect(goalLabel(goal({ scope: 'quran' }), CHAPTERS)).toBe('The whole Quran')
    expect(goalLabel(goal({ scope: 'surah', surah: 112 }), CHAPTERS)).toBe('Surah Al-Ikhlas')
    expect(goalLabel(goal({ scope: 'range', surah: 1, fromAyah: 2, toAyah: 5 }), CHAPTERS)).toBe('Al-Fatihah 2–5')
  })

  it('finds the first ayah without a card', () => {
    expect(firstUnmemorized(CHAPTERS[1], { '112:1': {} as never })).toBe(2)
    expect(firstUnmemorized(CHAPTERS[1], { '112:1': {}, '112:2': {}, '112:3': {}, '112:4': {} } as never)).toBe(1)
  })
})
