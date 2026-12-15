import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { BookOpen, CalendarCheck, Check, PartyPopper, RotateCcw, Target } from 'lucide-react'
import { Button, Card, Input, Modal, PageHeader, Pill, Progress, Ring, Section, Segmented, cx } from '../../components/ui'
import { feedback, play } from '../../lib/sound'
import { track } from '../../lib/track'
import { today } from '../../lib/firebase/data'
import { useProfileState } from '../../lib/useProfileState'
import { TOTAL_PAGES } from '../../lib/quran/api'

interface Plan { days: number; start: string; done: number[]; finished?: string; count: number }
const NONE: Plan = { days: 0, start: '', done: [], count: 0 }
const PRESETS = [7, 15, 30, 60]

function range(d: number, n: number): [number, number] {
  return [Math.round(((d - 1) * TOTAL_PAGES) / n) + 1, Math.round((d * TOTAL_PAGES) / n)]
}
const juzStart = (j: number) => (j === 1 ? 1 : (j - 1) * 20 + 2)
const juzEnd = (j: number) => (j === 30 ? TOTAL_PAGES : j * 20 + 1)
const juzOfPage = (p: number) => (p <= 21 ? 1 : Math.min(30, Math.floor((p - 2) / 20) + 1))

const daysBetween = (a: string, b: string) => Math.round((new Date(b).getTime() - new Date(a).getTime()) / 864e5)

