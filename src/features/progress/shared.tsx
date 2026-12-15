import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { BarChart3, LogIn } from 'lucide-react'
import { getDailyRange, getRecentActivity, type ActivityType, type DailyStats } from '../../lib/firebase/data'
import { RULES } from '../../lib/quran/tajweed'
import { Button, cx } from '../../components/ui'

export type Day = Partial<DailyStats> & { date: string }

export function useDaily(uid: string | null | undefined, pid: string | null | undefined) {
  return useQuery({
    queryKey: ['progress-daily', uid, pid],
    enabled: !!uid && !!pid,
    staleTime: 30_000,
    queryFn: async () => (await getDailyRange(uid!, pid!, '2000-01-01')).filter((d): d is Day => typeof d.date === 'string'),
  })
}

export function useActivity(uid: string | null | undefined, pid: string | null | undefined, n = 40) {
  return useQuery({
    queryKey: ['progress-activity', uid, pid, n],
    enabled: !!uid && !!pid,
    staleTime: 30_000,
    queryFn: () => getRecentActivity(uid!, pid!, n),
  })
}

export type ActivityItem = Awaited<ReturnType<typeof getRecentActivity>>[number]

export const parseDate = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}
export const ymd = (d: Date) =>
  `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, '0')}-${`${d.getDate()}`.padStart(2, '0')}`
export const addDays = (s: string, n: number) => {
  const d = parseDate(s)
  d.setDate(d.getDate() + n)
  return ymd(d)
}
export const shortDate = (s: string) => parseDate(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
export const weekday = (s: string) => parseDate(s).toLocaleDateString(undefined, { weekday: 'short' })

export function relDay(s: string | undefined, todayStr: string) {
  if (!s) return 'Never'
  if (s === todayStr) return 'Today'
  if (s === addDays(todayStr, -1)) return 'Yesterday'
  const diff = Math.round((parseDate(todayStr).getTime() - parseDate(s).getTime()) / 864e5)
  if (diff > 0 && diff < 7) return `${diff} days ago`
  return parseDate(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: diff > 300 ? 'numeric' : undefined })
}

export function fillDays(days: Day[], end: string, count: number): Day[] {
  const map = new Map(days.map((d) => [d.date, d]))
  const out: Day[] = []
  for (let i = count - 1; i >= 0; i--) {
    const date = addDays(end, -i)
    out.push(map.get(date) ?? { date })
  }
  return out
}

export const FIVE_PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const
export const PRAYER_NAME: Record<string, string> = { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' }

export const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0)
export const prayersIn = (d: Day) => FIVE_PRAYERS.filter((p) => d.prayers?.[p]).length
export const isActive = (d: Day) =>
  n(d.minutes) > 0 || n(d.xp) > 0 || n(d.ayahsRecited) + n(d.ayahsMemorized) + n(d.ayahsReviewed) > 0 ||
  n(d.lessons) + n(d.quizzes) + n(d.duas) + n(d.hadiths) + n(d.dhikr) > 0 || prayersIn(d) > 0

export interface Totals {
  minutes: number; xp: number; recited: number; memorized: number; reviewed: number; lessons: number; quizzes: number
  duas: number; hadiths: number; dhikr: number; accuracySum: number; accuracyN: number; prayers: number
  fullPrayerDays: number; activeDays: number; ruleErrors: Record<string, number>; prayerCounts: Record<string, number>
}

