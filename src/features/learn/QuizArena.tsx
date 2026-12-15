import { useEffect, useMemo, useRef, useState } from 'react'
import { useQueries } from '@tanstack/react-query'
import { Flame, Play, Timer, Trophy, Zap } from 'lucide-react'
import { LETTERS, letterById } from '../../data/letters'
import { questionBank } from '../../data/courses'
import { getChapterVerses, type Word } from '../../lib/quran/api'
import { Button, Card, PageHeader, Pill, Segmented, cx } from '../../components/ui'
import { useProfileState } from '../../lib/useProfileState'
import { useSettings } from '../../stores/settings'
import { feedback, play } from '../../lib/sound'
import { track } from '../../lib/track'
import { Choice, RuleSpot } from './Exercise'
import { pick, playRef, shuffle } from './shared'

type Kind = 'letter' | 'rule' | 'vocab' | 'basics'
type Q =
  | { kind: 'letter'; letterId: string; options: string[]; answer: number }
  | { kind: 'rule'; key: string; rule: string }
  | { kind: 'vocab'; word: Word; options: string[]; answer: number }
  | { kind: 'basics'; q: string; options: string[]; answer: number }

const RULE_SPOTS: [string, string][] = [
  ['112:1', 'qalqalah'], ['113:1', 'qalqalah'], ['97:1', 'qalqalah'], ['114:1', 'ghunnah'], ['78:1', 'ghunnah'], ['2:4', 'ikhfa'], ['97:1', 'ikhfa'],
  ['91:12', 'iqlab'], ['80:27', 'iqlab'], ['109:4', 'idghamG'], ['106:4', 'idghamG'], ['112:4', 'idgham'], ['100:11', 'idgham'], ['1:7', 'madd6'],
  ['2:1', 'madd6'], ['110:1', 'madd45'], ['2:19', 'madd45'], ['1:2', 'madd246'], ['106:4', 'madd246'], ['1:4', 'madd2'], ['1:6', 'silent'], ['103:3', 'silent'],
]
const DURATION = 60
const KIND_LABEL: Record<Kind, string> = { letter: '👂 Letter by sound', rule: '🎨 Spot the rule', vocab: '📖 Word meaning', basics: '🕌 Islamic basics' }

