import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { BookOpen, Check, MapPin, Moon, Sparkles, Star, Sunrise, Sunset } from 'lucide-react'
import { Card, PageHeader, Pill, Progress, Ring, Section, Segmented, cx } from '../../components/ui'
import { feedback, play } from '../../lib/sound'
import { track } from '../../lib/track'
import { useProfileState } from '../../lib/useProfileState'
import { fmtCountdown, fmtTime, hijri, timesFor } from '../../lib/prayer/times'
import { TOTAL_PAGES } from '../../lib/quran/api'

type Fast = 'fasted' | 'missed' | 'excused'
interface RState {
  fasts: Record<number, Fast>
  taraweeh: Record<number, number>
  khatm: number[]
  nights: Record<number, string[]>
}
const INIT: RState = { fasts: {}, taraweeh: {}, khatm: [], nights: {} }
const NEXT: Record<string, Fast | undefined> = { none: 'fasted', fasted: 'missed', missed: 'excused', excused: undefined }
const NIGHT_ACTS = [
  { id: 'qiyam', label: 'Qiyam / tahajjud' },
  { id: 'quran', label: 'Recited Quran' },
  { id: 'dua', label: 'Dua for Laylat al-Qadr' },
  { id: 'sadaqah', label: 'Gave charity' },
]

function ramadanInfo(now = new Date()) {
  const h = hijri(now)
  if (h.month === 9) {
    const start = new Date(now); start.setDate(now.getDate() - (h.day - 1))
    return { inRamadan: true, day: h.day, year: h.year, start, daysUntil: 0 }
  }
  for (let i = 1; i < 400; i++) {
    const d = new Date(now); d.setDate(now.getDate() + i)
    const hd = hijri(d)
    if (hd.month === 9 && hd.day === 1) return { inRamadan: false, day: 0, year: hd.year, start: d, daysUntil: i }
  }
  return { inRamadan: false, day: 0, year: h.year, start: now, daysUntil: 0 }
}

const pagesFor = (day: number) => {
  const a = Math.round(((day - 1) * TOTAL_PAGES) / 30) + 1
  const b = Math.round((day * TOTAL_PAGES) / 30)
  return [a, b] as const
}