export function sumDays(days: Day[]): Totals {
  const t: Totals = {
    minutes: 0, xp: 0, recited: 0, memorized: 0, reviewed: 0, lessons: 0, quizzes: 0, duas: 0, hadiths: 0, dhikr: 0,
    accuracySum: 0, accuracyN: 0, prayers: 0, fullPrayerDays: 0, activeDays: 0, ruleErrors: {}, prayerCounts: {},
  }
  for (const d of days) {
    t.minutes += n(d.minutes); t.xp += n(d.xp)
    t.recited += n(d.ayahsRecited); t.memorized += n(d.ayahsMemorized); t.reviewed += n(d.ayahsReviewed)
    t.lessons += n(d.lessons); t.quizzes += n(d.quizzes); t.duas += n(d.duas); t.hadiths += n(d.hadiths); t.dhikr += n(d.dhikr)
    t.accuracySum += n(d.accuracySum); t.accuracyN += n(d.accuracyN)
    const p = prayersIn(d)
    t.prayers += p
    if (p === 5) t.fullPrayerDays++
    for (const k of FIVE_PRAYERS) if (d.prayers?.[k]) t.prayerCounts[k] = (t.prayerCounts[k] ?? 0) + 1
    if (isActive(d)) t.activeDays++
    for (const [k, v] of Object.entries(d.ruleErrors ?? {})) t.ruleErrors[k] = (t.ruleErrors[k] ?? 0) + n(v)
  }
  return t
}

export const accuracyOf = (t: { accuracySum: number; accuracyN: number }) => (t.accuracyN > 0 ? t.accuracySum / t.accuracyN : null)
export const pct = (v: number | null) => (v == null ? '–' : `${Math.round(v * 100)}%`)

export function countOf(v: unknown): number {
  if (typeof v === 'number') return Math.max(0, v)
  if (Array.isArray(v)) return v.filter(Boolean).length
  if (v && typeof v === 'object') return Object.values(v).filter(Boolean).length
  return 0
}

export function lessonsDoneIn(v: unknown): number {
  const done = (x: unknown): boolean => {
    if (x === true) return true
    if (typeof x === 'number') return x >= 100 || x === 1
    if (typeof x === 'string') return true
    if (x && typeof x === 'object') {
      const o = x as Record<string, unknown>
      if (o.done || o.completed || o.complete || o.completedAt || o.finished) return true
      if (typeof o.progress === 'number') return o.progress >= 1 && (o.progress === 1 || o.progress >= 100)
      return false
    }
    return false
  }
  if (Array.isArray(v)) return v.filter(done).length
  if (v && typeof v === 'object') {
    let c = 0
    for (const x of Object.values(v)) {
      if (done(x)) c++
      else if (x && typeof x === 'object' && !Array.isArray(x)) {
        const inner = Object.values(x as Record<string, unknown>)
        if (inner.length && inner.every((i) => typeof i === 'boolean' || (i && typeof i === 'object'))) c += lessonsDoneIn(x)
      } else if (Array.isArray(x)) c += lessonsDoneIn(x)
    }
    return c
  }
  return 0
}

export type HifzMap = Record<string, unknown>

const num = (o: Record<string, unknown>, k: string) => (typeof o[k] === 'number' ? (o[k] as number) : null)
const VERSE_KEY = /^\d{1,3}:\d{1,3}$/

export const hifzKeys = (m: HifzMap | null | undefined) => Object.keys(m ?? {}).filter((k) => VERSE_KEY.test(k))

export function isMastered(card: unknown) {
  if (!card || typeof card !== 'object') return false
  const o = card as Record<string, unknown>
  const st = num(o, 'stability'); if (st != null) return st >= 21
  const iv = num(o, 'interval') ?? num(o, 'scheduled_days'); if (iv != null) return iv >= 21
  const reps = num(o, 'reps'); if (reps != null) return reps >= 5
  return false
}

export function dueDate(card: unknown): Date | null {
  if (!card || typeof card !== 'object') return null
  const d = (card as Record<string, unknown>).due
  if (d instanceof Date) return d
  if (typeof d === 'string' || typeof d === 'number') { const x = new Date(d); return Number.isNaN(x.getTime()) ? null : x }
  if (d && typeof d === 'object') {
    const o = d as { seconds?: number; toDate?: () => Date }
    if (typeof o.toDate === 'function') return o.toDate()
    if (typeof o.seconds === 'number') return new Date(o.seconds * 1000)
  }
  return null
}

export const SURAH_AYAHS: Record<number, number> = { 1: 7, 18: 110, 36: 83, 67: 30, 112: 4, 113: 5, 114: 6 }
export const JUZ_AMMA_AYAHS = 564

