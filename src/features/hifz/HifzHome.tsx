import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowRight, Brain, CalendarClock, Flame, Pencil, RotateCcw, Sparkles, Target } from 'lucide-react'
import { type Chapter } from '../../lib/quran/api'
import { dueCards, strength } from '../../lib/srs/fsrs'
import { useActiveProfile } from '../../stores/auth'
import { Button, Card, Modal, PageHeader, Pill, Ring, Section, Segmented, Select, Spinner, cx } from '../../components/ui'
import { play } from '../../lib/sound'
import { toast } from '../../components/toast'
import { Flourish, Star8, useChapters } from '../quran/parts'
import {
  KIDS_START, firstUnmemorized, goalLabel, newChunks, practiceUrl, scopeKeys, surahStats, useHifzCards, useHifzGoal, useHifzToday, type HifzGoal,
} from './hifz'

export default function HifzHome() {
  const chapters = useChapters()
  const [cards, , cardsReady] = useHifzCards()
  const [goal, setGoal, goalReady] = useHifzGoal()
  const [today] = useHifzToday()
  const profile = useActiveProfile()
  const [editGoal, setEditGoal] = useState(false)
  const nav = useNavigate()
  const list = useMemo(() => chapters.data ?? [], [chapters.data])

  const due = useMemo(() => dueCards(cards), [cards])
  const memorizedCount = Object.keys(cards).length
  const scope = useMemo(() => (goal ? scopeKeys(goal, list) : []), [goal, list])
  const scopeDone = useMemo(() => scope.filter((k) => cards[k]).length, [scope, cards])
  const avgStrength = useMemo(() => {
    const ks = Object.values(cards)
    if (!ks.length) return 0
    const now = new Date()
    return ks.reduce((a, c) => a + strength(c, now), 0) / ks.length
  }, [cards])

  const remainingNew = goal ? Math.max(0, goal.daily - today.newDone) : 0
  const chunks = useMemo(() => (goal ? newChunks(goal, list, cards, remainingNew, Math.min(5, Math.max(3, goal.daily))) : []), [goal, list, cards, remainingNew])
  const target = (goal?.daily ?? 0) + today.reviewed + due.length
  const doneToday = today.newDone + today.reviewed
  const dayProgress = target ? doneToday / target : 0

  if (chapters.isLoading || !cardsReady || !goalReady) return <Spinner label="Preparing your hifz plan…" />

  const kid = profile?.ageBand === 'kid'

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Hifz" subtitle="Memorise with spaced repetition — a little every day" />

      <div className="relative mb-5 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-900 to-emerald-950 p-5 text-white shadow-lg sm:p-6">
        <div className="geo absolute inset-0 opacity-60" />
        <div className="absolute -right-10 -top-16 h-52 w-52 rounded-full bg-amber-400/20 blur-3xl" />
        <div className="relative flex flex-wrap items-center gap-5">
          <div className="rounded-full bg-white/10 p-1.5">
            <Ring value={dayProgress} size={112} stroke={10} tone="gold">
              <div className="text-center leading-tight text-white">
                <div className="text-2xl font-extrabold">{Math.round(dayProgress * 100)}%</div>
                <div className="text-[10px] font-medium uppercase tracking-wider text-white/70">today</div>
              </div>
            </Ring>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold uppercase tracking-widest text-amber-200/90">{goal ? goalLabel(goal, list) : 'No goal yet'}</div>
            <div className="mt-1 text-2xl font-extrabold">{memorizedCount.toLocaleString()} ayahs memorised</div>
            {goal && <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-amber-300 transition-all" style={{ width: `${(scope.length ? scopeDone / scope.length : 0) * 100}%` }} /></div>}
            {goal && <div className="mt-1 text-xs text-white/70">{scopeDone} / {scope.length} in your goal</div>}
            <div className="mt-3 flex flex-wrap gap-2 text-sm">
              <span className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1"><Flame size={14} className="text-amber-300" /> {Math.max(today.streak, profile?.streak ?? 0)} day streak</span>
              <span className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1"><Brain size={14} className="text-amber-300" /> {Math.round(avgStrength * 100)}% strength</span>
              <span className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1"><CalendarClock size={14} className="text-amber-300" /> {due.length} due</span>
            </div>
          </div>
        </div>
      </div>

      {!goal ? (
        <GoalSetup chapters={list} kid={kid} onSave={(g) => { setGoal(g); play('complete'); toast('Your hifz goal is set. Bismillah!', 'ok') }} />
      ) : (
        <Section
          title="Today's plan"
          action={<button onClick={() => setEditGoal(true)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium text-brand hover:bg-brand-soft"><Pencil size={14} /> Goal</button>}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Card className={cx('relative overflow-hidden', due.length ? 'border-gold/50' : '')}>
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gold-soft text-gold"><RotateCcw /></div>
                <div className="flex-1">
                  <div className="font-bold">Review</div>
                  <div className="text-sm text-muted">{due.length ? `${due.length} ayah${due.length === 1 ? '' : 's'} due now` : today.reviewed ? `Done — ${today.reviewed} reviewed today` : 'Nothing due right now'}</div>
                </div>
                <Button variant={due.length ? 'gold' : 'outline'} disabled={!due.length} onClick={() => nav('/hifz/review')}>Start</Button>
              </div>
              <p className="mt-2 text-xs text-muted">Reviews come first: they keep what you already know strong.</p>
            </Card>
            <Card>
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand"><Sparkles /></div>
                <div className="flex-1">
                  <div className="font-bold">New ayahs</div>
                  <div className="text-sm text-muted">{today.newDone} / {goal.daily} today</div>
                </div>
                <Target className="text-muted" size={18} />
              </div>
              <div className="mt-3 space-y-2">
                {chunks.length ? chunks.map((c) => {
                  const ch = list.find((x) => x.id === c.chapter)
                  return (
                    <Link key={c.keys[0]} to={practiceUrl(c)} onClick={() => play('start')} className="group flex items-center gap-3 rounded-xl border border-line p-2.5 transition hover:border-brand/50 hover:bg-brand-soft/40">
                      <Star8 size={32}>{c.chapter}</Star8>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold">{ch?.name_simple} {c.from}{c.to !== c.from ? `–${c.to}` : ''}</div>
                        <div className="text-xs text-muted">{c.keys.length} ayah{c.keys.length === 1 ? '' : 's'}</div>
                      </div>
                      <ArrowRight size={16} className="text-brand transition group-hover:translate-x-1" />
                    </Link>
                  )
                }) : (
                  <div className="rounded-xl bg-brand-soft/50 p-3 text-center text-sm font-medium text-brand">
                    {scopeDone >= scope.length && scope.length ? 'Goal complete — mā shāʾ Allāh! Set a new goal.' : 'Daily target reached 🎉 Come back tomorrow, or practise more below.'}
                  </div>
                )}
              </div>
            </Card>
          </div>
        </Section>
      )}

      <Section title="Your Quran" action={<Legend />}>
        <Card className="p-3 sm:p-4">
          <Heatmap chapters={list} onPick={(c) => { play('tap'); nav(`/hifz/practice/${c.id}?from=${firstUnmemorized(c, cards)}&to=${Math.min(c.verses_count, firstUnmemorized(c, cards) + 4)}`) }} cards={cards} />
        </Card>
      </Section>

      <Section title={kid ? 'Great surahs to start with' : 'Starting surahs (Juz ʿAmma)'}>
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
          {KIDS_START.map((id) => {
            const c = list.find((x) => x.id === id)
            if (!c) return null
            const s = surahStats(c, cards)
            return (
              <Link
                key={id}
                to={`/hifz/practice/${id}?from=${firstUnmemorized(c, cards)}&to=${Math.min(c.verses_count, firstUnmemorized(c, cards) + (kid ? 2 : 4))}`}
                onClick={() => play('start')}
                className="relative w-36 shrink-0 overflow-hidden rounded-2xl border border-line bg-surface p-3 transition hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-md"
              >
                {s.share >= 1 && <span className="absolute right-2 top-2 text-sm">⭐</span>}
                <div className="arabic text-2xl leading-tight text-brand">{c.name_arabic}</div>
                <div className="truncate text-sm font-semibold">{c.name_simple}</div>
                <div className="truncate text-xs text-muted">{c.verses_count} ayahs · {c.translated_name.name}</div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2"><div className="h-full rounded-full bg-gold" style={{ width: `${s.share * 100}%` }} /></div>
              </Link>
            )
          })}
        </div>
      </Section>

      <Flourish className="my-6" />
      <p className="text-center text-xs text-muted">Scheduling uses the FSRS spaced-repetition algorithm. Be honest when you grade yourself — that is what makes it work.</p>

      <Modal open={editGoal} onClose={() => setEditGoal(false)} title="Your hifz goal" wide>
        <GoalSetup chapters={list} kid={kid} initial={goal} embedded onSave={(g) => { setGoal(g); setEditGoal(false); toast('Goal updated', 'ok') }} onClear={() => { setGoal(null); setEditGoal(false) }} />
      </Modal>
    </div>
  )
}

function Legend() {
  return (
    <div className="flex items-center gap-1.5 text-[11px] text-muted">
      <span>less</span>
      {[0, 25, 50, 75, 100].map((p) => <span key={p} className="h-3 w-3 rounded-sm" style={{ background: cellColor(p / 100, 1) }} />)}
      <span>more</span>
    </div>
  )
}

function cellColor(share: number, str: number) {
  if (share <= 0) return 'var(--surface-2)'
  const pct = Math.round(18 + share * (35 + 47 * str))
  return `color-mix(in srgb, var(--brand) ${pct}%, var(--surface-2))`
}

function Heatmap({ chapters, cards, onPick }: { chapters: Chapter[]; cards: ReturnType<typeof useHifzCards>[0]; onPick: (c: Chapter) => void }) {
  const now = useMemo(() => new Date(), [])
  const [hover, setHover] = useState<{ c: Chapter; s: ReturnType<typeof surahStats> } | null>(null)
  const stats = useMemo(() => chapters.map((c) => ({ c, s: surahStats(c, cards, now) })), [chapters, cards, now])
  return (
    <div>
      <div className="grid grid-cols-[repeat(12,minmax(0,1fr))] gap-1 sm:grid-cols-[repeat(19,minmax(0,1fr))]">
        {stats.map(({ c, s }) => (
          <button
            key={c.id}
            onClick={() => onPick(c)}
            onMouseEnter={() => setHover({ c, s })}
            onFocus={() => setHover({ c, s })}
            title={`${c.id}. ${c.name_simple} — ${s.memorized}/${c.verses_count} memorised, ${Math.round(s.strength * 100)}% strength`}
            className={cx(
              'relative aspect-square rounded-md text-[9px] font-bold tabular-nums transition hover:z-10 hover:scale-125 hover:shadow-md',
              s.share >= 1 ? 'ring-2 ring-gold' : '',
              s.share > 0.5 ? 'text-white' : 'text-muted',
            )}
            style={{ background: cellColor(s.share, s.strength) }}
          >
            {c.id}
          </button>
        ))}
      </div>
      <div className="mt-3 min-h-10 rounded-xl bg-surface-2/60 px-3 py-2 text-sm">
        {hover ? (
          <div className="flex items-center justify-between gap-2">
            <span className="truncate"><b>{hover.c.name_simple}</b> · {hover.s.memorized}/{hover.c.verses_count} ayahs · {Math.round(hover.s.strength * 100)}% strength</span>
            <span className="arabic text-lg text-brand">{hover.c.name_arabic}</span>
          </div>
        ) : (
          <span className="text-muted">Each square is a surah. Colour shows how much you have memorised and how strong it is. Tap one to practise.</span>
        )}
      </div>
    </div>
  )
}

function GoalSetup({ chapters, kid, initial, onSave, onClear, embedded }: {
  chapters: Chapter[]; kid: boolean; initial?: HifzGoal | null; onSave: (g: HifzGoal) => void; onClear?: () => void; embedded?: boolean
}) {
  const [scope, setScope] = useState<HifzGoal['scope']>(initial?.scope ?? 'juz')
  const [juz, setJuz] = useState(initial?.juz ?? 30)
  const [surah, setSurah] = useState(initial?.surah ?? 67)
  const [fromAyah, setFrom] = useState(initial?.fromAyah ?? 1)
  const [toAyah, setTo] = useState(initial?.toAyah ?? 10)
  const [daily, setDaily] = useState(initial?.daily ?? (kid ? 3 : 5))
  const [order, setOrder] = useState<HifzGoal['order']>(initial?.order ?? (kid ? 'reverse' : 'forward'))
  const ch = chapters.find((c) => c.id === surah)
  const goal: HifzGoal = { scope, juz, surah, fromAyah, toAyah: Math.max(fromAyah, toAyah), daily, order, createdAt: initial?.createdAt ?? Date.now() }
  const total = scopeKeys(goal, chapters).length
  const days = Math.ceil(total / Math.max(1, daily))

  const body = (
    <div className="space-y-4">
      <div>
        <div className="mb-1.5 text-sm font-medium text-muted">What would you like to memorise?</div>
        <Segmented<HifzGoal['scope']>
          value={scope}
          onChange={setScope}
          options={[{ value: 'quran', label: 'Quran' }, { value: 'juz', label: 'A juz' }, { value: 'surah', label: 'A surah' }, { value: 'range', label: 'Custom' }]}
        />
      </div>
      {scope === 'juz' && (
        <Select label="Juz" value={juz} onChange={(e) => setJuz(Number(e.target.value))}>
          {Array.from({ length: 30 }, (_, i) => 30 - i).map((j) => <option key={j} value={j}>Juz {j}{j === 30 ? ' — ʿAmma (great for beginners)' : j === 29 ? ' — Tabarak' : ''}</option>)}
        </Select>
      )}
      {(scope === 'surah' || scope === 'range') && (
        <Select label="Surah" value={surah} onChange={(e) => { setSurah(Number(e.target.value)); setFrom(1); setTo(Math.min(10, chapters.find((c) => c.id === Number(e.target.value))?.verses_count ?? 10)) }}>
          {chapters.map((c) => <option key={c.id} value={c.id}>{c.id}. {c.name_simple} ({c.verses_count})</option>)}
        </Select>
      )}
      {scope === 'range' && ch && (
        <div className="grid grid-cols-2 gap-3">
          <Select label="From ayah" value={fromAyah} onChange={(e) => setFrom(Number(e.target.value))}>
            {Array.from({ length: ch.verses_count }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
          </Select>
          <Select label="To ayah" value={Math.max(fromAyah, toAyah)} onChange={(e) => setTo(Number(e.target.value))}>
            {Array.from({ length: ch.verses_count }, (_, i) => i + 1).filter((n) => n >= fromAyah).map((n) => <option key={n} value={n}>{n}</option>)}
          </Select>
        </div>
      )}
      {(scope === 'quran' || scope === 'juz') && (
        <div>
          <div className="mb-1.5 text-sm font-medium text-muted">Order</div>
          <Segmented<HifzGoal['order']> value={order} onChange={setOrder} options={[{ value: 'forward', label: 'From the start' }, { value: 'reverse', label: 'From the end (An-Nas first)' }]} />
        </div>
      )}
      <label className="block">
        <div className="mb-1 flex justify-between text-sm font-medium"><span className="text-muted">New ayahs per day</span><span className="font-bold text-brand">{daily}</span></div>
        <input type="range" min={1} max={20} value={daily} onChange={(e) => setDaily(Number(e.target.value))} className="w-full accent-[var(--brand)]" />
      </label>
      <div className="flex items-center gap-2 rounded-2xl bg-gold-soft/60 p-3 text-sm">
        <Pill tone="gold">{total} ayahs</Pill>
        <span>≈ {days} day{days === 1 ? '' : 's'} at {daily}/day, plus reviews.</span>
      </div>
      <div className="flex gap-2">
        {onClear && <Button variant="ghost" onClick={onClear}>Clear goal</Button>}
        <Button className="flex-1" disabled={!total} onClick={() => onSave(goal)}>Save goal</Button>
      </div>
    </div>
  )
  if (embedded) return body
  return (
    <Section title="Set your goal">
      <Card className="border-gold/40">{body}</Card>
    </Section>
  )
}
