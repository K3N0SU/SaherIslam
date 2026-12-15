import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Ear, Layers, Puzzle, RotateCcw, Snail, Volume2 } from 'lucide-react'
import { getChapterVerses, getVerse, wordAudio, type Verse } from '../../lib/quran/api'
import { playClip } from '../../lib/audio/player'
import { Button, Card, PageHeader, Pill, Progress, Segmented, Spinner, cx } from '../../components/ui'
import { useProfileState } from '../../lib/useProfileState'
import { useSettings } from '../../stores/settings'
import { feedback, play } from '../../lib/sound'
import { track } from '../../lib/track'
import { pick, shuffle } from './shared'

interface VCard { id: string; text: string; translit: string; meaning: string; audio: string | null; ref: string }
type Box = Record<string, { box: number; due: number }>

const SOURCES = [1, 112, 113, 114, 103, 108]
const DAY = 86400000
const INTERVALS = [0, 0, 1, 3, 7, 14, 30]
const MAX_BOX = 6

const clean = (s: string) => s.replace(/[ۖ-ۭ]/g, '').replace(/\s+/g, '').trim()

async function buildDeck(translationId: number): Promise<VCard[]> {
  const parts = await Promise.all([
    ...SOURCES.map((c) => getChapterVerses(c, translationId)),
    getVerse('2:255', translationId).then((v) => [v]),
    getChapterVerses(67, translationId).then((vs) => vs.slice(0, 5)),
  ])
  const seen = new Set<string>()
  const out: VCard[] = []
  for (const v of parts.flat() as Verse[]) {
    for (const w of v.words) {
      if (w.char_type_name !== 'word' || !w.translation?.text) continue
      const id = clean(w.text_uthmani)
      if (!id || seen.has(id)) continue
      seen.add(id)
      out.push({ id, text: w.text_uthmani, translit: w.transliteration?.text ?? '', meaning: w.translation.text, audio: wordAudio(w), ref: v.verse_key })
    }
  }
  return out
}

export default function Vocab() {
  const translationId = useSettings((s) => s.translationId)
  const q = useQuery({ queryKey: ['vocab-deck', translationId], queryFn: () => buildDeck(translationId), staleTime: Infinity })
  const [boxes, setBoxes] = useProfileState<Box>('vocab', {})
  const [mode, setMode] = useState<'cards' | 'listen' | 'match'>('cards')
  const deck = q.data ?? []
  const learned = deck.filter((c) => (boxes[c.id]?.box ?? 0) >= 4).length
  const due = deck.filter((c) => !boxes[c.id] || boxes[c.id].due <= Date.now())

  const grade = (c: VCard, ok: boolean) => {
    setBoxes((b) => {
      const cur = b[c.id]?.box ?? 1
      const box = ok ? Math.min(MAX_BOX, cur + 1) : 1
      return { ...b, [c.id]: { box, due: Date.now() + INTERVALS[box] * DAY } }
    })
  }

  return (
    <div className="pb-6">
      <PageHeader title="Quranic vocabulary" subtitle="Real words from Al-Fātiḥah, the short surahs, Āyat al-Kursī and Al-Mulk" back="/learn" />
      {q.isLoading ? <Spinner label="Building your deck from the Quran…" /> : q.isError ? (
        <Card className="text-center text-sm text-danger">Could not load words. Check your connection. <Button size="sm" variant="outline" onClick={() => void q.refetch()}>Retry</Button></Card>
      ) : (
        <>
          <Card className="mb-4">
            <div className="flex items-center justify-between text-sm"><span className="font-semibold">{learned} / {deck.length} words mastered</span><Pill tone={due.length ? 'gold' : 'brand'}>{due.length} due</Pill></div>
            <Progress value={deck.length ? learned / deck.length : 0} className="mt-2" />
            <div className="mt-3 flex gap-1">
              {Array.from({ length: MAX_BOX }, (_, i) => i + 1).map((b) => {
                const n = deck.filter((c) => (boxes[c.id]?.box ?? 0) === b).length
                return <div key={b} className="flex-1 rounded-lg bg-surface-2 p-1.5 text-center"><div className="text-xs font-bold">{n}</div><div className="text-[10px] text-muted">box {b}</div></div>
              })}
            </div>
          </Card>
          <Segmented value={mode} onChange={setMode} className="mb-4" options={[
            { value: 'cards', label: <span className="inline-flex items-center gap-1"><Layers size={14} /> Cards</span> },
            { value: 'listen', label: <span className="inline-flex items-center gap-1"><Ear size={14} /> Listen</span> },
            { value: 'match', label: <span className="inline-flex items-center gap-1"><Puzzle size={14} /> Match</span> },
          ]} />
          {mode === 'cards' && <Flashcards deck={deck} due={due} grade={grade} />}
          {mode === 'listen' && <ListenChoose deck={deck} grade={grade} />}
          {mode === 'match' && <MatchGame deck={deck} />}
        </>
      )}
    </div>
  )
}

