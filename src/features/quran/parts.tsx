import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getChapters, getVerse, type Chapter } from '../../lib/quran/api'
import { AyahText } from '../../components/AyahText'
import { cx } from '../../components/ui'
import { track } from '../../lib/track'

export function useChapters() {
  return useQuery({ queryKey: ['chapters'], queryFn: getChapters, staleTime: Infinity })
}

export interface LastRead { chapter: number; verse: number; page?: number; name?: string; ts: number }
export interface Bookmark { key: string; note: string; color: BookmarkColor; ts: number }
export type BookmarkColor = 'gold' | 'emerald' | 'sky' | 'rose' | 'violet'
export const BOOKMARK_COLORS: { id: BookmarkColor; label: string; cls: string; dot: string }[] = [
  { id: 'gold', label: 'Gold', cls: 'text-amber-500', dot: 'bg-amber-500' },
  { id: 'emerald', label: 'Emerald', cls: 'text-emerald-500', dot: 'bg-emerald-500' },
  { id: 'sky', label: 'Sky', cls: 'text-sky-500', dot: 'bg-sky-500' },
  { id: 'rose', label: 'Rose', cls: 'text-rose-500', dot: 'bg-rose-500' },
  { id: 'violet', label: 'Violet', cls: 'text-violet-500', dot: 'bg-violet-500' },
]
export const colorOf = (c: BookmarkColor) => BOOKMARK_COLORS.find((x) => x.id === c) ?? BOOKMARK_COLORS[0]

export const placeLabel = (c: Pick<Chapter, 'revelation_place'>) => (c.revelation_place === 'makkah' ? 'Makki' : 'Madani')

export function Star8({ size = 40, className, children }: { size?: number; className?: string; children?: ReactNode }) {
  return (
    <span className={cx('relative inline-grid shrink-0 place-items-center', className)} style={{ width: size, height: size }}>
      <svg viewBox="0 0 40 40" width={size} height={size} className="absolute inset-0" aria-hidden>
        <g fill="color-mix(in srgb, var(--gold) 14%, transparent)" stroke="var(--gold)" strokeWidth="1.4" strokeLinejoin="round">
          <rect x="8" y="8" width="24" height="24" rx="2" />
          <rect x="8" y="8" width="24" height="24" rx="2" transform="rotate(45 20 20)" />
        </g>
      </svg>
      <span className="relative text-xs font-bold tabular-nums">{children}</span>
    </span>
  )
}

function Corner({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cx('pointer-events-none absolute h-10 w-10 sm:h-12 sm:w-12', className)} aria-hidden>
      <g fill="none" stroke="var(--gold)" strokeWidth="1.5" strokeLinecap="round">
        <path d="M4 44V14Q4 4 14 4h30" />
        <path d="M10 44V18q0-8 8-8h26" opacity=".55" />
        <path d="M4 4l10 10M14 4v10H4" opacity=".8" />
      </g>
      <circle cx="18" cy="18" r="2.4" fill="var(--gold)" />
    </svg>
  )
}

export function OrnateFrame({ children, className, inner }: { children: ReactNode; className?: string; inner?: string }) {
  return (
    <div className={cx('relative rounded-3xl border border-gold/40 bg-surface p-1.5 shadow-sm', className)}>
      <div className={cx('relative overflow-hidden rounded-[1.2rem] border border-gold/25', inner)}>
        <Corner className="left-1 top-1" />
        <Corner className="right-1 top-1 rotate-90" />
        <Corner className="bottom-1 right-1 rotate-180" />
        <Corner className="bottom-1 left-1 -rotate-90" />
        {children}
      </div>
    </div>
  )
}

export function Flourish({ className }: { className?: string }) {
  return (
    <div className={cx('flex items-center gap-3 text-gold', className)} aria-hidden>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/60" />
      <svg viewBox="0 0 20 20" className="h-4 w-4"><path d="M10 0l2.6 7.4L20 10l-7.4 2.6L10 20l-2.6-7.4L0 10l7.4-2.6z" fill="currentColor" /></svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/60" />
    </div>
  )
}

