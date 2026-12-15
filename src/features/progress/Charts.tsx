import { useEffect, useMemo, useRef } from 'react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { cx } from '../../components/ui'
import { AXIS, FIVE_PRAYERS, PRAYER_NAME, SKY, TOOLTIP, addDays, n, parseDate, prayersIn, rankRules, shortDate, weekday, type Day } from './shared'

const tickLabel = (days: Day[]) => (d: string) => (days.length <= 7 ? weekday(d) : shortDate(d))
const interval = (len: number) => (len <= 7 ? 0 : len <= 30 ? 4 : 13)

export function ChartFrame({ title, hint, children, height = 200, className }: { title: string; hint?: React.ReactNode; children: React.ReactElement; height?: number; className?: string }) {
  return (
    <div className={cx('rounded-2xl border border-line bg-surface p-4 break-inside-avoid', className)}>
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h3 className="font-bold">{title}</h3>
        {hint && <span className="text-xs text-muted">{hint}</span>}
      </div>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>
      </div>
    </div>
  )
}

export function MinutesChart({ days, goal }: { days: Day[]; goal: number }) {
  const data = days.map((d) => ({ date: d.date, minutes: Math.round(n(d.minutes)), hit: n(d.minutes) >= goal }))
  const total = data.reduce((a, b) => a + b.minutes, 0)
  return (
    <ChartFrame title="Minutes per day" hint={`${total} min total · goal ${goal}/day`}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 3" />
        <XAxis dataKey="date" tickFormatter={tickLabel(days)} interval={interval(days.length)} {...AXIS} />
        <YAxis allowDecimals={false} {...AXIS} />
        <Tooltip {...TOOLTIP} labelFormatter={(l) => shortDate(String(l))} formatter={(v) => [`${v} min`, 'Practice']} />
        <ReferenceLine y={goal} stroke="var(--gold)" strokeDasharray="4 4" />
        <Bar dataKey="minutes" radius={[6, 6, 2, 2]} maxBarSize={28}>
          {data.map((d) => <Cell key={d.date} fill={d.hit ? 'var(--brand)' : 'color-mix(in srgb, var(--brand) 45%, var(--surface-2))'} />)}
        </Bar>
      </BarChart>
    </ChartFrame>
  )
}

export function XpChart({ days }: { days: Day[] }) {
  const data = days.map((d) => ({ date: d.date, xp: n(d.xp) }))
  const total = data.reduce((a, b) => a + b.xp, 0)
  return (
    <ChartFrame title="XP earned" hint={`${total.toLocaleString()} XP`}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="sp-xp" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--gold)" stopOpacity={0.5} />
            <stop offset="1" stopColor="var(--gold)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 3" />
        <XAxis dataKey="date" tickFormatter={tickLabel(days)} interval={interval(days.length)} {...AXIS} />
        <YAxis allowDecimals={false} {...AXIS} />
        <Tooltip {...TOOLTIP} labelFormatter={(l) => shortDate(String(l))} formatter={(v) => [`${v} XP`, 'Earned']} />
        <Area type="monotone" dataKey="xp" stroke="var(--gold)" strokeWidth={2.5} fill="url(#sp-xp)" />
      </AreaChart>
    </ChartFrame>
  )
}

export function AyahsChart({ days }: { days: Day[] }) {
  const data = days.map((d) => ({ date: d.date, Recited: n(d.ayahsRecited), Memorized: n(d.ayahsMemorized), Reviewed: n(d.ayahsReviewed) }))
  return (
    <ChartFrame title="Ayahs" hint="recited · memorized · reviewed" height={220}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 3" />
        <XAxis dataKey="date" tickFormatter={tickLabel(days)} interval={interval(days.length)} {...AXIS} />
        <YAxis allowDecimals={false} {...AXIS} />
        <Tooltip {...TOOLTIP} labelFormatter={(l) => shortDate(String(l))} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: 'var(--muted)' }} />
        <Bar dataKey="Recited" stackId="a" fill="var(--brand)" maxBarSize={28} />
        <Bar dataKey="Memorized" stackId="a" fill="var(--gold)" maxBarSize={28} />
        <Bar dataKey="Reviewed" stackId="a" fill={SKY} radius={[6, 6, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ChartFrame>
  )
}