const hear = (c: VCard, rate = 1) => c.audio && void playClip(c.audio, c.translit, rate)

function Flashcards({ deck, due, grade }: { deck: VCard[]; due: VCard[]; grade: (c: VCard, ok: boolean) => void }) {
  const [queue, setQueue] = useState(() => shuffle(due.length ? due : deck).slice(0, 15))
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [right, setRight] = useState(0)
  const c = queue[i]
  if (!c) {
    return (
      <Card className="py-8 text-center">
        <div className="text-5xl">🎉</div>
        <div className="mt-2 text-lg font-bold">Session done: {right}/{queue.length}</div>
        <Button className="mt-4" onClick={() => { setQueue(shuffle(deck).slice(0, 15)); setI(0); setRight(0) }}><RotateCcw size={16} /> Another round</Button>
      </Card>
    )
  }
  const answer = (ok: boolean) => {
    grade(c, ok)
    feedback(ok ? 'correct' : 'flip', ok ? 12 : 8)
    if (ok) setRight((r) => r + 1)
    setFlipped(false)
    if (i + 1 === queue.length) { play('complete'); void track({ type: 'lesson', xp: 5 + right, minutes: 3, label: 'Vocabulary cards' }) }
    setI(i + 1)
  }
  return (
    <div>
      <div className="mb-2 text-center text-xs text-muted">{i + 1} / {queue.length}</div>
      <button
        onClick={() => { play('flip'); setFlipped(!flipped); if (!flipped) hear(c) }}
        className="relative h-72 w-full [perspective:1000px]"
        aria-label="Flip card"
      >
        <div className={cx('relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d]', flipped && '[transform:rotateY(180deg)]')}>
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border-2 border-line bg-surface shadow-md [backface-visibility:hidden]">
            <div className="quran text-6xl leading-[1.8]">{c.text}</div>
            <div className="mt-2 text-xs text-muted">Tap to reveal</div>
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border-2 border-brand/40 bg-brand-soft p-4 shadow-md [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <div className="quran text-4xl leading-[1.8]">{c.text}</div>
            <div className="mt-1 italic text-muted">{c.translit}</div>
            <div className="mt-2 text-center text-2xl font-bold text-brand">{c.meaning}</div>
            <div className="mt-2 text-xs text-muted">Quran {c.ref}</div>
          </div>
        </div>
      </button>
      <div className="mt-3 flex justify-center gap-2">
        <Button size="sm" variant="outline" onClick={() => hear(c)}><Volume2 size={14} /> Hear</Button>
        <Button size="sm" variant="outline" onClick={() => hear(c, 0.6)}><Snail size={14} /> Slow</Button>
      </div>
      {flipped && (
        <div className="mt-4 grid animate-pop grid-cols-2 gap-2">
          <Button size="lg" variant="danger" onClick={() => answer(false)}>Again</Button>
          <Button size="lg" onClick={() => answer(true)}>Got it</Button>
        </div>
      )}
    </div>
  )
}

function ListenChoose({ deck, grade }: { deck: VCard[]; grade: (c: VCard, ok: boolean) => void }) {
  const make = () => {
    const c = pick(deck)
    const opts = shuffle([c, ...shuffle(deck.filter((x) => x.meaning !== c.meaning)).slice(0, 3)])
    return { c, opts }
  }
  const [q, setQ] = useState(() => make())
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState({ ok: 0, n: 0 })
  const start = (nq = q) => hear(nq.c)
  const choose = (o: VCard) => {
    if (picked) return
    setPicked(o.id)
    const ok = o.id === q.c.id
    feedback(ok ? 'correct' : 'wrong', ok ? 12 : [30, 40, 30])
    grade(q.c, ok)
    const n = { ok: score.ok + (ok ? 1 : 0), n: score.n + 1 }
    setScore(n)
    if (n.n % 10 === 0) void track({ type: 'quiz', xp: 3 + n.ok, minutes: 2, accuracy: n.ok / n.n, label: 'Vocabulary listening' })
  }
  const next = () => { const nq = make(); setQ(nq); setPicked(null); start(nq) }
  return (
    <Card className="text-center">
      <div className="text-xs text-muted">Score {score.ok}/{score.n}</div>
      <div className="my-4 flex items-center justify-center gap-3">
        <button onClick={() => start()} className="grid h-20 w-20 place-items-center rounded-3xl bg-brand text-brand-ink shadow-lg active:scale-95" aria-label="Play word"><Volume2 size={32} /></button>
        <button onClick={() => hear(q.c, 0.6)} className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-soft text-brand active:scale-95" aria-label="Play slowly"><Snail size={22} /></button>
      </div>
      {picked && <div className="quran mb-2 animate-pop text-4xl">{q.c.text} <span className="font-sans text-sm italic text-muted">{q.c.translit}</span></div>}
      <div className="grid gap-2">
        {q.opts.map((o) => (
          <button key={o.id} onClick={() => choose(o)} className={cx('rounded-2xl border-2 p-3 font-semibold transition',
            picked && o.id === q.c.id ? 'border-ok bg-ok/15' : picked === o.id ? 'border-danger bg-danger/10' : 'border-line hover:bg-surface-2')}>{o.meaning}</button>
        ))}
      </div>
      {picked && <Button className="mt-3 w-full" onClick={next}>Next</Button>}
      {!picked && score.n === 0 && <p className="mt-3 text-xs text-muted">Tap the speaker, then choose the meaning.</p>}
    </Card>
  )
}

function MatchGame({ deck }: { deck: VCard[] }) {
  const [round, setRound] = useState(0)
  const set = useMemo(() => {
    const seenMeaning = new Set<string>()
    return shuffle(deck).filter((c) => (seenMeaning.has(c.meaning) ? false : (seenMeaning.add(c.meaning), true))).slice(0, 6)
  }, [deck, round])
  const left = useMemo(() => shuffle(set), [set])
  const right = useMemo(() => shuffle(set), [set])
  const [sel, setSel] = useState<string | null>(null)
  const [done, setDone] = useState<string[]>([])
  const [bad, setBad] = useState<string | null>(null)
  const [t0, setT0] = useState(() => Date.now())
  const [time, setTime] = useState<number | null>(null)
  const [best, setBest] = useProfileState<number>('vocabMatchBest', 0)

  const tapRight = (id: string) => {
    if (!sel || done.includes(id)) return
    if (id === sel) {
      const n = [...done, id]
      setDone(n); setSel(null); play('count')
      if (n.length === set.length) {
        const s = Math.round((Date.now() - t0) / 100) / 10
        setTime(s); feedback('complete', [20, 40, 20])
        if (!best || s < best) setBest(s)
        void track({ type: 'quiz', xp: 8, minutes: 1, label: 'Vocabulary match' })
      }
    } else { setBad(id); feedback('wrong', [30, 40, 30]); setTimeout(() => setBad(null), 450) }
  }
  const again = () => { setRound((r) => r + 1); setDone([]); setSel(null); setTime(null); setT0(Date.now()) }
  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="text-muted">Match each word to its meaning</span>
        {best > 0 && <Pill tone="gold">Best {best}s</Pill>}
      </div>
      {time !== null ? (
        <Card className="py-8 text-center">
          <div className="text-5xl">⚡</div>
          <div className="mt-2 text-2xl font-extrabold">{time}s</div>
          {time === best && <div className="text-sm font-semibold text-gold">New best!</div>}
          <Button className="mt-4" onClick={again}><RotateCcw size={16} /> Play again</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-2">
            {left.map((c) => (
              <button key={c.id} disabled={done.includes(c.id)} onClick={() => { hear(c); setSel(c.id) }} className={cx('quran h-16 w-full rounded-2xl border-2 border-b-4 text-3xl transition',
                done.includes(c.id) ? 'border-ok/30 bg-ok/10 opacity-40' : sel === c.id ? 'border-brand bg-brand-soft' : 'border-line bg-surface')}>{c.text}</button>
            ))}
          </div>
          <div className="space-y-2">
            {right.map((c) => (
              <button key={c.id} disabled={done.includes(c.id)} onClick={() => tapRight(c.id)} className={cx('h-16 w-full rounded-2xl border-2 border-b-4 px-2 text-sm font-semibold transition',
                done.includes(c.id) ? 'border-ok/30 bg-ok/10 opacity-40' : bad === c.id ? 'animate-pop border-danger bg-danger/10' : 'border-line bg-surface')}>{c.meaning}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
