import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Brain, Check, GraduationCap, LayoutGrid, RotateCcw, Search, Sparkles, X } from 'lucide-react'
import { Button, Card, Empty, Modal, PageHeader, Progress, Segmented, Spinner, cx } from '../../components/ui'
import { useProfileState } from '../../lib/useProfileState'
import { track } from '../../lib/track'
import { feedback, play } from '../../lib/sound'

interface Name { number: number; name: string; transliteration: string; meaning: string }

async function getNames(): Promise<Name[]> {
  const r = await fetch('https://api.aladhan.com/v1/asmaAlHusna')
  if (!r.ok) throw new Error('Failed to load')
  const j = (await r.json()) as { data: { number: number; name: string; transliteration: string; en: { meaning: string } }[] }
  return j.data.map((n) => ({ number: n.number, name: n.name, transliteration: n.transliteration, meaning: n.en?.meaning ?? '' }))
}

const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }

type Mode = 'grid' | 'learn' | 'quiz'

export default function Names() {
  const q = useQuery({ queryKey: ['asmaAlHusna'], queryFn: getNames, staleTime: Infinity })
  const [mode, setMode] = useState<Mode>('grid')
  const [learned, setLearned] = useProfileState<number[]>('namesLearned', [])
  const toggleLearned = (n: number, on?: boolean) => setLearned((v) => {
    const has = v.includes(n)
    const want = on ?? !has
    return want ? (has ? v : [...v, n]) : v.filter((x) => x !== n)
  })

  return (
    <div>
      <PageHeader title="99 Names of Allah" subtitle="al-Asma' al-Husna · source: aladhan.com" back />
      <Card className="pattern-bg mb-4 flex items-center gap-4">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand text-2xl font-black text-brand-ink">99</div>
        <div className="flex-1">
          <div className="text-sm font-semibold">{learned.length} / 99 learned</div>
          <Progress value={learned.length / 99} tone="gold" className="mt-1" />
        </div>
      </Card>
      <Segmented
        className="mb-5"
        value={mode}
        onChange={setMode}
        options={[
          { value: 'grid', label: <span className="inline-flex items-center gap-1"><LayoutGrid size={14} /> Browse</span> },
          { value: 'learn', label: <span className="inline-flex items-center gap-1"><Brain size={14} /> Learn</span> },
          { value: 'quiz', label: <span className="inline-flex items-center gap-1"><GraduationCap size={14} /> Quiz</span> },
        ]}
      />
      {q.isLoading && <Spinner label="Loading the Names…" />}
      {q.isError && <Empty icon="📡" title="Couldn't load the Names" desc="Check your connection." action={<Button onClick={() => void q.refetch()}>Retry</Button>} />}
      {q.data && mode === 'grid' && <Grid names={q.data} learned={learned} toggle={toggleLearned} />}
      {q.data && mode === 'learn' && <Learn names={q.data} learned={learned} mark={(n) => toggleLearned(n, true)} />}
      {q.data && mode === 'quiz' && <Quiz names={q.data} mark={(n) => toggleLearned(n, true)} />}
    </div>
  )
}

