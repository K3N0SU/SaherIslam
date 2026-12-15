import { useCallback } from 'react'
import { JUZ_START, type Chapter } from '../../lib/quran/api'
import { today } from '../../lib/firebase/data'
import { useProfileState } from '../../lib/useProfileState'
import { compareKeys, strength, type HifzCards } from '../../lib/srs/fsrs'

export interface HifzGoal {
  scope: 'quran' | 'juz' | 'surah' | 'range'
  juz?: number
  surah?: number
  fromAyah?: number
  toAyah?: number
  daily: number
  order: 'forward' | 'reverse'
  createdAt: number
}

export interface HifzToday { date: string; newDone: number; reviewed: number; streak: number; lastDate: string | null }

export const useHifzCards = () => useProfileState<HifzCards>('hifzCards', {})
export const useHifzGoal = () => useProfileState<HifzGoal | null>('hifzGoal', null)

export function useHifzToday() {
  const [raw, set, ready] = useProfileState<HifzToday>('hifzToday', { date: '', newDone: 0, reviewed: 0, streak: 0, lastDate: null })
  const t = today()
  const view: HifzToday = raw.date === t ? raw : { ...raw, date: t, newDone: 0, reviewed: 0 }
  const add = useCallback(
    (kind: 'newDone' | 'reviewed', n: number) => {
      set((prev) => {
        const d = today()
        const y = today(new Date(Date.now() - 86_400_000))
        const base = prev.date === d ? prev : { ...prev, date: d, newDone: 0, reviewed: 0 }
        const streak = prev.lastDate === d ? prev.streak : prev.lastDate === y ? prev.streak + 1 : 1
        return { ...base, [kind]: base[kind] + n, streak, lastDate: d }
      })
    },
    [set],
  )
  const y = today(new Date(Date.now() - 86_400_000))
  const streak = view.lastDate === t || view.lastDate === y ? view.streak : 0
  return [{ ...view, streak }, add, ready] as const
}

export function allKeys(chapters: Chapter[]) {
  const out: string[] = []
  for (const c of chapters) for (let v = 1; v <= c.verses_count; v++) out.push(`${c.id}:${v}`)
  return out
}

export function scopeKeys(goal: HifzGoal, chapters: Chapter[]): string[] {
  if (!chapters.length) return []
  let keys: string[]
  if (goal.scope === 'surah' || goal.scope === 'range') {
    const c = chapters.find((x) => x.id === goal.surah) ?? chapters[0]
    const from = goal.scope === 'range' ? Math.max(1, goal.fromAyah ?? 1) : 1
    const to = goal.scope === 'range' ? Math.min(c.verses_count, goal.toAyah ?? c.verses_count) : c.verses_count
    keys = []
    for (let v = from; v <= to; v++) keys.push(`${c.id}:${v}`)
    return keys
  }
  const all = allKeys(chapters)
  if (goal.scope === 'juz') {
    const j = Math.min(30, Math.max(1, goal.juz ?? 30))
    const a = all.indexOf(JUZ_START[j - 1])
    const b = j < 30 ? all.indexOf(JUZ_START[j]) : all.length
    keys = all.slice(a, b)
  } else keys = all
  if (goal.order === 'reverse') {
    const bySurah = new Map<number, string[]>()
    keys.forEach((k) => { const c = Number(k.split(':')[0]); bySurah.set(c, [...(bySurah.get(c) ?? []), k]) })
    keys = [...bySurah.keys()].sort((x, y) => y - x).flatMap((c) => bySurah.get(c)!)
  }
  return keys
}

export function goalLabel(goal: HifzGoal, chapters: Chapter[]) {
  const name = (id?: number) => chapters.find((c) => c.id === id)?.name_simple ?? `Surah ${id}`
  switch (goal.scope) {
    case 'quran': return 'The whole Quran'
    case 'juz': return `Juz ${goal.juz}${goal.juz === 30 ? ' (ʿAmma)' : ''}`
    case 'surah': return `Surah ${name(goal.surah)}`
    case 'range': return `${name(goal.surah)} ${goal.fromAyah}–${goal.toAyah}`
  }
}

export function groupConsecutive(keys: string[], max = 5): string[][] {
  const groups: string[][] = []
  for (const k of keys) {
    const g = groups[groups.length - 1]
    const last = g?.[g.length - 1]
    if (g && last && g.length < max) {
      const [lc, lv] = last.split(':').map(Number)
      const [c, v] = k.split(':').map(Number)
      if (c === lc && v === lv + 1) { g.push(k); continue }
    }
    groups.push([k])
  }
  return groups
}

export interface Chunk { chapter: number; from: number; to: number; keys: string[] }
export const toChunk = (keys: string[]): Chunk => {
  const [c, f] = keys[0].split(':').map(Number)
  const t = Number(keys[keys.length - 1].split(':')[1])
  return { chapter: c, from: f, to: t, keys }
}
export const practiceUrl = (c: Chunk) => `/hifz/practice/${c.chapter}?from=${c.from}&to=${c.to}`

export function newChunks(goal: HifzGoal, chapters: Chapter[], cards: HifzCards, remaining: number, chunkSize = 5): Chunk[] {
  if (remaining <= 0) return []
  const keys = scopeKeys(goal, chapters).filter((k) => !cards[k]).slice(0, remaining)
  return groupConsecutive(keys, chunkSize).map(toChunk)
}

export function surahStats(chapter: Chapter, cards: HifzCards, now = new Date()) {
  let n = 0
  let s = 0
  for (let v = 1; v <= chapter.verses_count; v++) {
    const c = cards[`${chapter.id}:${v}`]
    if (c) { n++; s += strength(c, now) }
  }
  return { memorized: n, share: n / chapter.verses_count, strength: n ? s / n : 0 }
}

export function firstUnmemorized(chapter: Chapter, cards: HifzCards) {
  for (let v = 1; v <= chapter.verses_count; v++) if (!cards[`${chapter.id}:${v}`]) return v
  return 1
}

export const sortKeys = (keys: string[]) => [...keys].sort(compareKeys)

export const KIDS_START = [1, 114, 113, 112, 111, 110, 109, 108, 107, 106, 105, 104, 103, 102, 101, 100, 99, 98, 97, 96, 95, 94, 93]
