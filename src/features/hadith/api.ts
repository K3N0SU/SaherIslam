import { HADITH_META } from '../../data/hadithBooks'

export const HADITH_CDN = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1'

export interface Grade { name: string; grade: string }
export interface Hadith {
  hadithnumber: number
  arabicnumber: number | string
  text: string
  grades: Grade[]
  reference?: { book: number; hadith: number }
}
export interface SectionResponse {
  metadata: { name: string; section: Record<string, string>; section_detail: Record<string, { hadithnumber_first: number; hadithnumber_last: number }> }
  hadiths: Hadith[]
}

export interface BookInfo {
  id: string
  name: string
  short: string
  arabic: string
  author: string
  desc: string
  color: 'brand' | 'gold' | 'blue' | 'purple' | 'rose' | 'teal'
  sahihCollection?: boolean
}

export const BOOKS: BookInfo[] = [
  { id: 'bukhari', name: 'Sahih al-Bukhari', short: 'Bukhari', arabic: 'صحيح البخاري', author: 'Imam al-Bukhari (d. 256 AH)', desc: 'The most authenticated collection, compiled over 16 years with the strictest conditions.', color: 'brand', sahihCollection: true },
  { id: 'muslim', name: 'Sahih Muslim', short: 'Muslim', arabic: 'صحيح مسلم', author: 'Imam Muslim (d. 261 AH)', desc: 'The second of the two Sahih collections, praised for its careful arrangement of chains.', color: 'teal', sahihCollection: true },
  { id: 'abudawud', name: 'Sunan Abi Dawud', short: 'Abu Dawud', arabic: 'سنن أبي داود', author: 'Imam Abu Dawud (d. 275 AH)', desc: 'Focused on the hadith of rulings (fiqh); a core reference for jurists.', color: 'blue' },
  { id: 'tirmidhi', name: "Jami' at-Tirmidhi", short: 'Tirmidhi', arabic: 'جامع الترمذي', author: 'Imam at-Tirmidhi (d. 279 AH)', desc: 'Notes the grading of each hadith and the positions of the early scholars.', color: 'purple' },
  { id: 'nasai', name: "Sunan an-Nasa'i", short: "Nasa'i", arabic: 'سنن النسائي', author: "Imam an-Nasa'i (d. 303 AH)", desc: 'Known for its rigour; considered the strongest of the Sunan after the two Sahihs.', color: 'rose' },
  { id: 'ibnmajah', name: 'Sunan Ibn Majah', short: 'Ibn Majah', arabic: 'سنن ابن ماجه', author: 'Imam Ibn Majah (d. 273 AH)', desc: 'The sixth of the six canonical books, with many narrations not found elsewhere.', color: 'gold' },
  { id: 'malik', name: "Muwatta' Malik", short: 'Muwatta', arabic: 'موطأ مالك', author: 'Imam Malik (d. 179 AH)', desc: 'One of the earliest written collections, combining hadith with the practice of Madinah.', color: 'teal' },
  { id: 'nawawi', name: 'Forty Hadith of an-Nawawi', short: 'Nawawi 40', arabic: 'الأربعون النووية', author: 'Imam an-Nawawi (d. 676 AH)', desc: 'Foundational hadith that summarise the core of the religion. Ideal for memorising.', color: 'gold' },
  { id: 'qudsi', name: 'Forty Hadith Qudsi', short: 'Qudsi 40', arabic: 'الأحاديث القدسية', author: 'Compiled selection', desc: 'Narrations in which the Prophet ﷺ relates words from Allah, beyond the Quran.', color: 'purple' },
  { id: 'dehlawi', name: 'Forty Hadith of Shah Waliullah', short: 'Dehlawi 40', arabic: 'أربعون الدهلوي', author: 'Shah Waliullah Dehlawi (d. 1176 AH)', desc: 'A short, concise forty on character and wisdom.', color: 'blue' },
]

export const bookInfo = (id?: string) => BOOKS.find((b) => b.id === id)
export const bookMeta = (id?: string) => (id ? HADITH_META[id] : undefined)

export function sectionOf(book: string, n: number) {
  const m = HADITH_META[book]
  if (!m) return null
  return m.sections.find(([, , a, b]) => n >= a && n <= b)?.[0] ?? null
}

async function getJson<T>(path: string): Promise<T> {
  const r = await fetch(`${HADITH_CDN}/${path}`)
  if (!r.ok) throw new Error(`Hadith request failed (${r.status})`)
  return r.json() as Promise<T>
}

export const getSection = (lang: 'eng' | 'ara', book: string, section: number | string) =>
  getJson<SectionResponse>(`editions/${lang}-${book}/sections/${section}.min.json`)

export const getHadith = (lang: 'eng' | 'ara', book: string, n: number) =>
  getJson<SectionResponse>(`editions/${lang}-${book}/${n}.min.json`).then((r) => r.hadiths[0] ?? null)

export function refLabel(book: string, h: Pick<Hadith, 'hadithnumber' | 'arabicnumber'>) {
  const info = bookInfo(book)
  const n = h.arabicnumber && Number(h.arabicnumber) > 0 ? String(h.arabicnumber).replace(/\.0*(\d+)$/, (_, s) => String.fromCharCode(96 + Number(s))) : h.hadithnumber
  return `${info?.name ?? book} ${n}`
}

export type GradeTone = 'sahih' | 'hasan' | 'daif' | 'other'
export function gradeTone(g: string): GradeTone {
  const s = g.toLowerCase()
  if (/(da.?if|daeef|munkar|mawdu|fabricat|shadh|very weak|weak)/.test(s)) return 'daif'
  if (/sahih|authentic/.test(s)) return 'sahih'
  if (/hasan|good/.test(s)) return 'hasan'
  return 'other'
}
export const GRADE_CLASS: Record<GradeTone, string> = {
  sahih: 'bg-ok/15 text-ok border-ok/30',
  hasan: 'bg-gold-soft text-gold border-gold/30',
  daif: 'bg-danger/10 text-danger border-danger/30',
  other: 'bg-surface-2 text-muted border-line',
}

export function dayIndex(d = new Date()) {
  return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 864e5)
}
