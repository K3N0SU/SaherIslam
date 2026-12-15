import { useMemo, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Pause, Play, Snail, Volume2 } from 'lucide-react'
import { getVerse, wordAudioByKey, type Verse, type Word } from '../../lib/quran/api'
import { parseTajweed, type TajweedRule } from '../../lib/quran/tajweed'
import { playClip, playVerse, pause, usePlayer } from '../../lib/audio/player'
import { useSettings } from '../../stores/settings'
import { cx } from '../../components/ui'
import type { WordRef } from '../../data/letters'

export function useVerse(key: string | null | undefined) {
  const translationId = useSettings((s) => s.translationId)
  return useQuery({
    queryKey: ['verse', key, translationId],
    queryFn: () => getVerse(key!, translationId),
    enabled: !!key,
    staleTime: Infinity,
  })
}

export const refKey = (r: Pick<WordRef, 'ch' | 'v'>) => `${r.ch}:${r.v}`
export const refAudio = (r: Pick<WordRef, 'ch' | 'v' | 'pos'>) => wordAudioByKey(r.ch, r.v, r.pos)
export const wordAt = (v: Verse | undefined, pos: number): Word | undefined => v?.words.find((w) => w.position === pos && w.char_type_name === 'word')

export function playRef(r: Pick<WordRef, 'ch' | 'v' | 'pos'>, rate = 1, title = '') {
  return playClip(refAudio(r), title || `Word ${r.ch}:${r.v}`, rate)
}

export function QuranWord({ r, big, caption, className, showMeaning = true }: { r: WordRef; big?: boolean; caption?: ReactNode; className?: string; showMeaning?: boolean }) {
  const q = useVerse(refKey(r))
  const w = wordAt(q.data, r.pos)
  const [busy, setBusy] = useState<number | null>(null)
  const go = async (rate: number) => {
    setBusy(rate)
    await playRef(r, rate, w?.transliteration?.text ?? '')
    setBusy(null)
  }
  return (
    <div className={cx('flex items-center gap-3 rounded-2xl border border-line bg-surface p-3', className)}>
      <div className="min-w-0 flex-1">
        <div className={cx('quran leading-[1.9]', big ? 'text-4xl' : 'text-2xl')}>{w?.text_uthmani ?? <span className="inline-block h-8 w-20 animate-pulse rounded bg-surface-2" />}</div>
        <div className="mt-0.5 text-xs text-muted">
          {w?.transliteration?.text && <span className="italic">{w.transliteration.text}</span>}
          {showMeaning && w?.translation?.text && <span> · {w.translation.text}</span>}
          <span className="ml-1 opacity-70">({r.ch}:{r.v})</span>
        </div>
        {(caption || r.note) && <div className="mt-1 text-xs font-medium text-brand">{caption ?? r.note}</div>}
      </div>
      <button onClick={() => go(1)} className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-brand-ink shadow-sm transition active:scale-95" aria-label="Play">
        {busy === 1 ? <Volume2 size={18} className="animate-pulse" /> : <Play size={18} />}
      </button>
      <button onClick={() => go(0.6)} className="grid h-10 w-10 place-items-center rounded-xl bg-brand-soft text-brand transition active:scale-95" aria-label="Play slowly" title="Slow (0.6×)">
        {busy === 0.6 ? <Volume2 size={18} className="animate-pulse" /> : <Snail size={18} />}
      </button>
    </div>
  )
}

export function VersePlay({ verseKey, className }: { verseKey: string; className?: string }) {
  const p = usePlayer()
  const on = p.playing && p.mode === 'chapter' && p.activeVerse === verseKey
  return (
    <button
      onClick={() => (on ? pause() : void playVerse(verseKey))}
      className={cx('inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand-soft px-3 text-sm font-semibold text-brand transition active:scale-95', className)}
    >
      {on ? <Pause size={16} /> : <Play size={16} />} {verseKey}
    </button>
  )
}

export function TajweedFocus({ verse, classes = [], words = [], size = 30, dim }: { verse: Verse; classes?: TajweedRule[]; words?: number[]; size?: number; dim?: boolean }) {
  const tw = useMemo(() => (verse.tajweed ? parseTajweed(verse.tajweed) : null), [verse.tajweed])
  const list = verse.words.filter((w) => w.char_type_name === 'word')
  return (
    <div className="quran tj-on leading-[2.2]" style={{ fontSize: size }}>
      {list.map((w, i) => {
        const segs = tw && tw.length === list.length ? tw[i] : null
        const hit = segs?.some((s) => s.rule && classes.includes(s.rule)) || words.includes(w.position)
        return (
          <span key={w.id} className={cx('mx-0.5 inline-block rounded-lg px-0.5 transition', words.includes(w.position) && 'bg-gold-soft', dim && !hit && 'opacity-40')}>
            {segs ? segs.map((s, j) => <span key={j} className={s.rule && classes.includes(s.rule) ? `tj-${s.rule} underline decoration-2 underline-offset-8` : undefined}>{s.text}</span>) : w.text_uthmani}{' '}
          </span>
        )
      })}
    </div>
  )
}

export function Shimmer({ className }: { className?: string }) {
  return <div className={cx('animate-pulse rounded-xl bg-surface-2', className)} />
}

export function shuffle<T>(a: T[]): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

export const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]

export const soft = (hex: string, pct = 14) => `color-mix(in srgb, ${hex} ${pct}%, transparent)`