export function AccuracyChart({ days }: { days: Day[] }) {
  const data = days.map((d) => ({ date: d.date, acc: n(d.accuracyN) > 0 ? Math.round((n(d.accuracySum) / n(d.accuracyN)) * 100) : null }))
  const has = data.some((d) => d.acc != null)
  return (
    <ChartFrame title="Recitation accuracy" hint={has ? 'daily average' : 'no recitations in this period'}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 3" />
        <XAxis dataKey="date" tickFormatter={tickLabel(days)} interval={interval(days.length)} {...AXIS} />
        <YAxis domain={[0, 100]} ticks={[0, 50, 80, 100]} {...AXIS} />
        <Tooltip {...TOOLTIP} labelFormatter={(l) => shortDate(String(l))} formatter={(v) => [`${v}%`, 'Accuracy']} />
        <ReferenceLine y={80} stroke="var(--line)" strokeDasharray="4 4" />
        <Line type="monotone" dataKey="acc" stroke="var(--brand)" strokeWidth={2.5} connectNulls dot={{ r: 3, fill: 'var(--brand)' }} activeDot={{ r: 5 }} />
      </LineChart>
    </ChartFrame>
  )
}

export function RulesChart({ errors, max = 6 }: { errors: Record<string, number>; max?: number }) {
  const ranked = rankRules(errors).slice(0, max)
  if (!ranked.length)
    return (
      <div className="rounded-2xl border border-line bg-surface p-4 break-inside-avoid">
        <h3 className="font-bold">Tajweed to work on</h3>
        <p className="py-6 text-center text-sm text-muted">No tajweed mistakes recorded in this period. Recite to the tutor to see which rules need practice. 🌟</p>
      </div>
    )
  return (
    <ChartFrame title="Tajweed to work on" hint="mistakes flagged by the tutor" height={Math.max(120, ranked.length * 38)}>
      <BarChart data={ranked} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
        <XAxis type="number" hide allowDecimals={false} />
        <YAxis type="category" dataKey="name" width={130} {...AXIS} />
        <Tooltip {...TOOLTIP} formatter={(v) => [`${v} mistakes`, 'Flagged']} />
        <Bar dataKey="count" radius={[0, 8, 8, 0]} maxBarSize={22}>
          {ranked.map((r) => <Cell key={r.name} fill={r.color} />)}
        </Bar>
      </BarChart>
    </ChartFrame>
  )
}

