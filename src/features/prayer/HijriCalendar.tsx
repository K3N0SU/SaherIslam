import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Minus, Moon, Plus } from 'lucide-react'
import { Button, Card, PageHeader, Pill, Section, cx } from '../../components/ui'
import { useSettings } from '../../stores/settings'
import { HIJRI_MONTHS, hijri } from '../../lib/prayer/times'
import { play } from '../../lib/sound'

type H = ReturnType<typeof hijri>
type EventInfo = { label: string; tone: 'gold' | 'brand' | 'rose' | 'sky'; major?: boolean }

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12)
const noon = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12)

function eventsFor(h: H): EventInfo[] {
  const out: EventInfo[] = []
  const { month: m, day: d } = h
  if (m === 1 && d === 1) out.push({ label: 'Islamic New Year', tone: 'brand', major: true })
  if (m === 1 && d === 9) out.push({ label: "Tasu'a (fast with Ashura)", tone: 'sky' })
  if (m === 1 && d === 10) out.push({ label: 'Day of Ashura', tone: 'sky', major: true })
  if (m === 9 && d === 1) out.push({ label: 'Ramadan begins', tone: 'gold', major: true })
  if (m === 9 && d >= 21) out.push({ label: d % 2 === 1 ? 'Last ten nights · odd night' : 'Last ten nights', tone: 'gold' })
  if (m === 10 && d === 1) out.push({ label: 'Eid al-Fitr', tone: 'rose', major: true })
  if (m === 12 && d >= 1 && d <= 9) out.push({ label: 'First ten days of Dhul Hijjah', tone: 'brand' })
  if (m === 12 && d === 9) out.push({ label: 'Day of Arafah', tone: 'gold', major: true })
  if (m === 12 && d === 10) out.push({ label: 'Eid al-Adha', tone: 'rose', major: true })
  if (m === 12 && (d === 11 || d === 12 || d === 13)) out.push({ label: 'Days of Tashriq', tone: 'rose' })
  return out
}
const noFast = (h: H) => (h.month === 10 && h.day === 1) || (h.month === 12 && h.day >= 10 && h.day <= 13)
const isWhiteDay = (h: H) => h.day >= 13 && h.day <= 15 && !noFast(h) && h.month !== 9

const TONE: Record<EventInfo['tone'], string> = {
  gold: 'bg-gold-soft text-gold',
  brand: 'bg-brand-soft text-brand',
  rose: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
  sky: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
}

