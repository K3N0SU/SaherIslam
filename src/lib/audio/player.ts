import { create } from 'zustand'
import { getChapterAudio, type ChapterAudio } from '../quran/api'
import { useSettings } from '../../stores/settings'

interface PlayerState {
  mode: 'idle' | 'chapter' | 'clip'
  title: string
  subtitle: string
  playing: boolean
  loading: boolean
  chapter: number | null
  reciterId: number | null
  activeVerse: string | null
  activeWord: number | null
  range: { from: number; to: number } | null
  loopRange: boolean
  verseRepeat: number
  error: string | null
}

export const usePlayer = create<PlayerState>(() => ({
  mode: 'idle', title: '', subtitle: '', playing: false, loading: false, chapter: null, reciterId: null,
  activeVerse: null, activeWord: null, range: null, loopRange: false, verseRepeat: 1, error: null,
}))

const audio = typeof Audio !== 'undefined' ? new Audio() : (null as unknown as HTMLAudioElement)
const clip = typeof Audio !== 'undefined' ? new Audio() : (null as unknown as HTMLAudioElement)
let data: ChapterAudio | null = null
let repeatsDone = 0
let raf = 0
let clipResolve: (() => void) | null = null

if (audio) {
  audio.preload = 'auto'
  audio.addEventListener('play', () => { usePlayer.setState({ playing: true }); loop() })
  audio.addEventListener('pause', () => usePlayer.setState({ playing: false }))
  audio.addEventListener('waiting', () => usePlayer.setState({ loading: true }))
  audio.addEventListener('playing', () => usePlayer.setState({ loading: false }))
  audio.addEventListener('ended', () => usePlayer.setState({ playing: false, activeWord: null }))
  audio.addEventListener('error', () => usePlayer.setState({ error: 'Could not load audio. Check your connection.', loading: false, playing: false }))
  clip.addEventListener('ended', () => { usePlayer.setState((s) => (s.mode === 'clip' ? { playing: false } : {})); clipResolve?.(); clipResolve = null })
  clip.addEventListener('error', () => { clipResolve?.(); clipResolve = null })
}

function verseNum(key: string) { return Number(key.split(':')[1]) }

function loop() {
  cancelAnimationFrame(raf)
  const tick = () => {
    if (!data || audio.paused) return
    const ms = audio.currentTime * 1000
    const s = usePlayer.getState()
    const vt = data.verse_timings.find((t) => ms >= t.timestamp_from && ms < t.timestamp_to)
    if (vt) {
      const seg = vt.segments.find((g) => ms >= g.from && ms < g.to)
      if (s.activeVerse && s.activeVerse !== vt.verse_key) {
        const prev = data.verse_timings.find((t) => t.verse_key === s.activeVerse)
        if (prev && s.verseRepeat > 1 && repeatsDone < s.verseRepeat - 1) {
          repeatsDone++
          audio.currentTime = prev.timestamp_from / 1000
          raf = requestAnimationFrame(tick)
          return
        }
        repeatsDone = 0
        if (s.range && verseNum(vt.verse_key) > s.range.to) {
          if (s.loopRange) {
            const start = data.verse_timings.find((t) => verseNum(t.verse_key) === s.range!.from)
            if (start) audio.currentTime = start.timestamp_from / 1000
          } else {
            audio.pause()
            usePlayer.setState({ activeWord: null })
            return
          }
        }
      }
      if (vt.verse_key !== s.activeVerse || (seg?.word ?? null) !== s.activeWord) {
        usePlayer.setState({ activeVerse: vt.verse_key, activeWord: seg?.word ?? null })
      }
    }
    raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
}

export async function playChapter(chapter: number, opts: { from?: number; to?: number; title?: string; loop?: boolean; reciterId?: number } = {}) {
  const st = useSettings.getState()
  const reciterId = opts.reciterId ?? st.reciterId
  clip.pause()
  usePlayer.setState({ mode: 'chapter', loading: true, error: null, chapter, reciterId, title: opts.title ?? `Surah ${chapter}`, subtitle: '', range: opts.from ? { from: opts.from, to: opts.to ?? opts.from } : null, loopRange: !!opts.loop, verseRepeat: st.repeatCount })
  try {
    const s = usePlayer.getState()
    if (!data || s.chapter !== chapter || audio.dataset.reciter !== String(reciterId) || audio.dataset.chapter !== String(chapter)) {
      data = await getChapterAudio(reciterId, chapter)
      audio.src = data.audio_url
      audio.dataset.reciter = String(reciterId)
      audio.dataset.chapter = String(chapter)
    }
    const start = opts.from ? data.verse_timings.find((t) => verseNum(t.verse_key) === opts.from) : null
    audio.playbackRate = st.playbackRate
    repeatsDone = 0
    usePlayer.setState({ activeVerse: start?.verse_key ?? null })
    if (start) {
      await new Promise<void>((res) => { if (audio.readyState >= 1) res(); else audio.addEventListener('loadedmetadata', () => res(), { once: true }) })
      audio.currentTime = start.timestamp_from / 1000
    } else audio.currentTime = 0
    await audio.play()
  } catch (e) {
    usePlayer.setState({ error: (e as Error).message, loading: false })
  }
}

export function playVerse(key: string, title?: string) {
  const [c, v] = key.split(':').map(Number)
  return playChapter(c, { from: v, to: v, title: title ?? `Ayah ${key}` })
}

export function playClip(url: string, title = '', rate = 1): Promise<void> {
  audio.pause()
  clipResolve?.()
  usePlayer.setState({ mode: 'clip', title, playing: true, error: null })
  clip.src = url
  clip.playbackRate = rate
  return new Promise((res) => {
    clipResolve = res
    clip.play().catch(() => { usePlayer.setState({ playing: false }); res() })
  })
}

export const pause = () => { audio.pause(); clip.pause(); usePlayer.setState({ playing: false }) }
export const resume = () => { const s = usePlayer.getState(); if (s.mode === 'chapter') void audio.play(); else if (s.mode === 'clip') void clip.play() }
export const stop = () => { pause(); usePlayer.setState({ mode: 'idle', activeVerse: null, activeWord: null, range: null }) }
export const setRate = (r: number) => { audio.playbackRate = r; useSettings.getState().set({ playbackRate: r }) }
export const setRepeat = (n: number) => { usePlayer.setState({ verseRepeat: n }); useSettings.getState().set({ repeatCount: n }) }
export const setLoop = (v: boolean) => usePlayer.setState({ loopRange: v })
export function skipVerse(dir: 1 | -1) {
  const s = usePlayer.getState()
  if (!data || !s.activeVerse) return
  const i = data.verse_timings.findIndex((t) => t.verse_key === s.activeVerse)
  const t = data.verse_timings[i + dir]
  if (t) { repeatsDone = 0; audio.currentTime = t.timestamp_from / 1000; usePlayer.setState({ activeVerse: t.verse_key }) }
}
export const currentChapterAudio = () => data
export const progress = () => (audio && audio.duration ? audio.currentTime / audio.duration : 0)
