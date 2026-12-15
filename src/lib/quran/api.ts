const API = 'https://api.quran.com/api/v4'
const QDC = 'https://api.qurancdn.com/api/qdc'
export const WBW_AUDIO = 'https://audio.qurancdn.com/'

async function get<T>(url: string): Promise<T> {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`Request failed (${r.status})`)
  return r.json() as Promise<T>
}

export interface Chapter {
  id: number
  revelation_place: 'makkah' | 'madinah'
  revelation_order: number
  bismillah_pre: boolean
  name_simple: string
  name_complex: string
  name_arabic: string
  verses_count: number
  pages: [number, number]
  translated_name: { name: string }
}

export interface Word {
  id: number
  position: number
  audio_url: string | null
  char_type_name: 'word' | 'end' | 'pause' | 'sajdah' | 'rub-el-hizb'
  text_uthmani: string
  page_number: number
  line_number: number
  translation?: { text: string }
  transliteration?: { text: string | null }
}

export interface Verse {
  id: number
  verse_number: number
  verse_key: string
  juz_number: number
  hizb_number: number
  page_number: number
  sajdah_number: number | null
  text_uthmani: string
  words: Word[]
  translations?: { id: number; resource_id: number; text: string }[]
  tajweed?: string
}

export interface Segment { from: number; to: number; word: number }
export interface VerseTiming { verse_key: string; timestamp_from: number; timestamp_to: number; segments: Segment[] }
export interface ChapterAudio { audio_url: string; duration: number; verse_timings: VerseTiming[] }

let chaptersCache: Promise<Chapter[]> | null = null
export function getChapters() {
  chaptersCache ??= get<{ chapters: Chapter[] }>(`${API}/chapters?language=en`).then((d) => d.chapters).catch((e) => { chaptersCache = null; throw e })
  return chaptersCache
}

const verseQs = (translationId?: number) =>
  `words=true&word_fields=text_uthmani&fields=text_uthmani&per_page=300${translationId ? `&translations=${translationId}` : ''}`

async function attachTajweed(verses: Verse[], q: string) {
  try {
    const t = await get<{ verses: { verse_key: string; text_uthmani_tajweed: string }[] }>(`${API}/quran/verses/uthmani_tajweed?${q}`)
    const m = new Map(t.verses.map((v) => [v.verse_key, v.text_uthmani_tajweed]))
    verses.forEach((v) => (v.tajweed = m.get(v.verse_key)))
  } catch {}
  return verses
}

export async function getChapterVerses(chapter: number, translationId?: number) {
  const d = await get<{ verses: Verse[] }>(`${API}/verses/by_chapter/${chapter}?${verseQs(translationId)}`)
  return attachTajweed(d.verses, `chapter_number=${chapter}`)
}
export async function getPageVerses(page: number, translationId?: number) {
  const d = await get<{ verses: Verse[] }>(`${API}/verses/by_page/${page}?${verseQs(translationId)}`)
  return attachTajweed(d.verses, `page_number=${page}`)
}
export async function getJuzVerses(juz: number, translationId?: number) {
  const d = await get<{ verses: Verse[] }>(`${API}/verses/by_juz/${juz}?${verseQs(translationId)}`)
  return attachTajweed(d.verses, `juz_number=${juz}`)
}
export async function getVerse(key: string, translationId?: number) {
  const d = await get<{ verse: Verse }>(`${API}/verses/by_key/${key}?${verseQs(translationId)}`)
  const [v] = await attachTajweed([d.verse], `verse_key=${key}`)
  return v
}
export async function getRandomVerse(translationId = 20) {
  const d = await get<{ verse: Verse }>(`${API}/verses/random?${verseQs(translationId)}`)
  const [v] = await attachTajweed([d.verse], `verse_key=${d.verse.verse_key}`)
  return v
}

export async function getChapterAudio(reciterId: number, chapter: number): Promise<ChapterAudio> {
  const d = await get<{ audio_files: { audio_url: string; duration: number; verse_timings: { verse_key: string; timestamp_from: number; timestamp_to: number; segments: number[][] }[] }[] }>(
    `${QDC}/audio/reciters/${reciterId}/audio_files?chapter=${chapter}&segments=true`,
  )
  const f = d.audio_files[0]
  return {
    audio_url: f.audio_url,
    duration: f.duration,
    verse_timings: f.verse_timings.map((t) => ({
      verse_key: t.verse_key,
      timestamp_from: t.timestamp_from,
      timestamp_to: t.timestamp_to,
      segments: (t.segments ?? []).filter((s) => s.length >= 3).map(([word, from, to]) => ({ word, from, to })),
    })),
  }
}