export function hifzSummary(m: HifzMap | null | undefined) {
  const keys = hifzKeys(m)
  const now = Date.now()
  let mastered = 0, due = 0, juzAmma = 0
  const bySurah: Record<number, number> = {}
  for (const k of keys) {
    const card = m![k]
    if (isMastered(card)) mastered++
    const dd = dueDate(card)
    if (dd && dd.getTime() <= now) due++
    const s = Number(k.split(':')[0])
    bySurah[s] = (bySurah[s] ?? 0) + 1
    if (s >= 78) juzAmma++
  }
  const surahsDone = Object.entries(SURAH_AYAHS).filter(([s, c]) => (bySurah[+s] ?? 0) >= c).map(([s]) => +s)
  return { count: keys.length, mastered, due, juzAmma, bySurah, surahsDone, surahsTouched: Object.keys(bySurah).length }
}

const EXTRA_RULES: Record<string, { name: string; tip: string }> = {
  word: { name: 'Whole words', tip: 'Some words were skipped or changed. Listen to the reciter once, then read slowly while pointing at each word.' },
  words: { name: 'Whole words', tip: 'Some words were skipped or changed. Listen to the reciter once, then read slowly while pointing at each word.' },
  letter: { name: 'Letter sounds (makharij)', tip: 'Practise the letters that sound alike (ح/ه, ع/ء, ص/س, ض/د, ط/ت, ق/ك) in the letters lessons.' },
  makharij: { name: 'Letter sounds (makharij)', tip: 'Practise the letters that sound alike (ح/ه, ع/ء, ص/س, ض/د, ط/ت, ق/ك) in the letters lessons.' },
  harakah: { name: 'Short vowels (harakat)', tip: 'Watch the fatha, kasra and damma marks and keep them short and clear: one count each.' },
  harakat: { name: 'Short vowels (harakat)', tip: 'Watch the fatha, kasra and damma marks and keep them short and clear: one count each.' },
  madd: { name: 'Stretching (madd)', tip: 'Count the stretch on your fingers: 2 for natural madd, 4–5 before a hamzah, 6 for madd laazim.' },
  shaddah: { name: 'Shaddah (doubled letters)', tip: 'Hold a letter with shaddah slightly longer, as if it were written twice.' },
  sukoon: { name: 'Sukoon (stopped letters)', tip: 'A letter with sukoon has no vowel: close it cleanly without adding a sound.' },
  waqf: { name: 'Stopping (waqf)', tip: 'When stopping on a word, make its last letter silent (sukoon) and follow the stop signs.' },
  tafkheem: { name: 'Heavy letters (tafkheem)', tip: 'خ ص ض غ ط ق ظ are always heavy: round the mouth and raise the back of the tongue.' },
}

export function ruleMeta(key: string): { name: string; tip: string; color: string } {
  const r = RULES.find((x) => x.key === key || (x.rules as string[]).includes(key))
  if (r) return { name: r.name, tip: r.short, color: r.color }
  const e = EXTRA_RULES[key.toLowerCase()]
  if (e) return { ...e, color: 'var(--gold)' }
  const pretty = key.replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^\w/, (c) => c.toUpperCase())
  return { name: pretty, tip: 'Listen to this part with a teacher or reciter and repeat it slowly.', color: 'var(--gold)' }
}

export function rankRules(errors: Record<string, number>) {
  const merged = new Map<string, { name: string; tip: string; color: string; count: number }>()
  for (const [k, v] of Object.entries(errors)) {
    if (!(v > 0)) continue
    const m = ruleMeta(k)
    const cur = merged.get(m.name)
    merged.set(m.name, cur ? { ...cur, count: cur.count + v } : { ...m, count: v })
  }
  return [...merged.values()].sort((a, b) => b.count - a.count)
}

