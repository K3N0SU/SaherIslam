import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import {
  BookOpen, Check, ChevronLeft, ChevronRight, EyeOff, Headphones, Lightbulb, Mic, Pause, Play, Puzzle, RotateCcw, Star, Trophy,
} from 'lucide-react'
import { getChapterVerses, stripHtml, wordAudio, type Verse, type Word } from '../../lib/quran/api'
import { pause, playChapter, playClip, usePlayer } from '../../lib/audio/player'
import { useSettings } from '../../stores/settings'
import { AyahText, type WordState } from '../../components/AyahText'
import { Button, Card, Progress, Segmented, Spinner, cx } from '../../components/ui'
import { feedback, haptic, play } from '../../lib/sound'
import { track } from '../../lib/track'
import { GRADES, Rating, reviewMany, type HifzGrade } from '../../lib/srs/fsrs'
import { Confetti, Star8, useChapters } from '../quran/parts'
import { useHifzCards, useHifzToday } from './hifz'

const STEPS = [
  { id: 'listen', title: 'Listen', icon: Headphones },
  { id: 'read', title: 'Read along', icon: BookOpen },
  { id: 'hide', title: 'Fade out', icon: EyeOff },
  { id: 'order', title: 'Order', icon: Puzzle },
  { id: 'recite', title: 'Recite', icon: Mic },
  { id: 'grade', title: 'Grade', icon: Star },
] as const

const words = (v: Verse) => v.words.filter((w) => w.char_type_name === 'word')

