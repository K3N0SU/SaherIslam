import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Flame, Plus, Trash2, Trophy } from 'lucide-react'
import { Button, Card, Input, Modal, PageHeader, Pill, Ring, Section, Segmented, cx } from '../../components/ui'
import { feedback, play } from '../../lib/sound'
import { track } from '../../lib/track'
import { today } from '../../lib/firebase/data'
import { useProfileState } from '../../lib/useProfileState'

interface Habit { id: string; label: string; emoji: string; prayer?: string; custom?: boolean }
interface DeedState { custom: Habit[]; hidden: string[]; days: Record<string, string[]> }
const INIT: DeedState = { custom: [], hidden: [], days: {} }

const BUILTIN: Habit[] = [
  { id: 'fajr', label: 'Fajr', emoji: '🌄', prayer: 'fajr' },
  { id: 'dhuhr', label: 'Dhuhr', emoji: '☀️', prayer: 'dhuhr' },
  { id: 'asr', label: 'Asr', emoji: '🌤️', prayer: 'asr' },
  { id: 'maghrib', label: 'Maghrib', emoji: '🌅', prayer: 'maghrib' },
  { id: 'isha', label: 'Isha', emoji: '🌙', prayer: 'isha' },
  { id: 'quran', label: 'Read Quran', emoji: '📖' },
  { id: 'dhikr', label: 'Morning/evening dhikr', emoji: '📿' },
  { id: 'charity', label: 'Gave charity', emoji: '💝' },
  { id: 'parents', label: 'Kind to parents', emoji: '👪' },
  { id: 'kindness', label: 'Helped someone', emoji: '🤝' },
  { id: 'fasting', label: 'Voluntary fast', emoji: '🌾' },
  { id: 'dua', label: 'Made dua for others', emoji: '🤲' },
  { id: 'sunnah', label: 'Sunnah prayers', emoji: '🕌' },
  { id: 'tongue', label: 'No backbiting', emoji: '🤐' },
]
const EMOJIS = ['⭐', '💧', '🏃', '📚', '🌱', '🍽️', '🛏️', '🧹', '💬', '❤️', '🎯', '🕊️']

const dkey = (d: Date) => today(d)
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }

export default function DeedTracker() {
  const [s, setS] = useProfileState<DeedState>('deeds', INIT)
  const [view, setView] = useState<'today' | 'week' | 'month'>('today')
  const [date, setDate] = useState(() => new Date())
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })
  const [adding, setAdding] = useState(false)
  const [newLabel, setNewLabel] = useState('')
  const [newEmoji, setNewEmoji] = useState(EMOJIS[0])
  const [edit, setEdit] = useState(false)

  const habits = useMemo(() => [...BUILTIN, ...s.custom].filter((h) => !s.hidden.includes(h.id)), [s.custom, s.hidden])
  const key = dkey(date)
  const isToday = key === today()
  const doneToday = s.days[key] ?? []
  const n = habits.length || 1
  const score = (k: string) => (s.days[k] ?? []).filter((id) => habits.some((h) => h.id === id)).length

  const streak = useMemo(() => {
    let st = 0
    let d = new Date()
    if (!score(dkey(d))) d = addDays(d, -1)
    while (score(dkey(d)) > 0) { st++; d = addDays(d, -1) }
    return st
  }, [s.days, habits])
  const habitStreak = (id: string) => {
    let st = 0, d = new Date()
    if (!(s.days[dkey(d)] ?? []).includes(id)) d = addDays(d, -1)
    while ((s.days[dkey(d)] ?? []).includes(id)) { st++; d = addDays(d, -1) }
    return st
  }

  const toggle = (h: Habit) => {
    const on = !doneToday.includes(h.id)
    setS((p) => {
      const cur = p.days[key] ?? []
      return { ...p, days: { ...p.days, [key]: on ? [...cur, h.id] : cur.filter((x) => x !== h.id) } }
    })
    if (!on) { play('tap'); return }
    const all = doneToday.length + 1 >= habits.length
    feedback(all ? 'complete' : 'correct', all ? [20, 40, 20] : 10)
    if (isToday) {
      void track(h.prayer ? { type: 'prayer', prayer: h.prayer, xp: 5, label: `Prayed ${h.label}` } : { type: 'dhikr', count: 0, xp: 3, label: `Good deed: ${h.label}` }, { celebrate: !all })
      if (all) void track({ type: 'dhikr', count: 0, xp: 20, label: 'Every good deed today!' })
    }
  }

  const addHabit = () => {
    const label = newLabel.trim()
    if (!label) return
    setS((p) => ({ ...p, custom: [...p.custom, { id: `c-${Date.now().toString(36)}`, label, emoji: newEmoji, custom: true }] }))
    setNewLabel(''); setAdding(false); feedback('correct')
  }
  const remove = (h: Habit) => {
    setS((p) => (h.custom ? { ...p, custom: p.custom.filter((c) => c.id !== h.id) } : { ...p, hidden: [...p.hidden, h.id] }))
    play('stop')
  }

  const week = Array.from({ length: 7 }, (_, i) => addDays(date, i - 6))
  const first = month
  const lead = (first.getDay() + 6) % 7
  const daysIn = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells = [...Array(lead).fill(null), ...Array.from({ length: daysIn }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))] as (Date | null)[]
  const heat = (r: number) => (r <= 0 ? 'bg-surface-2' : r < 0.25 ? 'bg-brand/20' : r < 0.5 ? 'bg-brand/40' : r < 0.75 ? 'bg-brand/65' : 'bg-brand')
  const monthTotal = cells.filter(Boolean).reduce((a, d) => a + score(dkey(d as Date)), 0)
  const best = Math.max(0, ...Object.keys(s.days).map((k) => score(k)))

  return (
    <div className="pb-10">
      <PageHeader title="Good deeds" subtitle="Build habits that please Allah, one day at a time" />

      <div className="mb-4 grid grid-cols-3 gap-2">
        <Card className="p-3 text-center"><Ring value={doneToday.length / n} size={56} stroke={6}>{doneToday.length}</Ring><div className="mt-1 text-xs text-muted">{isToday ? 'Today' : 'This day'}</div></Card>
        <Card className="p-3 text-center"><div className="grid h-14 place-items-center text-2xl font-black text-gold"><span className="flex items-center gap-1"><Flame className="fill-gold" size={22} />{streak}</span></div><div className="mt-1 text-xs text-muted">Day streak</div></Card>
        <Card className="p-3 text-center"><div className="grid h-14 place-items-center text-2xl font-black"><span className="flex items-center gap-1"><Trophy size={20} className="text-gold" />{best}</span></div><div className="mt-1 text-xs text-muted">Best day</div></Card>
      </div>

      <Segmented value={view} onChange={setView} className="mb-4" options={[{ value: 'today', label: 'Checklist' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />

      {view === 'today' && (
        <>
          <div className="mb-3 flex items-center justify-between">
            <button className="rounded-lg p-2 hover:bg-surface-2" onClick={() => { setDate((d) => addDays(d, -1)); play('tap') }} aria-label="Previous day"><ChevronLeft /></button>
            <div className="text-center">
              <div className="font-bold">{isToday ? 'Today' : date.toLocaleDateString(undefined, { weekday: 'long' })}</div>
              <div className="text-xs text-muted">{date.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</div>
            </div>
            <button className="rounded-lg p-2 hover:bg-surface-2 disabled:opacity-30" disabled={isToday} onClick={() => { setDate((d) => addDays(d, 1)); play('tap') }} aria-label="Next day"><ChevronRight /></button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {habits.map((h) => {
              const on = doneToday.includes(h.id)
              const hs = habitStreak(h.id)
              return (
                <div key={h.id} className="relative">
                  <button onClick={() => toggle(h)}
                    className={cx('flex w-full items-center gap-2 rounded-2xl border p-3 text-left transition active:scale-95', on ? 'border-brand bg-brand text-brand-ink shadow-md' : 'border-line bg-surface hover:bg-surface-2')}>
                    <span className={cx('text-2xl transition', on && 'animate-pop')}>{h.emoji}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold leading-tight">{h.label}</span>
                      {hs > 1 && <span className={cx('text-[11px] font-semibold', on ? 'opacity-80' : 'text-gold')}>🔥 {hs} days</span>}
                    </span>
                  </button>
                  {edit && (
                    <button onClick={() => remove(h)} className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-danger text-white shadow" aria-label={`Remove ${h.label}`}><Trash2 size={12} /></button>
                  )}
                </div>
              )
            })}
          </div>
          <div className="mt-4 flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={() => setAdding(true)}><Plus size={16} /> Add habit</Button>
            <Button variant="outline" onClick={() => setEdit((e) => !e)}>{edit ? 'Done' : 'Edit'}</Button>
            {s.hidden.length > 0 && edit && <Button variant="ghost" onClick={() => setS((p) => ({ ...p, hidden: [] }))}>Restore</Button>}
          </div>
        </>
      )}

      {view === 'week' && (
        <Section title={`${week[0].toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} – ${week[6].toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`}
          action={<div className="flex"><button className="rounded-lg p-1.5 hover:bg-surface-2" onClick={() => setDate((d) => addDays(d, -7))}><ChevronLeft size={18} /></button><button className="rounded-lg p-1.5 hover:bg-surface-2 disabled:opacity-30" disabled={isToday} onClick={() => setDate((d) => { const x = addDays(d, 7); return x > new Date() ? new Date() : x })}><ChevronRight size={18} /></button></div>}>
          <Card className="overflow-x-auto p-3">
            <table className="w-full border-separate border-spacing-1 text-sm">
              <thead>
                <tr>
                  <th />
                  {week.map((d) => <th key={+d} className={cx('text-center text-[11px] font-semibold text-muted', dkey(d) === today() && 'text-brand')}>{d.toLocaleDateString(undefined, { weekday: 'narrow' })}<div>{d.getDate()}</div></th>)}
                </tr>
              </thead>
              <tbody>
                {habits.map((h) => (
                  <tr key={h.id}>
                    <td className="max-w-28 truncate pr-1 text-xs"><span className="mr-1">{h.emoji}</span>{h.label}</td>
                    {week.map((d) => {
                      const on = (s.days[dkey(d)] ?? []).includes(h.id)
                      return <td key={+d}><div className={cx('mx-auto h-6 w-6 rounded-md', on ? 'bg-brand' : 'bg-surface-2')} /></td>
                    })}
                  </tr>
                ))}
                <tr>
                  <td className="pt-1 text-xs font-bold">Total</td>
                  {week.map((d) => <td key={+d} className="pt-1 text-center text-xs font-bold">{score(dkey(d))}</td>)}
                </tr>
              </tbody>
            </table>
          </Card>
        </Section>
      )}

      {view === 'month' && (
        <Section title={month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
          action={<div className="flex"><button className="rounded-lg p-1.5 hover:bg-surface-2" onClick={() => setMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))}><ChevronLeft size={18} /></button><button className="rounded-lg p-1.5 hover:bg-surface-2" onClick={() => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))}><ChevronRight size={18} /></button></div>}>
          <Card className="p-3">
            <div className="mb-1 grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-muted">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <div key={i}>{d}</div>)}</div>
            <div className="grid grid-cols-7 gap-1.5">
              {cells.map((d, i) => d ? (
                <button key={i} onClick={() => { if (d <= new Date()) { setDate(d); setView('today'); play('tap') } }}
                  title={`${score(dkey(d))} deeds`}
                  className={cx('grid aspect-square place-items-center rounded-lg text-xs font-semibold transition hover:scale-105', heat(score(dkey(d)) / n), score(dkey(d)) / n >= 0.5 ? 'text-brand-ink' : 'text-ink', dkey(d) === today() && 'ring-2 ring-gold')}>
                  {d.getDate()}
                </button>
              ) : <div key={i} />)}
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-muted">
              <span>{monthTotal} deeds this month</span>
              <span className="flex items-center gap-1">Less {[0, 0.2, 0.4, 0.6, 1].map((r) => <span key={r} className={cx('h-3 w-3 rounded', heat(r))} />)} More</span>
            </div>
          </Card>
        </Section>
      )}

      {streak >= 3 && <p className="mt-4 text-center"><Pill tone="gold"><Flame size={12} /> Consistent deeds, even small ones, are most beloved to Allah (Sahih al-Bukhari 6464)</Pill></p>}

      <Modal open={adding} onClose={() => setAdding(false)} title="New habit">
        <Input label="Habit" placeholder="e.g. Drink water, call grandparents" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addHabit()} autoFocus />
        <div className="mt-3 grid grid-cols-6 gap-2">
          {EMOJIS.map((e) => (
            <button key={e} onClick={() => { setNewEmoji(e); play('tap') }} className={cx('grid aspect-square place-items-center rounded-xl text-2xl', newEmoji === e ? 'bg-brand-soft ring-2 ring-brand' : 'bg-surface-2')}>{e}</button>
          ))}
        </div>
        <Button className="mt-4 w-full" disabled={!newLabel.trim()} onClick={addHabit}>Add</Button>
      </Modal>
    </div>
  )
}