export const ACTIVITY_META: Record<ActivityType, { emoji: string; verb: string }> = {
  read: { emoji: '📖', verb: 'Read the Quran' },
  listen: { emoji: '🎧', verb: 'Listened to recitation' },
  recite: { emoji: '🎙️', verb: 'Recited' },
  review: { emoji: '🔁', verb: 'Reviewed memorization' },
  memorize: { emoji: '🧠', verb: 'Memorized' },
  lesson: { emoji: '🎓', verb: 'Finished a lesson' },
  quiz: { emoji: '❓', verb: 'Took a quiz' },
  dua: { emoji: '🤲', verb: 'Learned duas' },
  hadith: { emoji: '📜', verb: 'Read hadith' },
  dhikr: { emoji: '📿', verb: 'Dhikr' },
  prayer: { emoji: '🕌', verb: 'Logged a prayer' },
  names: { emoji: '✨', verb: 'Studied the Names of Allah' },
}

export function ActivityFeed({ items, todayStr, empty = 'No activity yet.' }: { items: ActivityItem[]; todayStr: string; empty?: string }) {
  if (!items.length) return <p className="py-6 text-center text-sm text-muted">{empty}</p>
  return (
    <ul className="divide-y divide-line">
      {items.map((a) => {
        const m = ACTIVITY_META[a.type] ?? { emoji: '⭐', verb: a.type }
        const ts = (a as { ts?: { toDate?: () => Date } }).ts?.toDate?.()
        const bits: string[] = []
        if (a.ayahs) bits.push(`${a.ayahs} ayah${a.ayahs === 1 ? '' : 's'}`)
        if (a.count && a.type !== 'prayer') bits.push(`×${a.count}`)
        if (a.prayer) bits.push(PRAYER_NAME[a.prayer] ?? a.prayer)
        if (a.accuracy != null) bits.push(`${Math.round(a.accuracy * 100)}% accuracy`)
        if (a.minutes) bits.push(`${Math.round(a.minutes)} min`)
        return (
          <li key={a.id} className="flex items-center gap-3 py-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-surface-2 text-lg">{m.emoji}</span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{a.label ? `${m.verb}: ${a.label}` : m.verb}</div>
              <div className="truncate text-xs text-muted">
                {relDay(a.date, todayStr)}
                {ts ? ` · ${ts.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}` : ''}
                {bits.length ? ` · ${bits.join(' · ')}` : ''}
              </div>
            </div>
            {!!a.xp && <span className="shrink-0 rounded-full bg-gold-soft px-2 py-0.5 text-xs font-bold text-gold">+{a.xp}</span>}
          </li>
        )
      })}
    </ul>
  )
}

const CSS = `
@keyframes sp-flicker{0%,100%{transform:scale(1) rotate(-2deg)}25%{transform:scale(1.07,.95) rotate(2deg)}50%{transform:scale(.96,1.06) rotate(-1deg)}75%{transform:scale(1.04) rotate(1.5deg)}}
@keyframes sp-inner{0%,100%{transform:scale(1)}50%{transform:scale(.88,1.1)}}
@keyframes sp-glow{0%,100%{opacity:.45;transform:scale(1)}50%{opacity:.85;transform:scale(1.18)}}
@keyframes sp-rise{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:none}}
@keyframes sp-shine{0%{transform:translateX(-120%) rotate(20deg)}60%,100%{transform:translateX(220%) rotate(20deg)}}
@keyframes sp-bounce{0%{transform:scale(.6);opacity:0}60%{transform:scale(1.12);opacity:1}100%{transform:scale(1)}}
.sp-flame{transform-origin:50% 92%;animation:sp-flicker 1.3s ease-in-out infinite}
.sp-flame-inner{transform-origin:50% 95%;animation:sp-inner .9s ease-in-out infinite}
.sp-glow{animation:sp-glow 2.2s ease-in-out infinite}
.sp-rise{animation:sp-rise .45s ease-out both}
.sp-shine{position:relative;overflow:hidden}
.sp-shine::after{content:'';position:absolute;inset:-20% auto -20% 0;width:35%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent);animation:sp-shine 3.2s ease-in-out infinite;pointer-events:none}
.sp-bounce{animation:sp-bounce .5s cubic-bezier(.3,1.6,.5,1) both}
@media (prefers-reduced-motion: reduce){.sp-flame,.sp-flame-inner,.sp-glow,.sp-rise,.sp-shine::after,.sp-bounce{animation:none}}
@media print{.recharts-responsive-container{break-inside:avoid}}
`

