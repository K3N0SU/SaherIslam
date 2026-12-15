
export interface HisnChapter { ID: number; TITLE: string; AUDIO_URL: string; TEXT: string }
export interface HisnDua {
  ID: number
  ARABIC_TEXT: string
  LANGUAGE_ARABIC_TRANSLATED_TEXT: string
  TRANSLATED_TEXT: string
  REPEAT: number
  AUDIO: string
}

const BASE = 'https://www.hisnmuslim.com/api/en'

function parseLoose<T>(raw: string): T {
  const t = raw.replace(/^﻿/, '')
  try {
    return JSON.parse(t) as T
  } catch {
    return JSON.parse(t.replace(/[\u0000-\u001f]+/g, ' ')) as T
  }
}

export const https = (u: string) => (u ? u.replace(/^http:\/\//i, 'https://') : u)

export async function getHisnChapters(): Promise<HisnChapter[]> {
  const r = await fetch(`${BASE}/husn_en.json`)
  if (!r.ok) throw new Error('Could not load duas')
  const j = parseLoose<{ English: HisnChapter[] }>(await r.text())
  return j.English.map((c) => ({ ...c, TITLE: tidyTitle(c.TITLE), AUDIO_URL: https(c.AUDIO_URL) }))
}

export async function getHisnChapter(id: number | string): Promise<{ title: string; duas: HisnDua[] }> {
  const r = await fetch(`${BASE}/${id}.json`)
  if (!r.ok) throw new Error('Could not load this chapter')
  const j = parseLoose<Record<string, HisnDua[]>>(await r.text())
  const title = Object.keys(j)[0] ?? ''
  const duas = (j[title] ?? []).map((d) => ({
    ...d,
    ARABIC_TEXT: (d.ARABIC_TEXT ?? '').trim(),
    LANGUAGE_ARABIC_TRANSLATED_TEXT: (d.LANGUAGE_ARABIC_TRANSLATED_TEXT ?? '').trim(),
    TRANSLATED_TEXT: (d.TRANSLATED_TEXT ?? '').trim(),
    REPEAT: Math.max(1, Number(d.REPEAT) || 1),
    AUDIO: https(d.AUDIO ?? ''),
  }))
  return { title: tidyTitle(title), duas }
}

function tidyTitle(t: string) {
  const s = t.replace(/�/g, "'").replace(/\s+/g, ' ').trim()
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export const queryKeys = {
  chapters: ['hisn', 'chapters'] as const,
  chapter: (id: number | string) => ['hisn', 'chapter', String(id)] as const,
}

export type DuaSectionKey = 'morning' | 'prayer' | 'daily' | 'travel' | 'hardship' | 'food' | 'family' | 'hajj' | 'other'

export const DUA_SECTIONS: { key: DuaSectionKey; title: string; emoji: string; ids: number[] }[] = [
  { key: 'morning', title: 'Morning, evening & sleep', emoji: '🌅', ids: [27, 28, 1, 29, 30, 31] },
  { key: 'prayer', title: 'Prayer & purification', emoji: '🕌', ids: [6, 7, 8, 9, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 32, 33, 42] },
  {
    key: 'daily',
    title: 'Daily life',
    emoji: '🏡',
    ids: [2, 3, 4, 5, 10, 11, 61, 62, 63, 64, 65, 66, 67, 77, 78, 82, 84, 85, 86, 87, 89, 90, 91, 93, 98, 106, 107, 108, 109, 110, 111, 112, 113, 114, 122, 123, 125, 130, 131, 132],
  },
  { key: 'travel', title: 'Travel', emoji: '🧳', ids: [95, 96, 97, 99, 100, 101, 102, 103, 104, 105] },
  { key: 'hardship', title: 'Hardship, worry & illness', emoji: '🤲', ids: [34, 35, 36, 37, 38, 39, 40, 41, 43, 44, 45, 46, 49, 50, 51, 88, 92, 94, 124, 126, 128, 129] },
  { key: 'food', title: 'Food & fasting', emoji: '🍽️', ids: [68, 69, 70, 71, 72, 73, 74, 75, 76] },
  { key: 'family', title: 'Family & marriage', emoji: '👨‍👩‍👧', ids: [47, 48, 79, 80, 81] },
  { key: 'hajj', title: 'Hajj, Umrah & Eid', emoji: '🕋', ids: [115, 116, 117, 118, 119, 120, 121, 127] },
  { key: 'other', title: 'Death, funerals & more', emoji: '🌿', ids: [52, 53, 54, 55, 56, 57, 58, 59, 60] },
]

export function sectionOf(id: number): DuaSectionKey {
  return DUA_SECTIONS.find((s) => s.ids.includes(id))?.key ?? 'other'
}

export const ADHKAR_KINDS = {
  morning: { chapter: 27, title: 'Morning adhkar', emoji: '🌅', note: 'Read the morning wording (asbahna / asbahtu) wherever the text gives a morning and evening version.' },
  evening: { chapter: 27, title: 'Evening adhkar', emoji: '🌙', note: 'Read the evening wording (amsayna / amsaytu) wherever the text notes it "in the evening".' },
  sleep: { chapter: 28, title: 'Before sleep', emoji: '😴', note: '' },
  'after-salah': { chapter: 25, title: 'After salah', emoji: '🕌', note: '' },
} as const
export type AdhkarKind = keyof typeof ADHKAR_KINDS

export const favKey = (chapter: number | string, duaId: number) => `${chapter}:${duaId}`
