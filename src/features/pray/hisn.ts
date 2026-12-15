import { useQuery } from '@tanstack/react-query'

export interface HisnItem { ID: number; ARABIC_TEXT: string; LANGUAGE_ARABIC_TRANSLATED_TEXT: string; TRANSLATED_TEXT: string; REPEAT: number; AUDIO: string }
export interface HisnChapter { id: number; title: string; items: HisnItem[] }

export async function getHisnChapter(id: number): Promise<HisnChapter> {
  const r = await fetch(`https://www.hisnmuslim.com/api/en/${id}.json`)
  if (!r.ok) throw new Error(`Hisn al-Muslim request failed (${r.status})`)
  const j = JSON.parse((await r.text()).replace(/^﻿/, '')) as Record<string, HisnItem[]>
  const [title, items] = Object.entries(j)[0]
  return { id, title, items: items.map((i) => ({ ...i, AUDIO: i.AUDIO?.replace(/^http:\/\//, 'https://') })) }
}

export const useHisn = (id: number | null) =>
  useQuery({ queryKey: ['hisn', id], queryFn: () => getHisnChapter(id!), enabled: id != null, staleTime: Infinity })

export function hisnCore(s: string) {
  const m = s.match(/\(\(([\s\S]*?)\)\)/)
  return (m ? m[1] : s.replace(/^\s*\(+/, '').replace(/\)+\.?\s*$/, '')).trim()
}

export function takbirFrom(items: HisnItem[] | undefined) {
  const a = items?.find((i) => i.ID === 31)?.ARABIC_TEXT
  const m = '[ً-ْ]*'
  return a?.match(new RegExp(`ال${m}ل${m}ه${m}\\s+أ${m}ك${m}ب${m}ر${m}`))?.[0] ?? null
}