export default function Practice() {
  const ch = Number(useParams().chapter)
  const [sp] = useSearchParams()
  const nav = useNavigate()
  const tid = useSettings((s) => s.translationId)
  const chapters = useChapters()
  const chapter = chapters.data?.find((c) => c.id === ch)
  const q = useQuery({ queryKey: ['chapterVerses', ch, tid], queryFn: () => getChapterVerses(ch, tid), enabled: ch >= 1 && ch <= 114, staleTime: 3_600_000 })

  const count = chapter?.verses_count ?? 286
  const from = Math.min(count, Math.max(1, Number(sp.get('from')) || 1))
  const to = Math.min(count, Math.max(from, Number(sp.get('to')) || Math.min(count, from + 4)))
  const verses = useMemo(() => (q.data ?? []).filter((v) => v.verse_number >= from && v.verse_number <= to), [q.data, from, to])
  const keys = useMemo(() => verses.map((v) => v.verse_key), [verses])
  const title = `${chapter?.name_simple ?? `Surah ${ch}`} ${from}${to !== from ? `–${to}` : ''}`

  const [step, setStep] = useState(0)
  const [reveals, setReveals] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [hints, setHints] = useState(0)
  const [done, setDone] = useState<HifzGrade | null>(null)
  const [confetti, setConfetti] = useState(0)
  const startedAt = useRef(Date.now())
  const [cards, setCards] = useHifzCards()
  const [, addToday] = useHifzToday()

  useEffect(() => { setStep(0); setReveals(0); setMistakes(0); setHints(0); setDone(null); startedAt.current = Date.now() }, [ch, from, to])

  const goStep = (i: number) => { play(i > step ? 'flip' : 'tap'); setStep(Math.max(0, Math.min(STEPS.length - 1, i))); scrollTo({ top: 0, behavior: 'smooth' }) }
  const next = () => goStep(step + 1)

  const grade = (g: HifzGrade) => {
    const newCount = keys.filter((k) => !cards[k]).length
    setCards((prev) => reviewMany(prev, keys, g))
    if (newCount) addToday('newDone', newCount)
    const minutes = Math.max(1, Math.round((Date.now() - startedAt.current) / 60000))
    const xp = keys.length * 5 + (g >= Rating.Good ? 15 : 5) + (mistakes === 0 ? 5 : 0)
    void track({ type: 'memorize', ayahs: newCount, xp, minutes, label: title })
    setDone(g)
    if (g >= Rating.Good) { setConfetti((c) => c + 1); play('complete'); haptic([20, 40, 20]) } else feedback('correct', 20)
  }

  if (!(ch >= 1 && ch <= 114)) return <Card className="text-center">Unknown surah. <Link to="/hifz" className="text-brand underline">Back to Hifz</Link></Card>
  if (q.isLoading || !chapter) return <Spinner label="Preparing your session…" />
  if (q.isError) return <Card className="text-center text-danger">Could not load the ayahs. <Button variant="secondary" onClick={() => void q.refetch()}>Retry</Button></Card>

  const nextChunk = to < count
    ? `/hifz/practice/${ch}?from=${to + 1}&to=${Math.min(count, to + 1 + (to - from))}`
    : ch < 114 ? `/hifz/practice/${ch + 1}?from=1&to=${Math.min(5, (chapters.data?.find((c) => c.id === ch + 1)?.verses_count ?? 5))}` : null

  return (
    <div className="mx-auto max-w-3xl">
      <Confetti fire={confetti} />
      <div className="mb-3 flex items-center gap-2">
        <Link to="/hifz" className="-ml-2 rounded-xl p-2 hover:bg-surface-2" aria-label="Back"><ChevronLeft /></Link>
        <Star8 size={38}>{ch}</Star8>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-extrabold">{title}</h1>
          <p className="text-xs text-muted">{keys.length} ayah{keys.length === 1 ? '' : 's'} · {chapter.translated_name.name}</p>
        </div>
        <div className="arabic text-2xl text-brand">{chapter.name_arabic}</div>
      </div>

      <Progress value={done ? 1 : step / (STEPS.length - 1)} tone="gold" className="mb-3 h-2.5" />
      <div className="no-scrollbar -mx-4 mb-5 flex gap-1.5 overflow-x-auto px-4">
        {STEPS.map((s, i) => {
          const Icon = s.icon
          return (
            <button
              key={s.id}
              onClick={() => !done && goStep(i)}
              className={cx(
                'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                i === step && !done ? 'border-brand bg-brand text-brand-ink shadow' : i < step || done ? 'border-brand/30 bg-brand-soft text-brand' : 'border-line bg-surface text-muted',
              )}
            >
              {i < step || done ? <Check size={13} /> : <Icon size={13} />} {s.title}
            </button>
          )
        })}
      </div>

      {done ? (
        <Finished grade={done} title={title} keys={keys} nextChunk={nextChunk} onAgain={() => { setStep(0); setDone(null); setMistakes(0); setReveals(0); setHints(0); startedAt.current = Date.now() }} nav={nav} />
      ) : (
        <div key={step} className="animate-pop">
          {step === 0 && <ListenStep ch={ch} from={from} to={to} verses={verses} title={title} onNext={next} />}
          {step === 1 && <ReadStep ch={ch} from={from} to={to} verses={verses} title={title} onNext={next} />}
          {step === 2 && <HideStep verses={verses} onReveal={() => setReveals((r) => r + 1)} onNext={next} />}
          {step === 3 && <OrderStep verses={verses} onMistake={() => setMistakes((m) => m + 1)} onHint={() => setHints((h) => h + 1)} onNext={next} />}
          {step === 4 && <ReciteStep ch={ch} from={from} to={to} onNext={next} />}
          {step === 5 && <GradeStep mistakes={mistakes} reveals={reveals} hints={hints} onGrade={grade} />}
        </div>
      )}
    </div>
  )
}