export function Heatmap({ days, todayStr, goal }: { days: Day[]; todayStr: string; goal: number }) {
  const scroller = useRef<HTMLDivElement>(null)
  const { weeks, months, activeDays } = useMemo(() => {
    const map = new Map(days.map((d) => [d.date, d]))
    const t = parseDate(todayStr)
    const start = addDays(todayStr, -(52 * 7 + t.getDay()))
    const weeks: { date: string; v: number; future: boolean; d?: Day }[][] = []
    const months: { col: number; label: string }[] = []
    let activeDays = 0
    let cur = start
    for (let w = 0; w < 53; w++) {
      const col: { date: string; v: number; future: boolean; d?: Day }[] = []
      for (let i = 0; i < 7; i++) {
        const d = map.get(cur)
        const v = n(d?.minutes) || (d && (n(d.xp) > 0 || prayersIn(d) > 0) ? 1 : 0)
        if (v > 0 && cur <= todayStr) activeDays++
        col.push({ date: cur, v, future: cur > todayStr, d })
        cur = addDays(cur, 1)
      }
      const first = parseDate(col[0].date)
      const prev = w > 0 ? parseDate(weeks[w - 1][0].date) : null
      if (!prev || prev.getMonth() !== first.getMonth()) months.push({ col: w, label: first.toLocaleDateString(undefined, { month: 'short' }) })
      weeks.push(col)
    }
    return { weeks, months, activeDays }
  }, [days, todayStr])

  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [weeks])

  const g = Math.max(goal, 4)
  const level = (v: number) => (v <= 0 ? 0 : v < g * 0.34 ? 1 : v < g * 0.67 ? 2 : v < g ? 3 : 4)
  const fills = ['var(--surface-2)', 'color-mix(in srgb, var(--brand) 28%, var(--surface-2))', 'color-mix(in srgb, var(--brand) 52%, var(--surface-2))', 'color-mix(in srgb, var(--brand) 76%, var(--surface-2))', 'var(--brand)']

  return (
    <div className="rounded-2xl border border-line bg-surface p-4 break-inside-avoid">
      <div className="mb-3 flex items-baseline justify-between">
        <h3 className="font-bold">This year</h3>
        <span className="text-xs text-muted">{activeDays} active day{activeDays === 1 ? '' : 's'}</span>
      </div>
      <div ref={scroller} className="no-scrollbar overflow-x-auto">
        <div className="inline-block">
          <div className="relative mb-1 h-4 text-[10px] text-muted" style={{ width: weeks.length * 14 }}>
            {months.map((m) => (
              <span key={m.col} className="absolute" style={{ left: m.col * 14 }}>{m.label}</span>
            ))}
          </div>
          <div className="flex gap-[3px]">
            {weeks.map((col, w) => (
              <div key={w} className="flex flex-col gap-[3px]">
                {col.map((c) => (
                  <span
                    key={c.date}
                    title={c.future ? '' : `${shortDate(c.date)}: ${Math.round(n(c.d?.minutes))} min${c.d && prayersIn(c.d) ? ` · ${prayersIn(c.d)} prayers` : ''}`}
                    className={cx('h-[11px] w-[11px] rounded-[3px]', c.date === todayStr && 'ring-1 ring-gold')}
                    style={{ background: c.future ? 'transparent' : fills[level(c.v)] }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-2 flex items-center justify-end gap-1 text-[10px] text-muted">
        Less
        {fills.map((f, i) => <span key={i} className="h-[10px] w-[10px] rounded-[3px]" style={{ background: f }} />)}
        More
      </div>
    </div>
  )
}

export function PrayerGrid({ days }: { days: Day[] }) {
  const last = days.slice(-7)
  const full = days.filter((d) => prayersIn(d) === 5).length
  const total = days.reduce((a, d) => a + prayersIn(d), 0)
  return (
    <div className="rounded-2xl border border-line bg-surface p-4 break-inside-avoid">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h3 className="font-bold">Prayers logged</h3>
        <span className="text-xs text-muted">{total} logged · {full} full day{full === 1 ? '' : 's'}</span>
      </div>
      <div className="grid grid-cols-[auto_repeat(7,minmax(0,1fr))] items-center gap-1.5 text-xs">
        <span />
        {last.map((d) => <span key={d.date} className="text-center text-[10px] text-muted">{weekday(d.date).slice(0, 2)}</span>)}
        {FIVE_PRAYERS.map((p) => (
          <PrayerRow key={p} label={PRAYER_NAME[p]} cells={last.map((d) => ({ date: d.date, on: !!d.prayers?.[p] }))} />
        ))}
      </div>
    </div>
  )
}

function PrayerRow({ label, cells }: { label: string; cells: { date: string; on: boolean }[] }) {
  return (
    <>
      <span className="pr-2 font-medium text-muted">{label}</span>
      {cells.map((c) => (
        <span key={c.date} className={cx('mx-auto grid h-6 w-6 place-items-center rounded-full text-[11px]', c.on ? 'bg-brand text-brand-ink' : 'bg-surface-2 text-transparent')}>✓</span>
      ))}
    </>
  )
}