export function ProgressStyles() {
  return <style href="saher-progress-css" precedence="default">{CSS}</style>
}

export function Flame({ size = 56, lit = true }: { size?: number; lit?: boolean }) {
  return (
    <span className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      {lit && <span className="sp-glow absolute inset-1 rounded-full bg-orange-400/40 blur-md" />}
      <svg viewBox="0 0 64 64" width={size} height={size} className={cx('relative', lit ? 'sp-flame' : 'opacity-40 grayscale')} aria-hidden>
        <defs>
          <linearGradient id="sp-fo" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#f97316" />
            <stop offset=".6" stopColor="#fb923c" />
            <stop offset="1" stopColor="#fde047" />
          </linearGradient>
          <linearGradient id="sp-fi" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#fde68a" />
            <stop offset="1" stopColor="#fffbeb" />
          </linearGradient>
        </defs>
        <path fill="url(#sp-fo)" d="M33 3c2 9 13 15 15 27 2 12-5 30-16 30S14 52 14 40c0-8 4-13 8-17 0 5 2 8 5 9-2-10 0-21 6-29z" />
        <path className={lit ? 'sp-flame-inner' : ''} fill="url(#sp-fi)" d="M32 30c1 5 8 8 8 16 0 6-4 10-8 10s-8-4-8-9c0-4 2-6 4-8 0 3 1 4 3 5-1-5 0-10 1-14z" />
      </svg>
    </span>
  )
}

export function Avatar({ emoji, size = 44, className }: { emoji?: string; size?: number; className?: string }) {
  return (
    <span
      className={cx('grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-soft to-gold-soft ring-2 ring-surface', className)}
      style={{ width: size, height: size, fontSize: size * 0.55 }}
    >
      {emoji || '🙂'}
    </span>
  )
}

export function SignInCTA({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="pattern-bg mx-auto mt-6 max-w-md rounded-3xl border border-line bg-surface p-8 text-center shadow-sm">
      <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-brand-soft text-brand">
        <BarChart3 size={30} />
      </div>
      <h2 className="text-xl font-extrabold">{title}</h2>
      <p className="mx-auto mt-2 max-w-xs text-sm text-muted">{desc}</p>
      <Link to="/auth" className="mt-5 inline-block">
        <Button size="lg"><LogIn size={18} /> Sign in</Button>
      </Link>
      <p className="mt-3 text-xs text-muted">
        New here? <Link to="/auth/signup" className="font-semibold text-brand">Create a free account</Link>
      </p>
    </div>
  )
}

export function Stat({ icon, label, value, sub, tone = 'brand' }: { icon: React.ReactNode; label: string; value: React.ReactNode; sub?: React.ReactNode; tone?: 'brand' | 'gold' | 'sky' | 'rose' | 'violet' }) {
  const t = {
    brand: 'bg-brand-soft text-brand',
    gold: 'bg-gold-soft text-gold',
    sky: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
    rose: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
    violet: 'bg-violet-500/15 text-violet-600 dark:text-violet-400',
  }[tone]
  return (
    <div className="rounded-2xl border border-line bg-surface p-3.5 break-inside-avoid">
      <div className={cx('mb-2 grid h-9 w-9 place-items-center rounded-xl', t)}>{icon}</div>
      <div className="text-2xl font-extrabold leading-none tabular-nums">{value}</div>
      <div className="mt-1 text-xs font-medium text-muted">{label}</div>
      {sub && <div className="mt-0.5 text-[11px] text-muted">{sub}</div>}
    </div>
  )
}

export const AXIS = { tick: { fill: 'var(--muted)', fontSize: 11 }, axisLine: false, tickLine: false } as const
export const TOOLTIP = {
  contentStyle: { background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12, color: 'var(--ink)', fontSize: 12, boxShadow: '0 8px 24px rgba(0,0,0,.12)' },
  labelStyle: { color: 'var(--muted)', fontWeight: 600 },
  itemStyle: { color: 'var(--ink)' },
  cursor: { fill: 'color-mix(in srgb, var(--brand) 8%, transparent)' },
} as const
export const SKY = '#38bdf8'
export const VIOLET = '#a78bfa'