function StepCard({ icon, title, desc, children, footer }: { icon: ReactNode; title: string; desc: string; children?: ReactNode; footer?: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-surface">
      <div className="pattern-bg flex items-start gap-3 border-b border-line p-4">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gold text-black shadow-sm">{icon}</div>
        <div>
          <h2 className="text-lg font-extrabold">{title}</h2>
          <p className="text-sm text-muted">{desc}</p>
        </div>
      </div>
      {children && <div className="p-4 sm:p-5">{children}</div>}
      {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-surface-2/40 p-3">{footer}</div>}
    </div>
  )
}

function Ayahs({ verses, state, onWord, hintLetters, translation }: {
  verses: Verse[]
  state?: (key: string, pos: number) => WordState
  onWord?: (v: Verse, w: Word) => void
  hintLetters?: number
  translation?: boolean
}) {
  return (
    <div className="space-y-4">
      {verses.map((v) => (
        <div key={v.verse_key}>
          <AyahText verse={v} wbw={false} hintLetters={hintLetters} className="text-right" wordState={state ? (pos) => state(v.verse_key, pos) : undefined} onWord={onWord ? (w) => onWord(v, w) : undefined} />
          {translation && v.translations?.[0] && <p className="mt-1 text-sm leading-relaxed text-muted">{stripHtml(v.translations[0].text)}</p>}
        </div>
      ))}
    </div>
  )
}

const NextBtn = ({ onClick, children = 'Continue' }: { onClick: () => void; children?: ReactNode }) => (
  <Button onClick={onClick} className="min-w-32">{children} <ChevronRight size={16} /></Button>
)

function ListenStep({ ch, from, to, verses, title, onNext }: { ch: number; from: number; to: number; verses: Verse[]; title: string; onNext: () => void }) {
  const [target, setTarget] = useState<'1' | '3' | '5' | '7'>('3')
  const [count, setCount] = useState(0)
  const countRef = useRef(0)
  const auto = useRef(false)
  const wasPlaying = useRef(false)
  const p = usePlayer()
  const mine = p.mode === 'chapter' && p.chapter === ch
  const playing = mine && p.playing

  const start = () => { auto.current = true; void playChapter(ch, { from, to, title }) }

  useEffect(() => {
    if (playing) { wasPlaying.current = true; return }
    if (!wasPlaying.current || !mine) return
    wasPlaying.current = false
    const v = p.activeVerse ? Number(p.activeVerse.split(':')[1]) : 0
    if (v < to || !auto.current) return
    countRef.current += 1
    setCount(countRef.current)
    play('count')
    if (countRef.current < Number(target)) setTimeout(() => auto.current && start(), 700)
    else { auto.current = false; feedback('countDone', 25) }
  }, [playing])

  useEffect(() => () => { auto.current = false }, [])

  const n = Number(target)
  return (
    <StepCard
      icon={<Headphones size={20} />}
      title="Listen closely"
      desc="Listen to the qari several times. Follow the highlighted words with your eyes."
      footer={<NextBtn onClick={() => { auto.current = false; onNext() }}>{count >= n ? 'Continue' : 'Skip'}</NextBtn>}
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button
          onClick={() => { if (playing) { auto.current = false; pause() } else { play('start'); start() } }}
          className={cx('grid h-16 w-16 place-items-center rounded-full text-brand-ink shadow-lg transition active:scale-95', playing ? 'bg-gold text-black' : 'bg-brand')}
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? <Pause size={26} /> : <Play size={26} className="ml-1" />}
        </button>
        <div className="flex-1">
          <div className="mb-1 flex gap-1.5">
            {Array.from({ length: n }, (_, i) => (
              <span key={i} className={cx('h-3 flex-1 rounded-full transition-all duration-500', i < count ? 'bg-gold' : 'bg-surface-2')} />
            ))}
          </div>
          <div className="text-sm font-semibold">{Math.min(count, n)} / {n} listens</div>
        </div>
        <div>
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">Times</div>
          <Segmented value={target} onChange={setTarget} options={(['1', '3', '5', '7'] as const).map((x) => ({ value: x, label: `×${x}` }))} />
        </div>
      </div>
      <Ayahs verses={verses} state={(key, pos) => (mine && p.activeVerse === key && p.activeWord === pos ? 'active' : undefined)} />
    </StepCard>
  )
}

function ReadStep({ ch, from, to, verses, title, onNext }: { ch: number; from: number; to: number; verses: Verse[]; title: string; onNext: () => void }) {
  const p = usePlayer()
  const mine = p.mode === 'chapter' && p.chapter === ch
  const [tr, setTr] = useState(true)
  return (
    <StepCard
      icon={<BookOpen size={20} />}
      title="Read along"
      desc="Recite out loud together with the qari. Tap any word to hear it on its own."
      footer={
        <>
          <Button variant="ghost" onClick={() => setTr((t) => !t)}>{tr ? 'Hide' : 'Show'} meaning</Button>
          <Button variant="secondary" onClick={() => { if (mine && p.playing) pause(); else { play('start'); void playChapter(ch, { from, to, title }) } }}>
            {mine && p.playing ? <Pause size={16} /> : <Play size={16} />} {mine && p.playing ? 'Pause' : 'Play'}
          </Button>
          <NextBtn onClick={onNext} />
        </>
      }
    >
      <Ayahs
        verses={verses}
        translation={tr}
        state={(key, pos) => (mine && p.activeVerse === key && p.activeWord === pos ? 'active' : undefined)}
        onWord={(_, w) => { const u = wordAudio(w); if (u) void playClip(u, w.text_uthmani) }}
      />
    </StepCard>
  )
}