export const wordAudio = (w: Pick<Word, 'audio_url'>) => (w.audio_url ? WBW_AUDIO + w.audio_url : null)
export const wordAudioByKey = (chapter: number, verse: number, pos: number) =>
  `${WBW_AUDIO}wbw/${String(chapter).padStart(3, '0')}_${String(verse).padStart(3, '0')}_${String(pos).padStart(3, '0')}.mp3`

export interface Reciter { id: number; name: string; style: string; teaching?: boolean; kids?: boolean }
export const RECITERS: Reciter[] = [
  { id: 7, name: 'Mishary Rashid Alafasy', style: 'Murattal' },
  { id: 12, name: 'Mahmoud Khalil Al-Husary', style: 'Muallim (teaching, slow & clear)', teaching: true },
  { id: 6, name: 'Mahmoud Khalil Al-Husary', style: 'Murattal' },
  { id: 168, name: 'Mohamed Siddiq al-Minshawi', style: 'Kids repeat (with children)', kids: true },
  { id: 9, name: 'Mohamed Siddiq al-Minshawi', style: 'Murattal' },
  { id: 2, name: 'AbdulBaset AbdulSamad', style: 'Murattal' },
  { id: 1, name: 'AbdulBaset AbdulSamad', style: 'Mujawwad' },
  { id: 3, name: 'Abdur-Rahman as-Sudais', style: 'Murattal' },
  { id: 10, name: "Sa'ud ash-Shuraim", style: 'Murattal' },
  { id: 4, name: 'Abu Bakr al-Shatri', style: 'Murattal' },
  { id: 5, name: 'Hani ar-Rifai', style: 'Murattal' },
  { id: 97, name: 'Yasser Ad-Dussary', style: 'Murattal' },
  { id: 161, name: 'Khalifah Al-Tunaiji', style: 'Murattal' },
]

export interface Translation { id: number; name: string; author_name: string; language_name: string }
export async function getTranslations() {
  const d = await get<{ translations: Translation[] }>(`${API}/resources/translations`)
  return d.translations.sort((a, b) => a.language_name.localeCompare(b.language_name) || a.name.localeCompare(b.name))
}

export const TAFSIRS = [
  { id: 169, name: 'Ibn Kathir (Abridged, English)' },
  { id: 168, name: "Ma'arif al-Qur'an (English)" },
  { id: 817, name: 'Tazkirul Quran (English)' },
  { id: 16, name: 'Tafsir Muyassar (Arabic)' },
  { id: 14, name: 'Tafsir Ibn Kathir (Arabic)' },
]
export async function getTafsir(tafsirId: number, verseKey: string) {
  const d = await get<{ tafsir: { text: string; resource_name: string } }>(`${API}/tafsirs/${tafsirId}/by_ayah/${verseKey}`)
  return d.tafsir
}

export interface SearchHit { verse_key: string; text: string; translations?: { text: string; name: string }[] }
export async function searchQuran(q: string, page = 1) {
  const d = await get<{ search: { total_results: number; total_pages: number; results: SearchHit[] } }>(
    `${API}/search?q=${encodeURIComponent(q)}&size=20&page=${page}&language=en`,
  )
  return d.search
}

export const stripHtml = (s: string) => s.replace(/<sup[^>]*>.*?<\/sup>/g, '').replace(/<[^>]+>/g, '')
export const parseKey = (k: string) => { const [c, v] = k.split(':').map(Number); return { chapter: c, verse: v } }
export const toArabicNum = (n: number) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d])

export const JUZ_START = [
  '1:1', '2:142', '2:253', '3:93', '4:24', '4:148', '5:82', '6:111', '7:88', '8:41', '9:93', '11:6', '12:53', '15:1', '17:1',
  '18:75', '21:1', '23:1', '25:21', '27:56', '29:46', '33:31', '36:28', '39:32', '41:47', '46:1', '51:31', '58:1', '67:1', '78:1',
]
export const TOTAL_AYAHS = 6236
export const TOTAL_PAGES = 604