export default function QuizArena() {
  const translationId = useSettings((s) => s.translationId)
  const vocabQ = useQueries({ queries: [1, 112, 113, 114].map((c) => ({ queryKey: ['chapter-verses', c, translationId], queryFn: () => getChapterVerses(c, translationId), staleTime: Infinity })) })
  const words = useMemo(() => {
    const seen = new Set<string>()
    return vocabQ.flatMap((q) => q.data ?? []).flatMap((v) => v.words).filter((w) => w.char_type_name === 'word' && w.translation?.text && !seen.has(w.translation.text) && seen.add(w.translation.text))
  }, [vocabQ])
  const bank = useMemo(() => questionBank(['basics']), [])
  const [mix, setMix] = useState<'all' | Kind>('all')
  const [high, setHigh] = useProfileState<number>('quizHigh', 0)
  const [phase, setPhase] = useState<'intro' | 'play' | 'over'>('intro')
  const [left, setLeft] = useState(DURATION)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [best, setBest] = useState(0)
  const [stats, setStats] = useState({ ok: 0, n: 0 })
  const [q, setQ] = useState<Q | null>(null)
  const [n, setN] = useState(0)
  const [flash, setFlash] = useState<null | { ok: boolean; pts: number }>(null)
  const endAt = useRef(0)
  const lastTick = useRef(0)

  const mult = Math.min(4, 1 + Math.floor(streak / 3))

  const makeQ = (): Q => {
    const kinds: Kind[] = mix === 'all' ? (['letter', 'rule', 'basics', ...(words.length > 8 ? ['vocab' as const] : [])] as Kind[]) : [mix]
    const k = pick(kinds)
    if (k === 'rule') { const [key, rule] = pick(RULE_SPOTS); return { kind: 'rule', key, rule } }
    if (k === 'vocab' && words.length > 8) {
      const w = pick(words)
      const opts = shuffle([w.translation!.text, ...shuffle(words.filter((x) => x.id !== w.id)).slice(0, 3).map((x) => x.translation!.text)])
      return { kind: 'vocab', word: w, options: opts, answer: opts.indexOf(w.translation!.text) }
    }
    if (k === 'basics' || k === 'vocab') { const b = pick(bank); return { kind: 'basics', q: b.q, options: b.options, answer: b.answer } }
    const l = pick(LETTERS.filter((x) => x.id !== 'alif' && x.id !== 'hamzah'))
    const distract = shuffle([...l.similar, ...shuffle(LETTERS.map((x) => x.id)).slice(0, 6)].filter((id, i, a) => id !== l.id && id !== 'alif' && a.indexOf(id) === i)).slice(0, 3)
    const options = shuffle([l.id, ...distract]).map((id) => letterById(id)!.char)
    return { kind: 'letter', letterId: l.id, options, answer: options.indexOf(l.char) }
  }

  const start = () => {
    feedback('start', 20)
    setScore(0); setStreak(0); setBest(0); setStats({ ok: 0, n: 0 }); setN(0)
    endAt.current = Date.now() + DURATION * 1000
    setLeft(DURATION)
    setQ(makeQ())
    setPhase('play')
  }

  useEffect(() => {
    if (phase !== 'play') return
    const id = setInterval(() => {
      const s = Math.max(0, (endAt.current - Date.now()) / 1000)
      setLeft(s)
      const whole = Math.ceil(s)
      if (whole <= 5 && whole > 0 && whole !== lastTick.current) { lastTick.current = whole; play('count') }
      if (s <= 0) { clearInterval(id); setPhase('over') }
    }, 100)
    return () => clearInterval(id)
  }, [phase])

  useEffect(() => {
    if (phase !== 'over') return
    play(score > high && score > 0 ? 'levelup' : 'countDone')
    if (score > high) setHigh(score)
    if (stats.n > 0) void track({ type: 'quiz', xp: Math.min(40, 5 + Math.round(score / 20)), minutes: 1, accuracy: stats.ok / stats.n, label: 'Quiz Arena' })
  }, [phase])

  const onAnswer = (ok: boolean) => {
    if (phase !== 'play') return
    const pts = ok ? 10 * mult : 0
    setStats((s) => ({ ok: s.ok + (ok ? 1 : 0), n: s.n + 1 }))
    if (ok) {
      setScore((s) => s + pts)
      setStreak((s) => { const v = s + 1; setBest((b) => Math.max(b, v)); if (v % 3 === 0) setTimeout(() => play('streak'), 250); return v })
    } else {
      setStreak(0)
      endAt.current -= 3000
    }
    setFlash({ ok, pts })
    setTimeout(() => {
      setFlash(null)
      if (Date.now() < endAt.current) { setQ(makeQ()); setN((x) => x + 1) }
    }, ok ? 650 : 1300)
  }

  return (
    <div className="pb-6">
      <PageHeader title="Quiz Arena" subtitle="60 seconds · streaks multiply your points" back="/learn" right={<Pill tone="gold"><Trophy size={12} /> {high}</Pill>} />

      {phase === 'intro' && (
        <div className="animate-pop">
          <div className="mb-5 rounded-3xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 p-6 text-center text-white shadow-lg">
            <div className="text-6xl">⚡</div>
            <div className="mt-2 text-2xl font-extrabold">Beat the clock</div>
            <p className="mt-1 text-sm opacity-90">Answer fast. Every 3 in a row raises your multiplier (up to ×4). A wrong answer costs 3 seconds.</p>
          </div>
          <div className="mb-2 text-sm font-semibold">Question mix</div>
          <Segmented value={mix} onChange={setMix} className="mb-2" options={[{ value: 'all', label: 'Mixed' }, { value: 'letter', label: 'Letters' }, { value: 'rule', label: 'Tajweed' }]} />
          <Segmented value={mix} onChange={setMix} className="mb-5" options={[{ value: 'vocab', label: 'Vocab' }, { value: 'basics', label: 'Basics' }]} />
          <Button size="lg" variant="gold" className="w-full text-lg" onClick={start}><Play size={20} /> Start</Button>
          {high > 0 && <p className="mt-3 text-center text-sm text-muted">Your best: <b className="text-gold">{high}</b> points</p>}
        </div>
      )}

      {phase === 'play' && q && (
        <div>
          <div className="mb-4 grid grid-cols-3 gap-2">
            <div className={cx('flex items-center justify-center gap-1 rounded-2xl border border-line bg-surface py-2 font-extrabold tabular-nums', left < 10 && 'animate-pulse text-danger')}><Timer size={16} /> {left.toFixed(0)}s</div>
            <div className="flex items-center justify-center gap-1 rounded-2xl border border-line bg-surface py-2 font-extrabold tabular-nums"><Zap size={16} className="text-gold" /> {score}</div>
            <div className={cx('flex items-center justify-center gap-1 rounded-2xl py-2 font-extrabold transition', mult > 1 ? 'bg-gold text-black' : 'border border-line bg-surface text-muted')}><Flame size={16} /> ×{mult}</div>
          </div>
          <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-surface-2"><div className={cx('h-full transition-[width] duration-100', left < 10 ? 'bg-danger' : 'bg-brand')} style={{ width: `${(left / DURATION) * 100}%` }} /></div>
          <div className="relative">
            <div className="mb-2 text-xs font-semibold text-muted">{KIND_LABEL[q.kind]}</div>
            <div key={n} className="animate-pop">
              {q.kind === 'letter' && (
                <Choice q="Which letter is the focus of this word?" options={q.options} answer={q.answer} arabic onAnswer={onAnswer}
                  header={<LetterPrompt id={q.letterId} />} />
              )}
              {q.kind === 'rule' && <RuleSpot verseKey={q.key} rule={q.rule} onAnswer={onAnswer} />}
              {q.kind === 'vocab' && (
                <Choice q="What does this word mean?" options={q.options} answer={q.answer} onAnswer={onAnswer}
                  header={<div className="quran mb-4 text-center text-5xl leading-[1.8]">{q.word.text_uthmani}</div>} />
              )}
              {q.kind === 'basics' && <Choice q={q.q} options={q.options} answer={q.answer} onAnswer={onAnswer} />}
            </div>
            {flash && (
              <div className={cx('pointer-events-none absolute -top-2 right-0 animate-pop rounded-full px-3 py-1 text-sm font-extrabold shadow', flash.ok ? 'bg-ok text-white' : 'bg-danger text-white')}>
                {flash.ok ? `+${flash.pts}` : '−3s'}
              </div>
            )}
          </div>
        </div>
      )}

      {phase === 'over' && (
        <Card className="animate-pop py-8 text-center">
          <div className="text-6xl">{score > 0 && score >= high ? '🏆' : '⏱️'}</div>
          <div className="mt-2 text-sm font-semibold uppercase tracking-wide text-muted">Time's up</div>
          <div className="text-5xl font-extrabold">{score}</div>
          {score > 0 && score >= high && <div className="mt-1 font-bold text-gold">New high score!</div>}
          <div className="mx-auto mt-5 grid max-w-xs grid-cols-3 gap-2 text-sm">
            <div className="rounded-xl bg-surface-2 p-2"><div className="font-bold">{stats.ok}/{stats.n}</div><div className="text-xs text-muted">correct</div></div>
            <div className="rounded-xl bg-surface-2 p-2"><div className="font-bold">{best}</div><div className="text-xs text-muted">best streak</div></div>
            <div className="rounded-xl bg-surface-2 p-2"><div className="font-bold">{high}</div><div className="text-xs text-muted">high score</div></div>
          </div>
          <div className="mt-6 flex justify-center gap-2">
            <Button variant="outline" onClick={() => setPhase('intro')}>Change mix</Button>
            <Button variant="gold" onClick={start}><Play size={16} /> Play again</Button>
          </div>
        </Card>
      )}
    </div>
  )
}

function LetterPrompt({ id }: { id: string }) {
  const l = letterById(id)!
  const r = l.examples[0]
  useEffect(() => { void playRef(r, 1, 'Which letter?') }, [r])
  return (
    <div className="mb-4 flex justify-center">
      <button onClick={() => void playRef(r, 1, 'Which letter?')} className="grid h-20 w-20 place-items-center rounded-3xl bg-brand text-brand-ink shadow-lg active:scale-95" aria-label="Replay"><Play size={32} /></button>
    </div>
  )
}