const LEVELS = [
  { value: '1', label: 'Level 1', desc: 'Every third word is hidden. Say the missing words, then tap to check.' },
  { value: '2', label: 'Level 2', desc: 'Only the first letter of each word remains. Recite from the hints.' },
  { value: '3', label: 'Level 3', desc: 'A blank page. Recite from memory and tap each word to reveal it.' },
] as const
type Level = (typeof LEVELS)[number]['value']

function HideStep({ verses, onReveal, onNext }: { verses: Verse[]; onReveal: () => void; onNext: () => void }) {
  const [level, setLevel] = useState<Level>('1')
  const [revealed, setRevealed] = useState<Set<string>>(new Set())
  const lv = LEVELS.find((l) => l.value === level)!
  const total = verses.reduce((a, v) => a + words(v).length, 0)

  const state = (key: string, pos: number): WordState => {
    if (revealed.has(`${key}#${pos}`)) return level === '1' ? 'ok' : undefined
    if (level === '1') return pos % 3 === 0 ? 'hidden' : undefined
    if (level === '2') return 'hint'
    return 'hidden'
  }
  const setLv = (l: Level) => { setLevel(l); setRevealed(new Set()) }
  const reveal = (v: Verse, w: Word) => {
    const id = `${v.verse_key}#${w.position}`
    if (revealed.has(id)) return
    if (level === '1' && w.position % 3 !== 0) return
    play('reveal')
    haptic(8)
    onReveal()
    setRevealed((s) => new Set(s).add(id))
  }
  const revealAll = () => {
    play('reveal')
    setRevealed(new Set(verses.flatMap((v) => words(v).map((w) => `${v.verse_key}#${w.position}`))))
  }
  const levelNum = Number(level)
  const shown = level === '1' ? [...revealed].length : revealed.size

  return (
    <StepCard
      icon={<EyeOff size={20} />}
      title="Fade it out"
      desc={lv.desc}
      footer={
        <>
          <Button variant="ghost" onClick={() => setRevealed(new Set())}><RotateCcw size={16} /> Hide again</Button>
          <Button variant="outline" onClick={revealAll}>Reveal all</Button>
          {levelNum < 3 ? (
            <NextBtn onClick={() => { feedback('correct'); setLv(String(levelNum + 1) as Level) }}>Next level</NextBtn>
          ) : (
            <NextBtn onClick={onNext} />
          )}
        </>
      }
    >
      <Segmented<Level> className="mb-4" value={level} onChange={setLv} options={LEVELS.map((l) => ({ value: l.value, label: l.label }))} />
      <div className="mb-3 flex items-center justify-between text-xs text-muted">
        <span>Tap {level === '1' ? 'a blank' : 'a word'} to reveal it</span>
        {level === '3' && <span className="font-semibold tabular-nums">{shown}/{total} revealed</span>}
      </div>
      <Ayahs verses={verses} state={state} onWord={reveal} hintLetters={1} />
    </StepCard>
  )
}

interface Seg { key: string; verse: number; words: Word[]; part: number; parts: number }
const SEG_MAX = 7

function buildSegs(verses: Verse[]): Seg[] {
  const out: Seg[] = []
  for (const v of verses) {
    const ws = words(v)
    const parts = ws.length > SEG_MAX + 2 ? Math.ceil(ws.length / SEG_MAX) : 1
    const size = Math.ceil(ws.length / parts)
    for (let i = 0; i < parts; i++) out.push({ key: v.verse_key, verse: v.verse_number, words: ws.slice(i * size, (i + 1) * size), part: i + 1, parts })
  }
  return out
}

function shuffle<T>(a: T[]) {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] }
  if (b.length > 1 && b.every((x, i) => x === a[i])) [b[0], b[1]] = [b[1], b[0]]
  return b
}