export default function HijriCalendar() {
  const offset = useSettings((s) => s.hijriOffset)
  const set = useSettings((s) => s.set)
  const [anchor, setAnchor] = useState(() => noon(new Date()))
  const [selected, setSelected] = useState<Date | null>(null)

  const month = useMemo(() => {
    const h0 = hijri(anchor, offset)
    let start = addDays(anchor, -(h0.day - 1))
    for (let i = 0; i < 3 && hijri(start, offset).day !== 1; i++) start = addDays(start, hijri(start, offset).day > 15 ? 1 : -1)
    const days: { date: Date; h: H }[] = []
    for (let d = start; days.length < 31; d = addDays(d, 1)) {
      const h = hijri(d, offset)
      if (h.month !== h0.month) break
      days.push({ date: d, h })
    }
    return { h: h0, start, days }
  }, [anchor, offset])

  const todayStr = new Date().toDateString()
  const lead = month.start.getDay()
  const gregRange = (() => {
    const a = month.days[0].date, b = month.days[month.days.length - 1].date
    const f = (d: Date, y: boolean) => d.toLocaleDateString([], { month: 'short', ...(y ? { year: 'numeric' } : {}) })
    return a.getMonth() === b.getMonth() ? f(a, true) : `${f(a, a.getFullYear() !== b.getFullYear())} – ${f(b, true)}`
  })()

  const go = (dir: 1 | -1) => {
    play('flip')
    setSelected(null)
    setAnchor(dir === 1 ? addDays(month.days[month.days.length - 1].date, 1) : addDays(month.start, -1))
  }

  const countdowns = useMemo(() => {
    const now = noon(new Date())
    const targets = [
      { key: 'Ramadan', m: 9, d: 1, emoji: '🌙' },
      { key: 'Eid al-Fitr', m: 10, d: 1, emoji: '🎉' },
      { key: 'Day of Arafah', m: 12, d: 9, emoji: '⛰️' },
      { key: 'Eid al-Adha', m: 12, d: 10, emoji: '🐑' },
    ]
    return targets.map((t) => {
      for (let i = 0; i < 390; i++) {
        const d = addDays(now, i)
        const h = hijri(d, offset)
        if (h.month === t.m && h.day === t.d) return { ...t, days: i, date: d }
      }
      return { ...t, days: -1, date: now }
    }).sort((a, b) => a.days - b.days)
  }, [offset])

  const sel = selected ? { date: selected, h: hijri(selected, offset) } : null
  const monthEvents = month.days.flatMap(({ date, h }) => eventsFor(h).filter((e) => e.major).map((e) => ({ ...e, date, h })))

  return (
    <div>
      <PageHeader title="Hijri calendar" subtitle="Umm al-Qura calculation. Local moon sighting may differ by a day." back />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {countdowns.map((c) => (
          <Card key={c.key} className={cx('relative overflow-hidden text-center', c.days === 0 && 'border-gold')}>
            <div className="text-2xl">{c.emoji}</div>
            <div className="text-3xl font-black tabular-nums">{c.days === 0 ? 'Today' : c.days < 0 ? '—' : c.days}</div>
            {c.days > 0 && <div className="text-xs text-muted">days until</div>}
            <div className="text-sm font-semibold">{c.key}</div>
            {c.days > 0 && <div className="text-[11px] text-muted">{c.date.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })}</div>}
          </Card>
        ))}
      </div>

      <Card className="p-0">
        <div className="pattern-bg flex items-center gap-2 rounded-t-2xl border-b border-line p-4">
          <Button variant="ghost" size="icon" onClick={() => go(-1)} aria-label="Previous month"><ChevronLeft /></Button>
          <div className="flex-1 text-center">
            <div className="arabic text-2xl leading-tight">{HIJRI_MONTHS[month.h.month - 1].ar}</div>
            <div className="font-bold">{month.h.monthName.en} {month.h.year} AH</div>
            <div className="text-xs text-muted">{gregRange}</div>
          </div>
          <Button variant="ghost" size="icon" onClick={() => go(1)} aria-label="Next month"><ChevronRight /></Button>
        </div>
        <div className="grid grid-cols-7 gap-1 p-2 text-center text-[11px] font-semibold uppercase text-muted">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className={cx(d === 'Fri' && 'text-gold')}>{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1 p-2 pt-0">
          {Array.from({ length: lead }, (_, i) => <div key={'e' + i} />)}
          {month.days.map(({ date, h }) => {
            const ev = eventsFor(h)
            const isToday = date.toDateString() === todayStr
            const white = isWhiteDay(h)
            const wd = date.getDay()
            const monThu = (wd === 1 || wd === 4) && !noFast(h) && h.month !== 9
            const major = ev.find((e) => e.major)
            const isSel = selected?.toDateString() === date.toDateString()
            return (
              <button
                key={h.day}
                onClick={() => { play('tap'); setSelected(date) }}
                className={cx(
                  'relative flex aspect-square flex-col items-center justify-center rounded-xl border text-center transition active:scale-95',
                  isToday ? 'border-brand bg-brand text-brand-ink shadow-md' : major ? cx('border-transparent', TONE[major.tone]) : ev.length ? 'border-transparent bg-gold-soft/60' : white ? 'border-dashed border-line bg-surface-2' : 'border-transparent hover:bg-surface-2',
                  isSel && !isToday && 'ring-2 ring-brand',
                )}
              >
                <span className="text-base font-extrabold leading-none sm:text-lg">{h.day}</span>
                <span className={cx('mt-0.5 text-[10px] leading-none', isToday ? 'text-brand-ink/80' : 'text-muted')}>{date.getDate()}{date.getDate() === 1 ? ' ' + date.toLocaleDateString([], { month: 'short' }) : ''}</span>
                <span className="absolute bottom-1 flex gap-0.5">
                  {white && <span className="h-1.5 w-1.5 rounded-full bg-white ring-1 ring-muted/40" />}
                  {monThu && <span className={cx('h-1.5 w-1.5 rounded-full', isToday ? 'bg-brand-ink' : 'bg-brand')} />}
                  {ev.length > 0 && !major && <span className="h-1.5 w-1.5 rounded-full bg-gold" />}
                </span>
              </button>
            )
          })}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line px-4 py-3 text-xs text-muted">
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-white ring-1 ring-muted/40" /> White Days (13–15)</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-brand" /> Monday / Thursday fast</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-gold" /> Special days</span>
        </div>
      </Card>

      {sel && (
        <Card className="animate-pop mt-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-lg font-bold">{sel.h.day} {sel.h.monthName.en} {sel.h.year} AH</div>
              <div className="text-sm text-muted">{sel.date.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
            </div>
            <div className="arabic text-lg">{sel.h.day} {HIJRI_MONTHS[sel.h.month - 1].ar}</div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {eventsFor(sel.h).map((e) => <span key={e.label} className={cx('rounded-full px-2.5 py-0.5 text-xs font-semibold', TONE[e.tone])}>{e.label}</span>)}
            {isWhiteDay(sel.h) && <Pill tone="muted">White Day: sunnah fast</Pill>}
            {(sel.date.getDay() === 1 || sel.date.getDay() === 4) && !noFast(sel.h) && sel.h.month !== 9 && <Pill>Sunnah fast ({sel.date.getDay() === 1 ? 'Monday' : 'Thursday'})</Pill>}
            {noFast(sel.h) && <Pill tone="danger">No fasting today</Pill>}
            {sel.date.getDay() === 5 && <Pill tone="gold">Jumu'ah</Pill>}
          </div>
        </Card>
      )}

      {monthEvents.length > 0 && (
        <Section title="This month" className="mt-6">
          <div className="space-y-2">
            {monthEvents.map((e) => (
              <Card key={e.label} className="flex items-center gap-3 py-3">
                <div className={cx('grid h-11 w-11 shrink-0 place-items-center rounded-xl font-black', TONE[e.tone])}>{e.h.day}</div>
                <div className="flex-1">
                  <div className="font-semibold">{e.label}</div>
                  <div className="text-xs text-muted">{e.date.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })}</div>
                </div>
              </Card>
            ))}
          </div>
        </Section>
      )}

      <Section title="Adjust Hijri date" className="mt-6">
        <Card className="flex items-center gap-4">
          <Moon className="shrink-0 text-gold" />
          <div className="flex-1 text-sm text-muted">If your local moon sighting is a day ahead or behind, adjust here. It applies across the app.</div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" disabled={offset <= -2} onClick={() => set({ hijriOffset: offset - 1 })} aria-label="One day earlier"><Minus size={16} /></Button>
            <span className="w-8 text-center font-bold tabular-nums">{offset > 0 ? `+${offset}` : offset}</span>
            <Button variant="outline" size="icon" disabled={offset >= 2} onClick={() => set({ hijriOffset: offset + 1 })} aria-label="One day later"><Plus size={16} /></Button>
          </div>
        </Card>
        <p className="mt-2 text-xs text-muted">Sunnah fasts marked: the White Days (13th–15th of each month) and Mondays and Thursdays, outside Ramadan and the days when fasting is not allowed. Fasting Ashura with the 9th is recommended by many scholars.</p>
      </Section>
    </div>
  )
}

