import { getChapterAudio, getChapterVerses } from '../quran/api'
import { parseTajweed } from '../quran/tajweed'
import { transcribe } from './client'
import { alignWords, type ExpectedWord, type HypWord } from './align'
import { analyze, type WordMeta } from './analyze'
import { hasHarakat } from './normalize'
import type { Strictness } from '../firebase/data'

const API = 'https://api.quran.com/api/v4'
const SR = 16000
const pcmCache = new Map<string, Float32Array>()

async function chapterPcm(url: string) {
  if (pcmCache.has(url)) return pcmCache.get(url)!
  const buf = await (await fetch(url)).arrayBuffer()
  const tmp = new AudioContext()
  const dec = await tmp.decodeAudioData(buf)
  void tmp.close()
  const off = new OfflineAudioContext(1, Math.ceil(dec.duration * SR), SR)
  const s = off.createBufferSource()
  s.buffer = dec
  s.connect(off.destination)
  s.start()
  const pcm = (await off.startRendering()).getChannelData(0)
  pcmCache.set(url, pcm)
  return pcm
}

async function imlaei(ch: number) {
  const j = (await (await fetch(`${API}/verses/by_chapter/${ch}?words=true&word_fields=text_imlaei&per_page=300`)).json()) as { verses: { verse_key: string; words: { position: number; char_type_name: string; text_imlaei: string }[] }[] }
  const m = new Map<string, string>()
  for (const v of j.verses) for (const w of v.words) if (w.char_type_name === 'word') m.set(`${v.verse_key}:${w.position}`, w.text_imlaei)
  return m
}

export type Mutation = 'none' | 'drop' | 'swap-verse' | 'noise' | 'fast' | 'short-madd'

export interface CaseResult {
  verse: string
  heard: string
  accuracy: number
  stars: number
  mistakes: string[]
  expectedFlag?: string
  caught?: boolean
  ms: number
}