function OrderStep({ verses, onMistake, onHint, onNext }: { verses: Verse[]; onMistake: () => void; onHint: () => void; onNext: () => void }) {
  const segs = useMemo(() => buildSegs(verses), [verses])
  const [si, setSi] = useState(0)
  const [placed, setPlaced] = useState(0)
  const [pool, setPool] = useState<Word[]>([])
  const [hint, setHint] = useState<number | null>(null)
  const [complete, setComplete] = useState(false)
  const [errs, setErrs] = useState(0)
  const seg = segs[si]

  useEffect(() => { if (seg) { setPool(shuffle(seg.words)); setPlaced(0); setHint(null) } }, [seg])

  const tap = (w: Word, e: MouseEvent<HTMLButtonElement>) => {
    if (!seg || complete) return
    const expected = seg.words[placed]
    if (w.text_uthmani === expected.text_uthmani) {
      play('tap')
      haptic(6)
      setHint(null)
      setPool((p) => { const i = p.findIndex((x) => x.id === w.id); return p.filter((_, j) => j !== i) })
      const n = placed + 1
      setPlaced(n)
      if (n === seg.words.length) {
        feedback('correct', 15)
        setTimeout(() => {
          if (si + 1 < segs.length) setSi(si + 1)
          else { setComplete(true); play('complete') }
        }, 650)
      }
    } else {
      play('wrong')
      haptic([30, 30, 30])
      onMistake()
      setErrs((x) => x + 1)
      e.currentTarget.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }],
        { duration: 320 },
      )
    }
  }

  if (!seg) return null
  const prevSame = segs.slice(0, si).filter((s) => s.key === seg.key).flatMap((s) => s.words)
  return (
    <StepCard
      icon={<Puzzle size={20} />}
      title="Put the words in order"
      desc="Tap the words in the right order, starting from the right."
      footer={
        <>
          {!complete && (
            <Button variant="ghost" onClick={() => { play('reveal'); onHint(); setHint(seg.words[placed]?.id ?? null) }}><Lightbulb size={16} /> Hint</Button>
          )}
          <NextBtn onClick={onNext}>{complete ? 'Continue' : 'Skip'}</NextBtn>
        </>
      }
    >
      <div className="mb-3 flex items-center justify-between text-xs text-muted">
        <span>Ayah {seg.verse}{seg.parts > 1 ? ` · part ${seg.part}/${seg.parts}` : ''}</span>
        <span className="tabular-nums">{si + (complete ? 1 : 0)}/{segs.length} done · {errs} slip{errs === 1 ? '' : 's'}</span>
      </div>
      <Progress value={(si + (complete ? 1 : placed / seg.words.length)) / segs.length} className="mb-4" />

      {complete ? (
        <div className="py-8 text-center">
          <div className="mb-2 text-5xl">🧩</div>
          <div className="text-lg font-bold">All in order!</div>
          <p className="text-sm text-muted">{errs === 0 ? 'Flawless — not a single slip.' : `${errs} slip${errs === 1 ? '' : 's'} along the way. Keep going!`}</p>
        </div>
      ) : (
        <>
          <div className="quran mb-4 min-h-24 rounded-2xl border-2 border-dashed border-gold/40 bg-gold-soft/30 p-3 text-right" dir="rtl" style={{ fontSize: 30 }}>
            {prevSame.map((w) => <span key={`p${w.id}`} className="mx-1 text-muted/60">{w.text_uthmani}</span>)}
            {seg.words.slice(0, placed).map((w) => <span key={w.id} className="animate-pop mx-1 inline-block text-ok">{w.text_uthmani}</span>)}
            {placed < seg.words.length && <span className="mx-1 inline-block h-8 w-10 animate-pulse rounded-lg bg-gold/25 align-middle" />}
          </div>
          <div className="flex flex-wrap justify-center gap-2" dir="rtl">
            {pool.map((w) => (
              <button
                key={w.id}
                onClick={(e) => tap(w, e)}
                className={cx(
                  'quran rounded-2xl border-2 bg-surface px-3.5 py-1 text-[28px] leading-[2.1] shadow-sm transition hover:-translate-y-0.5 hover:border-brand/50 active:scale-95',
                  hint === w.id ? 'animate-pulse border-gold bg-gold-soft' : 'border-line',
                )}
              >
                {w.text_uthmani}
              </button>
            ))}
          </div>
        </>
      )}
    </StepCard>
  )
}