export default function Ramadan() {
  const now = new Date()
  const info = useMemo(() => ramadanInfo(now), [now.toDateString()])
  const [s, setS] = useProfileState<RState>(`ramadan-${info.year}`, INIT)
  const [tab, setTab] = useState<'fast' | 'taraweeh' | 'khatm' | 'nights'>('fast')
  const t = timesFor(now)
  const nextSuhoor = t && t.fajr > now ? t.fajr : timesFor(new Date(now.getTime() + 864e5))?.fajr
  const iftar = t?.maghrib
  const today = info.inRamadan ? info.day : 0

  const fasted = Object.values(s.fasts).filter((v) => v === 'fasted').length
  const toMakeUp = Object.values(s.fasts).filter((v) => v !== 'fasted').length
  const tarDone = Object.values(s.taraweeh).filter((v) => v > 0).length

  const cycleFast = (d: number) => {
    const cur = s.fasts[d] ?? 'none'
    const nx = NEXT[cur]
    setS((p) => { const f = { ...p.fasts }; if (nx) f[d] = nx; else delete f[d]; return { ...p, fasts: f } })
    if (nx === 'fasted') { feedback('correct', 15); void track({ type: 'prayer', xp: 15, label: `Fasted Ramadan day ${d}` }) } else play('tap')
  }
  const setTar = (d: number, r: number) => {
    setS((p) => ({ ...p, taraweeh: { ...p.taraweeh, [d]: p.taraweeh[d] === r ? 0 : r } }))
    if (s.taraweeh[d] !== r) { feedback('correct', 12); void track({ type: 'prayer', xp: 10, label: `Taraweeh night ${d}` }) } else play('tap')
  }
  const toggleKhatm = (d: number) => {
    const on = !s.khatm.includes(d)
    setS((p) => ({ ...p, khatm: on ? [...p.khatm, d] : p.khatm.filter((x) => x !== d) }))
    if (!on) { play('tap'); return }
    const [a, b] = pagesFor(d)
    if (s.khatm.length + 1 === 30) { feedback('levelup', [30, 60, 30, 60, 60]); void track({ type: 'read', xp: 200, label: 'Ramadan khatm complete!' }) }
    else { feedback('complete', 15); void track({ type: 'read', xp: 20, minutes: 30, label: `Ramadan khatm day ${d} (pp. ${a}–${b})` }) }
  }
  const toggleNight = (n: number, id: string) => {
    const cur = s.nights[n] ?? []
    const on = !cur.includes(id)
    setS((p) => ({ ...p, nights: { ...p.nights, [n]: on ? [...cur, id] : cur.filter((x) => x !== id) } }))
    if (on) { feedback('correct', 10); void track({ type: 'dua', xp: 5, label: `Night ${n}: ${id}` }) } else play('tap')
  }

  return (
    <div className="pb-10">
      <PageHeader title="Ramadan companion" subtitle={`Ramadan ${info.year} AH`} />

      <div className="relative mb-5 overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-violet-900 to-slate-900 p-5 text-white shadow-xl">
        {[...Array(14)].map((_, i) => (
          <span key={i} className="absolute h-1 w-1 animate-pulse rounded-full bg-white/70" style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 70}%`, animationDelay: `${i * 0.3}s` }} />
        ))}
        <Moon className="absolute right-5 top-5 fill-amber-200 text-amber-200" size={44} />
        <div className="relative">
          <div className="text-sm font-semibold text-white/70">{info.inRamadan ? 'Ramadan Mubarak' : 'Ramadan is coming'}</div>
          <div className="mt-1 text-4xl font-extrabold">{info.inRamadan ? `Day ${info.day} of 30` : `${info.daysUntil} days to go`}</div>
          <div className="arabic mt-1 text-2xl text-amber-200">رَمَضَان</div>
          <div className="mt-1 text-sm text-white/70">{info.inRamadan ? `${30 - info.day} days left. Make them count.` : `Expected to begin around ${info.start.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'long' })} (subject to moon sighting).`}</div>
        </div>
      </div>

      {t && nextSuhoor && iftar ? (
        <div className="mb-5 grid grid-cols-2 gap-3">
          <Card>
            <div className="flex items-center gap-2 text-sm font-semibold text-muted"><Sunrise size={16} /> Suhoor ends</div>
            <div className="text-2xl font-extrabold">{fmtTime(nextSuhoor)}</div>
            <div className="text-xs text-muted">at Fajr · in {fmtCountdown(nextSuhoor.getTime() - now.getTime())}</div>
          </Card>
          <Card>
            <div className="flex items-center gap-2 text-sm font-semibold text-muted"><Sunset size={16} /> Iftar</div>
            <div className="text-2xl font-extrabold">{fmtTime(iftar)}</div>
            <div className="text-xs text-muted">{iftar > now ? `at Maghrib · in ${fmtCountdown(iftar.getTime() - now.getTime())}` : 'at Maghrib · passed today'}</div>
          </Card>
        </div>
      ) : (
        <Link to="/prayer-times" className="mb-5 flex items-center gap-2 rounded-2xl border border-dashed border-line p-4 text-sm text-muted">
          <MapPin size={18} className="text-brand" /> Set your location in Prayer times to see suhoor and iftar times.
        </Link>
      )}

      <div className="mb-4 grid grid-cols-3 gap-2 text-center">
        <Card className="p-3"><Ring value={fasted / 30} size={56} stroke={6}>{fasted}</Ring><div className="mt-1 text-xs text-muted">Fasts</div></Card>
        <Card className="p-3"><Ring value={tarDone / 30} size={56} stroke={6} tone="gold">{tarDone}</Ring><div className="mt-1 text-xs text-muted">Taraweeh</div></Card>
        <Card className="p-3"><Ring value={s.khatm.length / 30} size={56} stroke={6}>{s.khatm.length}</Ring><div className="mt-1 text-xs text-muted">Juz read</div></Card>
      </div>

      <Segmented value={tab} onChange={setTab} className="mb-4"
        options={[{ value: 'fast', label: 'Fasting' }, { value: 'taraweeh', label: 'Taraweeh' }, { value: 'khatm', label: 'Khatm' }, { value: 'nights', label: 'Last 10' }]} />

      {tab === 'fast' && (
        <Section title="30-day fasting tracker">
          <p className="mb-3 text-sm text-muted">Tap a day to cycle: fasted → missed → excused → clear.</p>
          <div className="grid grid-cols-6 gap-2">
            {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => {
              const v = s.fasts[d]
              return (
                <button key={d} onClick={() => cycleFast(d)}
                  className={cx('relative aspect-square rounded-xl border text-sm font-bold transition active:scale-90',
                    v === 'fasted' && 'border-brand bg-brand text-brand-ink',
                    v === 'missed' && 'border-danger/40 bg-danger/10 text-danger',
                    v === 'excused' && 'border-gold/40 bg-gold-soft text-gold',
                    !v && 'border-line bg-surface',
                    d === today && 'ring-2 ring-gold ring-offset-2 ring-offset-bg')}>
                  {v === 'fasted' ? <Check className="mx-auto" size={18} /> : d}
                </button>
              )
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <Pill>Fasted {fasted}</Pill>
            <Pill tone={toMakeUp ? 'danger' : 'muted'}>To make up {toMakeUp}</Pill>
          </div>
          {toMakeUp > 0 && <p className="mt-2 text-xs text-muted">Missed or excused fasts (illness, travel, menstruation) are made up later, before the next Ramadan.</p>}
        </Section>
      )}

      {tab === 'taraweeh' && (
        <Section title="Taraweeh tracker">
          <p className="mb-3 text-sm text-muted">Log the rak‘ahs you prayed each night. Both 8 and 20 are established practices.</p>
          <div className="space-y-1.5">
            {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => (
              <div key={d} className={cx('flex items-center gap-2 rounded-xl border px-3 py-2', d === today ? 'border-gold bg-gold-soft/40' : 'border-line bg-surface')}>
                <span className="w-16 text-sm font-semibold">Night {d}</span>
                <div className="flex flex-1 justify-end gap-1.5">
                  {[2, 4, 8, 20].map((r) => (
                    <button key={r} onClick={() => setTar(d, r)}
                      className={cx('h-8 min-w-10 rounded-lg px-2 text-sm font-semibold transition active:scale-90', s.taraweeh[d] === r ? 'bg-brand text-brand-ink' : 'bg-surface-2 text-muted')}>
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {tab === 'khatm' && (
        <Section title="Finish the Quran in Ramadan">
          <Card className="mb-3">
            <div className="flex items-center justify-between text-sm"><span>About {Math.round(TOTAL_PAGES / 30)} pages a day (one juz)</span><b>{Math.round((s.khatm.length / 30) * 100)}%</b></div>
            <Progress value={s.khatm.length / 30} className="mt-2" />
            <p className="mt-2 text-xs text-muted">Tip: split it into 4 pages after each of the five prayers.</p>
          </Card>
          <div className="space-y-1.5">
            {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => {
              const [a, b] = pagesFor(d)
              const on = s.khatm.includes(d)
              return (
                <div key={d} className={cx('flex items-center gap-3 rounded-xl border px-3 py-2', on ? 'border-brand/40 bg-brand-soft/50' : 'border-line bg-surface', d === today && 'ring-2 ring-gold')}>
                  <button onClick={() => toggleKhatm(d)} className={cx('grid h-8 w-8 place-items-center rounded-lg border-2 transition active:scale-90', on ? 'border-brand bg-brand text-brand-ink' : 'border-line')} aria-label={`Day ${d} done`}>
                    {on && <Check size={16} strokeWidth={3} />}
                  </button>
                  <div className="flex-1 text-sm"><b>Day {d}</b> <span className="text-muted">· pages {a}–{b}</span></div>
                  <Link to={`/quran/page/${a}`} className="inline-flex items-center gap-1 rounded-lg bg-surface-2 px-2.5 py-1.5 text-xs font-semibold text-brand"><BookOpen size={14} /> Read</Link>
                </div>
              )
            })}
          </div>
        </Section>
      )}

      {tab === 'nights' && (
        <Section title="The last ten nights">
          <Card className="mb-3 bg-gradient-to-br from-violet-500/15 to-transparent">
            <div className="flex items-center gap-2 font-bold"><Sparkles size={18} className="text-gold" /> Laylat al-Qadr</div>
            <p className="mt-1 text-sm text-muted">Better than a thousand months (Surah al-Qadr 97:3). Seek it in the odd nights of the last ten (Sahih al-Bukhari 2017). The Prophet ﷺ would strive hardest in these nights and observe i‘tikaf.</p>
            <div className="mt-2 flex flex-wrap gap-2 text-sm">
              <Link to="/quran/97" className="font-semibold text-brand">Read Surah al-Qadr →</Link>
              <Link to="/hadith/tirmidhi/48?h=3513" className="font-semibold text-brand">The Laylat al-Qadr dua (Tirmidhi 3513) →</Link>
            </div>
          </Card>
          <div className="space-y-2">
            {Array.from({ length: 10 }, (_, i) => 21 + i).map((n) => {
              const odd = n % 2 === 1
              const acts = s.nights[n] ?? []
              return (
                <Card key={n} className={cx('p-3', odd && 'border-gold/50', n === today && 'ring-2 ring-gold')}>
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold">{odd && <Star size={16} className="fill-gold text-gold" />} Night {n}</div>
                    <Pill tone={acts.length === NIGHT_ACTS.length ? 'brand' : 'muted'}>{acts.length}/{NIGHT_ACTS.length}</Pill>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {NIGHT_ACTS.map((a) => {
                      const on = acts.includes(a.id)
                      return (
                        <button key={a.id} onClick={() => toggleNight(n, a.id)}
                          className={cx('rounded-full border px-3 py-1 text-xs font-semibold transition active:scale-95', on ? 'border-brand bg-brand text-brand-ink' : 'border-line bg-surface-2 text-muted')}>
                          {on && '✓ '}{a.label}
                        </button>
                      )
                    })}
                  </div>
                </Card>
              )
            })}
          </div>
        </Section>
      )}
    </div>
  )
}