function Grid({ names, learned, toggle }: { names: Name[]; learned: number[]; toggle: (n: number) => void }) {
  const [s, setS] = useState('')
  const [open, setOpen] = useState<Name | null>(null)
  const list = useMemo(() => {
    const t = s.trim().toLowerCase()
    return t ? names.filter((n) => n.transliteration.toLowerCase().includes(t) || n.meaning.toLowerCase().includes(t) || String(n.number) === t || n.name.includes(s.trim())) : names
  }, [names, s])
  return (
    <>
      <div className="relative mb-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
        <input value={s} onChange={(e) => setS(e.target.value)} placeholder="Search by name or meaning" className="h-11 w-full rounded-xl border border-line bg-surface pl-10 pr-3 text-ink outline-none focus:border-brand" />
      </div>
      {!list.length && <Empty icon="🔍" title="No match" />}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {list.map((n) => {
          const isL = learned.includes(n.number)
          return (
            <button
              key={n.number}
              onClick={() => { play('flip'); setOpen(n) }}
              className={cx('group relative overflow-hidden rounded-2xl border bg-surface p-3 text-center transition hover:-translate-y-0.5 hover:shadow-md active:scale-[.98]', isL ? 'border-gold/60' : 'border-line')}
            >
              <span className="absolute left-2 top-2 text-[10px] font-bold text-muted">{n.number}</span>
              {isL && <Check size={14} className="absolute right-2 top-2 text-gold" />}
              <div className="arabic mt-2 text-3xl leading-[1.7] text-brand">{n.name}</div>
              <div className="text-sm font-semibold">{n.transliteration}</div>
              <div className="line-clamp-2 text-xs text-muted">{n.meaning}</div>
            </button>
          )
        })}
      </div>
      <Modal open={!!open} onClose={() => setOpen(null)} title={open ? `Name ${open.number} of 99` : ''}>
        {open && (
          <div className="text-center">
            <div className="pattern-bg rounded-2xl py-6">
              <div className="arabic text-6xl leading-[1.6] text-brand">{open.name}</div>
            </div>
            <div className="mt-4 text-2xl font-extrabold">{open.transliteration}</div>
            <div className="text-muted">{open.meaning}</div>
            <div className="mt-5 flex justify-center gap-2">
              <Button variant="outline" disabled={open.number <= 1} onClick={() => { play('flip'); setOpen(names[open.number - 2]) }}>‹</Button>
              <Button
                variant={learned.includes(open.number) ? 'secondary' : 'gold'}
                onClick={() => { const was = learned.includes(open.number); toggle(open.number); if (!was) feedback('correct', 12) }}
              >
                {learned.includes(open.number) ? <><Check size={16} /> Learned</> : <><Sparkles size={16} /> Mark as learned</>}
              </Button>
              <Button variant="outline" disabled={open.number >= names.length} onClick={() => { play('flip'); setOpen(names[open.number]) }}>›</Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}

function Learn({ names, learned, mark }: { names: Name[]; learned: number[]; mark: (n: number) => void }) {
  const [onlyNew, setOnlyNew] = useState(true)
  const [round, setRound] = useState(0)
  const deck = useMemo(() => {
    const pool = onlyNew ? names.filter((n) => !learned.includes(n.number)) : names
    return (pool.length ? pool : names).slice(0, 10)
  }, [names, onlyNew, round])
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [got, setGot] = useState(0)
  const card = deck[i]

  const next = (knew: boolean) => {
    if (knew) { mark(card.number); setGot((g) => g + 1); feedback('correct', 10) } else play('flip')
    setFlipped(false)
    if (i + 1 >= deck.length) {
      setI(deck.length)
      play('complete')
      void track({ type: 'names', count: got + (knew ? 1 : 0), xp: 5 + (got + (knew ? 1 : 0)), label: 'Names flashcards' })
    } else setTimeout(() => setI(i + 1), 150)
  }

  if (i >= deck.length) {
    return (
      <Card className="animate-pop py-8 text-center">
        <div className="text-5xl">📿</div>
        <div className="mt-2 text-xl font-bold">Session complete</div>
        <p className="text-muted">You knew {got} of {deck.length}.</p>
        <Button className="mt-4" onClick={() => { setI(0); setGot(0); setRound((r) => r + 1); play('start') }}><RotateCcw size={16} /> Another round</Button>
      </Card>
    )
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="text-muted">Card {i + 1} / {deck.length}</span>
        <label className="flex items-center gap-2 text-muted"><input type="checkbox" checked={onlyNew} onChange={(e) => { setOnlyNew(e.target.checked); setI(0); setGot(0) }} /> New names only</label>
      </div>
      <Progress value={i / deck.length} className="mb-4" />
      <button onClick={() => { play('flip'); setFlipped((f) => !f) }} className="block w-full [perspective:1200px]" aria-label="Flip card">
        <div className="relative h-72 w-full transition-transform duration-500 [transform-style:preserve-3d]" style={{ transform: flipped ? 'rotateY(180deg)' : undefined }}>
          <div className="pattern-bg absolute inset-0 grid place-items-center rounded-3xl border border-line bg-surface shadow-md [backface-visibility:hidden]">
            <div>
              <div className="arabic text-6xl leading-[1.6] text-brand">{card.name}</div>
              <div className="mt-2 text-xs text-muted">Tap to reveal the meaning</div>
            </div>
          </div>
          <div className="absolute inset-0 grid place-items-center rounded-3xl border border-gold/50 bg-surface p-6 shadow-md [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <div>
              <div className="text-xs font-bold text-muted">#{card.number}</div>
              <div className="text-3xl font-extrabold">{card.transliteration}</div>
              <div className="mt-1 text-lg text-muted">{card.meaning}</div>
            </div>
          </div>
        </div>
      </button>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button variant="outline" size="lg" onClick={() => next(false)} sound={false}><RotateCcw size={18} /> Still learning</Button>
        <Button size="lg" onClick={() => next(true)} disabled={!flipped} sound={false}><Check size={18} /> I knew it</Button>
      </div>
    </div>
  )
}

const QUIZ_LEN = 10

function Quiz({ names, mark }: { names: Name[]; mark: (n: number) => void }) {
  const make = () => shuffle(names).slice(0, QUIZ_LEN).map((n, k) => {
    const reverse = k % 3 === 2
    const opts = shuffle([n, ...shuffle(names.filter((x) => x.number !== n.number && x.meaning !== n.meaning)).slice(0, 3)])
    return { n, opts, reverse }
  })
  const [qs, setQs] = useState(make)
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const cur = qs[i]

  const answer = (num: number) => {
    if (pick !== null) return
    setPick(num)
    const ok = num === cur.n.number
    if (ok) { setScore((s) => s + 1); setStreak((s) => s + 1); feedback(streak + 1 >= 3 ? 'streak' : 'correct', 12); mark(cur.n.number) }
    else { setStreak(0); feedback('wrong', [40, 30, 40]) }
    setTimeout(() => {
      setPick(null)
      if (i + 1 >= qs.length) {
        const final = score + (ok ? 1 : 0)
        setI(qs.length)
        play(final >= 8 ? 'levelup' : 'complete')
        void track({ type: 'names', count: final, xp: final * 2, accuracy: final / qs.length, label: 'Names quiz' })
      } else setI(i + 1)
    }, ok ? 700 : 1300)
  }

  if (i >= qs.length) {
    const pct = score / qs.length
    return (
      <Card className="animate-pop py-8 text-center">
        <div className="text-5xl">{pct >= 0.8 ? '🏆' : pct >= 0.5 ? '🌟' : '💪'}</div>
        <div className="mt-2 text-3xl font-black">{score} / {qs.length}</div>
        <p className="text-muted">{pct >= 0.8 ? "Excellent, ma sha' Allah!" : pct >= 0.5 ? 'Good effort, keep going!' : 'Keep practising with Learn mode.'}</p>
        <Button className="mt-4" onClick={() => { setQs(make()); setI(0); setScore(0); setStreak(0); play('start') }}><RotateCcw size={16} /> Play again</Button>
      </Card>
    )
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="text-muted">Question {i + 1} / {qs.length}</span>
        <span className="font-semibold">Score {score}{streak >= 2 && <span className="ml-2 text-gold">🔥 {streak}</span>}</span>
      </div>
      <Progress value={i / qs.length} className="mb-4" />
      <Card key={i} className="animate-pop pattern-bg mb-4 py-8 text-center">
        {cur.reverse ? (
          <>
            <div className="text-xs font-semibold uppercase tracking-wide text-muted">Which Name means</div>
            <div className="mt-2 text-2xl font-extrabold">{cur.n.meaning}</div>
          </>
        ) : (
          <>
            <div className="arabic text-6xl leading-[1.6] text-brand">{cur.n.name}</div>
            <div className="mt-1 text-xs font-semibold uppercase tracking-wide text-muted">What does this Name mean?</div>
          </>
        )}
      </Card>
      <div className="grid gap-2">
        {cur.opts.map((o) => {
          const isRight = o.number === cur.n.number
          const state = pick === null ? 'idle' : isRight ? 'right' : pick === o.number ? 'wrong' : 'dim'
          return (
            <button
              key={o.number}
              onClick={() => answer(o.number)}
              className={cx(
                'flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-semibold transition active:scale-[.98]',
                state === 'idle' && 'border-line bg-surface hover:border-brand',
                state === 'right' && 'animate-pop border-ok bg-ok/10 text-ok',
                state === 'wrong' && 'border-danger bg-danger/10 text-danger',
                state === 'dim' && 'border-line bg-surface opacity-50',
              )}
            >
              <span className="flex-1">{cur.reverse ? <span className="arabic text-2xl">{o.name}</span> : o.meaning}</span>
              {state === 'right' && <Check size={20} />}
              {state === 'wrong' && <X size={20} />}
            </button>
          )
        })}
      </div>
      {pick !== null && <p className="mt-3 text-center text-sm text-muted">{cur.n.name} · <b>{cur.n.transliteration}</b>: {cur.n.meaning}</p>}
    </div>
  )
}