export async function runCase(o: { reciter: number; chapter: number; verses?: number[]; level?: Strictness; mutate?: Mutation; timingReciter?: number }) {
  const level = o.level ?? 'intermediate'
  const [verses, audio, im, ref] = await Promise.all([
    getChapterVerses(o.chapter),
    getChapterAudio(o.reciter, o.chapter),
    imlaei(o.chapter),
    getChapterAudio(o.timingReciter ?? 12, o.chapter),
  ])
  const pcm = await chapterPcm(audio.audio_url)
  const meta: Record<string, WordMeta> = {}
  for (const v of verses) {
    const tw = v.tajweed ? parseTajweed(v.tajweed) : []
    v.words.filter((w) => w.char_type_name === 'word').forEach((w, i) => {
      meta[`${v.verse_key}:${w.position}`] = { rules: [...new Set((tw[i] ?? []).map((s) => s.rule).filter(Boolean))] as WordMeta['rules'] }
    })
  }
  for (const t of ref.verse_timings) for (const s of t.segments) { const k = `${t.verse_key}:${s.word}`; if (meta[k]) meta[k].qariMs = s.to - s.from }

  const out: CaseResult[] = []
  const list = verses.filter((v) => !o.verses || o.verses.includes(v.verse_number))
  for (const v of list) {
    const t = audio.verse_timings.find((x) => x.verse_key === v.verse_key)
    if (!t) continue
    let clip = pcm.slice(Math.floor((t.timestamp_from / 1000) * SR), Math.ceil((t.timestamp_to / 1000) * SR))
    const words = v.words.filter((w) => w.char_type_name === 'word')
    let expectedFlag: string | undefined
    let target = v
    if (o.mutate === 'drop' && words.length >= 3 && t.segments.length >= 3) {
      const seg = t.segments[Math.floor(t.segments.length / 2)]
      const a = Math.floor(((seg.from - t.timestamp_from) / 1000) * SR), b = Math.ceil(((seg.to - t.timestamp_from) / 1000) * SR)
      const c = new Float32Array(clip.length - (b - a)); c.set(clip.slice(0, a)); c.set(clip.slice(b), a); clip = c
      expectedFlag = `${v.verse_key}:${seg.word}`
    } else if (o.mutate === 'swap-verse') {
      const next = verses.find((x) => x.verse_number === v.verse_number + 1)
      if (!next) continue
      target = next
      expectedFlag = 'low-score'
    } else if (o.mutate === 'noise') {
      const c = new Float32Array(clip.length)
      for (let i = 0; i < clip.length; i++) c[i] = clip[i] + (Math.random() * 2 - 1) * 0.04 + Math.sin(i / 7) * 0.02
      clip = c
    } else if (o.mutate === 'short-madd') {
      const longMadd = words.find((w) => meta[`${v.verse_key}:${w.position}`]?.rules.some((r) => r === 'madda_obligatory' || r === 'madda_necessary'))
      const seg = longMadd && t.segments.find((s) => s.word === longMadd.position)
      if (!longMadd || !seg) continue
      const a = Math.floor(((seg.from - t.timestamp_from) / 1000) * SR), b = Math.ceil(((seg.to - t.timestamp_from) / 1000) * SR)
      const cutA = a + Math.floor((b - a) * 0.2), cutB = b - Math.floor((b - a) * 0.2)
      const c = new Float32Array(clip.length - (cutB - cutA)); c.set(clip.slice(0, cutA)); c.set(clip.slice(cutB), cutA); clip = c
      expectedFlag = `madd:${v.verse_key}:${longMadd.position}`
    } else if (o.mutate === 'fast') {
      const f = 1.25, c = new Float32Array(Math.floor(clip.length / f))
      for (let i = 0; i < c.length; i++) c[i] = clip[Math.floor(i * f)]
      clip = c
    }
    const t0 = performance.now()
    const res = await transcribe(clip.slice(), true)
    const heard: HypWord[] = res.chunks.length
      ? res.chunks.map((c) => ({ text: c.text.trim(), start: c.timestamp[0], end: c.timestamp[1] ?? undefined })).filter((w) => w.text)
      : res.text.split(/\s+/).filter(Boolean).map((text) => ({ text }))
    const expected: ExpectedWord[] = target.words.filter((w) => w.char_type_name === 'word').map((w) => {
      const key = `${target.verse_key}:${w.position}`
      const i2 = im.get(key)
      return { key, text: w.text_uthmani, forms: i2 ? [w.text_uthmani, i2] : [w.text_uthmani] }
    })
    const r = analyze(alignWords(expected, heard), level, meta, { hypHasHarakat: hasHarakat(res.text), audioSec: clip.length / 16000 })
    const caught = expectedFlag === 'low-score' ? r.stars <= 1 : expectedFlag?.startsWith('madd:') ? r.mistakes.some((m) => m.kind === 'madd-short' && m.wordKey === expectedFlag.slice(5)) : expectedFlag ? r.mistakes.some((m) => m.wordKey === expectedFlag && (m.kind === 'missed' || m.kind === 'wrong-word')) : undefined
    out.push({ verse: v.verse_key, heard: res.text, accuracy: Math.round(r.accuracy * 100) / 100, stars: r.stars, mistakes: r.mistakes.map((m) => `${m.kind}:${m.wordKey ?? m.heard ?? ''}`), expectedFlag, caught, ms: Math.round(performance.now() - t0) })
  }
  return out
}

export function summary(rs: CaseResult[]) {
  const n = rs.length
  return {
    n,
    perfect: rs.filter((r) => r.stars === 3).length,
    avgAcc: Math.round((rs.reduce((s, r) => s + r.accuracy, 0) / Math.max(1, n)) * 100) / 100,
    caught: rs.filter((r) => r.caught).length,
    falseFlags: rs.filter((r) => !r.expectedFlag && r.mistakes.length).map((r) => `${r.verse}: ${r.mistakes.join(', ')} | heard: ${r.heard}`),
    missedCatches: rs.filter((r) => r.expectedFlag && !r.caught).map((r) => `${r.verse} wanted ${r.expectedFlag} got ${r.mistakes.join(', ')} | heard: ${r.heard}`),
    avgMs: Math.round(rs.reduce((s, r) => s + r.ms, 0) / Math.max(1, n)),
  }
}