export default function Khatm() {
  const [plan, setPlan] = useProfileState<Plan>('khatm', NONE)
  const [choice, setChoice] = useState<string>('30')
  const [custom, setCustom] = useState('45')
  const [celebrate, setCelebrate] = useState(false)
  const [view, setView] = useState<'days' | 'juz'>('days')

  const dayNo = plan.days ? Math.min(plan.days, daysBetween(plan.start, today()) + 1) : 0
  const pct = plan.days ? plan.done.length / plan.days : 0
  const nextDay = useMemo(() => {
    for (let d = 1; d <= plan.days; d++) if (!plan.done.includes(d)) return d
    return 0
  }, [plan])
  const behind = plan.days ? Math.max(0, dayNo - plan.done.length) : 0

  const start = () => {
    const n = choice === 'custom' ? Math.max(1, Math.min(365, parseInt(custom) || 30)) : Number(choice)
    setPlan((p) => ({ days: n, start: today(), done: [], count: p.count }))
    feedback('start', 15)
  }
  const toggle = (d: number) => {
    const on = !plan.done.includes(d)
    const done = on ? [...plan.done, d] : plan.done.filter((x) => x !== d)
    const complete = on && done.length === plan.days
    setPlan((p) => ({ ...p, done, finished: complete ? today() : undefined, count: p.count + (complete ? 1 : 0) }))
    if (!on) { play('tap'); return }
    const [a, b] = range(d, plan.days)
    if (complete) {
      feedback('levelup', [40, 60, 40, 60, 80])
      setCelebrate(true)
      void track({ type: 'read', xp: 300, label: 'Completed a khatm of the Quran' })
    } else {
      feedback('complete', 15)
      void track({ type: 'read', xp: Math.min(40, 5 + Math.round((b - a + 1) / 2)), minutes: Math.round((b - a + 1) * 1.5), label: `Khatm day ${d}: pages ${a}–${b}` })
    }
  }

  if (!plan.days) {
    return (
      <div className="pb-10">
        <PageHeader title="Khatm planner" subtitle="Plan to finish the whole Quran" />
        <Card className="mb-5 bg-gradient-to-br from-brand-soft to-surface text-center">
          <Target className="mx-auto mb-2 text-brand" size={40} />
          <div className="text-lg font-extrabold">How many days for your khatm?</div>
          <p className="text-sm text-muted">{TOTAL_PAGES} pages · 30 juz · 114 surahs</p>
        </Card>
        <Segmented value={choice} onChange={(v) => setChoice(v)} className="mb-3"
          options={[...PRESETS.map((d) => ({ value: String(d), label: `${d}d` })), { value: 'custom', label: 'Custom' }]} />
        {choice === 'custom' && <Input label="Number of days" type="number" min={1} max={365} value={custom} onChange={(e) => setCustom(e.target.value)} className="mb-3" />}
        <Card className="mb-4">
          {(() => {
            const n = choice === 'custom' ? Math.max(1, parseInt(custom) || 1) : Number(choice)
            const per = TOTAL_PAGES / n
            return (
              <div className="grid grid-cols-3 gap-2 text-center">
                <div><div className="text-2xl font-extrabold text-brand">{Math.ceil(per)}</div><div className="text-xs text-muted">pages / day</div></div>
                <div><div className="text-2xl font-extrabold text-gold">{(30 / n).toFixed(n > 30 ? 2 : 1)}</div><div className="text-xs text-muted">juz / day</div></div>
                <div><div className="text-2xl font-extrabold">{Math.ceil(per * 1.5)}</div><div className="text-xs text-muted">min / day*</div></div>
              </div>
            )
          })()}
          <p className="mt-2 text-center text-xs text-muted">*about 1.5 minutes per page at a steady pace</p>
        </Card>
        <Button size="lg" className="w-full" onClick={start}><CalendarCheck size={18} /> Start my plan</Button>
      </div>
    )
  }

  const [ta, tb] = nextDay ? range(nextDay, plan.days) : [1, 1]

  return (
    <div className="pb-10">
      <PageHeader title="Khatm planner" subtitle={`${plan.days}-day plan · started ${new Date(plan.start).toLocaleDateString()}`}
        right={plan.count > 0 ? <Pill tone="gold">🏆 {plan.count} khatm{plan.count > 1 ? 's' : ''}</Pill> : undefined} />

      <Card className="mb-4 flex items-center gap-4">
        <Ring value={pct} size={84} stroke={9}>{Math.round(pct * 100)}%</Ring>
        <div className="min-w-0 flex-1">
          <div className="font-bold">{plan.done.length} of {plan.days} days done</div>
          <div className="text-sm text-muted">Day {dayNo} of your plan</div>
          {behind > 0 ? <Pill tone="danger" className="mt-1">{behind} day{behind > 1 ? 's' : ''} behind</Pill> : <Pill className="mt-1">On track</Pill>}
        </div>
      </Card>

      {nextDay > 0 && (
        <div className="mb-5 rounded-3xl bg-gradient-to-br from-brand to-teal-700 p-5 text-white shadow-lg">
          <div className="text-sm font-semibold text-white/80">Today’s portion · day {nextDay}</div>
          <div className="text-2xl font-extrabold">Pages {ta}–{tb}</div>
          <div className="text-sm text-white/80">{tb - ta + 1} pages · juz {juzOfPage(ta)}{juzOfPage(tb) !== juzOfPage(ta) ? `–${juzOfPage(tb)}` : ''}</div>
          <div className="mt-3 flex gap-2">
            <Link to={`/quran/page/${ta}`} onClick={() => play('start')} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-bold text-teal-800"><BookOpen size={16} /> Read today’s portion</Link>
            <button onClick={() => toggle(nextDay)} className="inline-flex items-center gap-1 rounded-xl bg-white/20 px-4 py-2 text-sm font-semibold"><Check size={16} /> Done</button>
          </div>
        </div>
      )}

      <Section title="Checklist" action={<Segmented value={view} onChange={setView} options={[{ value: 'days', label: 'By day' }, { value: 'juz', label: 'By juz' }]} />}>
        {view === 'days' ? (
          <div className="space-y-1.5">
            {Array.from({ length: plan.days }, (_, i) => i + 1).map((d) => {
              const [a, b] = range(d, plan.days)
              const on = plan.done.includes(d)
              return (
                <div key={d} className={cx('flex items-center gap-3 rounded-xl border px-3 py-2', on ? 'border-brand/40 bg-brand-soft/50' : 'border-line bg-surface', d === nextDay && 'ring-2 ring-gold')}>
                  <button onClick={() => toggle(d)} aria-label={`Day ${d}`} className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-lg border-2 transition active:scale-90', on ? 'animate-pop border-brand bg-brand text-brand-ink' : 'border-line')}>
                    {on && <Check size={16} strokeWidth={3} />}
                  </button>
                  <div className="flex-1 text-sm"><b>Day {d}</b> <span className="text-muted">· pages {a}–{b}</span></div>
                  <Link to={`/quran/page/${a}`} className="rounded-lg bg-surface-2 px-2.5 py-1.5 text-xs font-semibold text-brand">Read</Link>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-6">
            {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => {
              const first = juzStart(j)
              const last = juzEnd(j)
              const days = Array.from({ length: plan.days }, (_, i) => i + 1).filter((d) => { const [a, b] = range(d, plan.days); return a <= last && b >= first })
              const share = days.length ? days.filter((d) => plan.done.includes(d)).length / days.length : 0
              return (
                <Link key={j} to={`/quran/page/${first}`} className={cx('relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-xl border text-sm font-bold', share >= 1 ? 'border-brand bg-brand text-brand-ink' : 'border-line bg-surface')}>
                  {share > 0 && share < 1 && <span className="absolute inset-x-0 bottom-0 bg-brand-soft" style={{ height: `${share * 100}%` }} />}
                  <span className="relative">{j}</span>
                  <span className="relative text-[10px] font-medium opacity-70">juz</span>
                </Link>
              )
            })}
          </div>
        )}
      </Section>

      <Progress value={pct} className="mb-4" />
      <Button variant="outline" className="w-full" onClick={() => { if (confirm('Start a new plan? Current progress will be cleared.')) { setPlan((p) => ({ ...NONE, count: p.count })); play('flip') } }}>
        <RotateCcw size={16} /> New plan
      </Button>

      <Modal open={celebrate} onClose={() => setCelebrate(false)} title="Khatm complete!">
        <div className="py-4 text-center">
          <div className="animate-pop text-6xl">🎉📖✨</div>
          <PartyPopper className="mx-auto my-3 text-gold" size={40} />
          <p className="text-lg font-extrabold">MashaAllah! You finished the whole Quran.</p>
          <p className="mt-1 text-sm text-muted">It is a beloved practice to make dua upon completing the Quran, and to begin again.</p>
          <Button className="mt-4 w-full" onClick={() => { setCelebrate(false); setPlan((p) => ({ ...NONE, count: p.count })) }}>Start a new khatm</Button>
        </div>
      </Modal>
    </div>
  )
}