function ReciteStep({ ch, from, to, onNext }: { ch: number; from: number; to: number; onNext: () => void }) {
  return (
    <StepCard
      icon={<Mic size={20} />}
      title="Recite it"
      desc="Now recite the whole passage from memory. The AI tutor listens and marks each word."
      footer={<NextBtn onClick={onNext}>I've recited it</NextBtn>}
    >
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <div className="relative grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-xl">
          <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/30" />
          <Mic size={40} />
        </div>
        <Link to={`/recite/${ch}?from=${from}&to=${to}`} onClick={() => play('start')} className="inline-flex h-12 items-center gap-2 rounded-2xl bg-brand px-6 font-bold text-brand-ink shadow-md transition hover:brightness-110">
          <Mic size={18} /> Check my recitation
        </Link>
        <p className="max-w-sm text-sm text-muted">No mic handy? Recite to yourself (or to a parent or teacher) and continue.</p>
      </div>
    </StepCard>
  )
}

function GradeStep({ mistakes, reveals, hints, onGrade }: { mistakes: number; reveals: number; hints: number; onGrade: (g: HifzGrade) => void }) {
  const slips = mistakes + hints
  const suggested: HifzGrade = slips === 0 && reveals <= 2 ? Rating.Easy : slips <= 3 ? Rating.Good : slips <= 7 ? Rating.Hard : Rating.Again
  const tone: Record<string, string> = {
    danger: 'border-danger/40 hover:bg-danger/10 text-danger',
    gold: 'border-gold/50 hover:bg-gold-soft text-gold',
    brand: 'border-brand/40 hover:bg-brand-soft text-brand',
    ok: 'border-ok/40 hover:bg-ok/10 text-ok',
  }
  return (
    <StepCard icon={<Star size={20} />} title="How did it go?" desc="Grade yourself honestly — this decides when you will review these ayahs next.">
      <div className="mb-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-2xl bg-surface-2 p-3"><div className="text-2xl font-extrabold">{mistakes}</div><div className="text-xs text-muted">order slips</div></div>
        <div className="rounded-2xl bg-surface-2 p-3"><div className="text-2xl font-extrabold">{hints}</div><div className="text-xs text-muted">hints</div></div>
        <div className="rounded-2xl bg-surface-2 p-3"><div className="text-2xl font-extrabold">{reveals}</div><div className="text-xs text-muted">peeks</div></div>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {GRADES.map((g) => (
          <button
            key={g.grade}
            onClick={() => onGrade(g.grade)}
            className={cx('relative rounded-2xl border-2 bg-surface p-3 text-center transition active:scale-95', tone[g.tone], g.grade === suggested && 'ring-2 ring-gold ring-offset-2 ring-offset-surface')}
          >
            {g.grade === suggested && <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-gold px-2 text-[10px] font-bold text-black">suggested</span>}
            <div className="text-base font-extrabold">{g.label}</div>
            <div className="text-xs text-muted">{g.hint}</div>
          </button>
        ))}
      </div>
    </StepCard>
  )
}

function Finished({ grade, title, keys, nextChunk, onAgain, nav }: {
  grade: HifzGrade; title: string; keys: string[]; nextChunk: string | null; onAgain: () => void; nav: (to: string) => void
}) {
  const great = grade >= Rating.Good
  return (
    <div className="animate-pop relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 to-emerald-950 p-6 text-center text-white shadow-xl">
      <div className="geo absolute inset-0 opacity-60" />
      <div className="relative">
        <div className="mx-auto mb-3 grid h-20 w-20 place-items-center rounded-full bg-amber-300 text-emerald-950 shadow-lg">
          {great ? <Trophy size={38} /> : <RotateCcw size={34} />}
        </div>
        <h2 className="text-2xl font-extrabold">{great ? 'Bārak Allāhu fīk!' : 'Good effort!'}</h2>
        <p className="mt-1 text-white/80">
          {great ? `You memorised ${title}.` : `${title} will come back for review soon — repetition is how it sticks.`}
        </p>
        <p className="mt-1 text-sm text-amber-200">{keys.length} ayah{keys.length === 1 ? '' : 's'} added to your review schedule</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {nextChunk && <Button variant="gold" onClick={() => nav(nextChunk)}>Next ayahs <ChevronRight size={16} /></Button>}
          <Button variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20" onClick={onAgain}><RotateCcw size={16} /> Practise again</Button>
          <Button variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20" onClick={() => nav('/hifz')}>Hifz home</Button>
        </div>
      </div>
    </div>
  )
}