export function Bismillah({ size }: { size?: number }) {
  const q = useQuery({ queryKey: ['verse', '1:1', 0], queryFn: () => getVerse('1:1'), staleTime: Infinity })
  if (!q.data) return <div className="h-12" />
  return (
    <div className="text-center">
      <AyahText verse={q.data} showEnd={false} wbw={false} size={size} className="text-center" />
    </div>
  )
}

export function SurahHeader({ chapter, children, compact }: { chapter: Chapter; children?: ReactNode; compact?: boolean }) {
  return (
    <OrnateFrame inner="pattern-bg">
      <div className={cx('relative px-6 text-center', compact ? 'py-4' : 'py-7 sm:py-9')}>
        <div className="mb-1 flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[.2em] text-gold">
          <span>{placeLabel(chapter)}</span>
          <span>•</span>
          <span>{chapter.verses_count} ayahs</span>
        </div>
        <div className={cx('arabic font-bold leading-snug text-ink', compact ? 'text-3xl' : 'text-4xl sm:text-5xl')}>سورة {chapter.name_arabic}</div>
        <div className="mt-1 text-lg font-bold">{chapter.id}. {chapter.name_simple}</div>
        <div className="text-sm text-muted">{chapter.translated_name.name}</div>
        {children && <div className="mt-4">{children}</div>}
      </div>
    </OrnateFrame>
  )
}

const CONFETTI_COLORS = ['var(--gold)', 'var(--brand)', '#f59e0b', '#10b981', '#38bdf8', '#f472b6']

export function Confetti({ fire, count = 70 }: { fire: number; count?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const host = ref.current
    if (!fire || !host) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const pieces: HTMLElement[] = []
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span')
      const s = 6 + Math.random() * 6
      el.style.cssText = `position:absolute;left:50%;top:40%;width:${s}px;height:${s * (Math.random() > 0.5 ? 1 : 0.45)}px;background:${CONFETTI_COLORS[i % CONFETTI_COLORS.length]};border-radius:${Math.random() > 0.6 ? '50%' : '2px'};`
      host.appendChild(el)
      pieces.push(el)
      const ang = Math.random() * Math.PI * 2
      const dist = 120 + Math.random() * 260
      const dx = Math.cos(ang) * dist
      const dy = Math.sin(ang) * dist - 160
      el.animate(
        [
          { transform: 'translate(-50%,-50%) rotate(0deg)', opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${Math.random() * 540}deg)`, opacity: 1, offset: 0.55 },
          { transform: `translate(calc(-50% + ${dx * 1.2}px), calc(-50% + ${dy + 420}px)) rotate(${Math.random() * 900}deg)`, opacity: 0 },
        ],
        { duration: 1600 + Math.random() * 900, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' },
      )
    }
    const t = setTimeout(() => pieces.forEach((p) => p.remove()), 2800)
    return () => { clearTimeout(t); pieces.forEach((p) => p.remove()) }
  }, [fire, count])
  return <div ref={ref} className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden />
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export function useDebounced<T>(value: T, ms = 350) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms, setV])
  return v
}

export function sanitizeHtml(html: string) {
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html')
    doc.querySelectorAll('script,style,iframe,object,embed,link,meta').forEach((n) => n.remove())
    doc.querySelectorAll('*').forEach((el) => {
      for (const a of Array.from(el.attributes)) {
        if (/^on/i.test(a.name) || (a.name === 'href' && /^\s*javascript:/i.test(a.value)) || a.name === 'style') el.removeAttribute(a.name)
      }
    })
    return doc.body.innerHTML
  } catch {
    return html.replace(/<[^>]+>/g, '')
  }
}

export function useReadingTracker(label: string) {
  const labelRef = useRef(label)
  labelRef.current = label
  useEffect(() => {
    let secs = 0
    let done = false
    const iv = setInterval(() => {
      if (document.visibilityState !== 'visible') return
      secs += 10
      if (!done && secs >= 180) {
        done = true
        void track({ type: 'read', minutes: 3, xp: 15, label: labelRef.current })
      }
    }, 10_000)
    return () => {
      clearInterval(iv)
      if (!done && secs >= 60) {
        const m = Math.round(secs / 60)
        void track({ type: 'read', minutes: m, xp: m * 4, label: labelRef.current })
      }
    }
  }, [])
}
