import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Check, Play, Snail, X } from 'lucide-react'
import type { Exercise as Ex } from '../../data/courses'
import { RULES } from '../../lib/quran/tajweed'
import { feedback, play } from '../../lib/sound'
import { cx } from '../../components/ui'
import { Shimmer, TajweedFocus, playRef, shuffle, useVerse } from './shared'

export function ExerciseView({ ex, onAnswer, kid }: { ex: Ex; onAnswer: (ok: boolean) => void; kid?: boolean }) {
  switch (ex.t) {
    case 'mcq': return <Choice q={ex.q} options={ex.options} answer={ex.answer} arabic={ex.arabic} explain={ex.explain} onAnswer={onAnswer} kid={kid} />
    case 'tf': return <Choice q={ex.q} options={['True', 'False']} answer={ex.answer ? 0 : 1} explain={ex.explain} onAnswer={onAnswer} kid={kid} />
    case 'listen': return <Listen ex={ex} onAnswer={onAnswer} kid={kid} />
    case 'match': return <Match q={ex.q} pairs={ex.pairs} onAnswer={onAnswer} />
    case 'rule': return <RuleSpot verseKey={ex.key} rule={ex.rule} explain={ex.explain} onAnswer={onAnswer} kid={kid} />
  }
}

export function Choice({ q, options, answer, arabic, explain, onAnswer, kid, header }: {
  q: string; options: string[]; answer: number; arabic?: boolean; explain?: string; onAnswer: (ok: boolean) => void; kid?: boolean; header?: ReactNode
}) {
  const [picked, setPicked] = useState<number | null>(null)
  const choose = (i: number) => {
    if (picked !== null) return
    setPicked(i)
    const ok = i === answer
    feedback(ok ? 'correct' : 'wrong', ok ? 15 : [30, 50, 30])
    onAnswer(ok)
  }
  return (
    <div>
      <h3 className={cx('mb-4 font-bold', kid ? 'text-2xl' : 'text-xl')}>{q}</h3>
      {header}
      <div className={cx('grid gap-2', options.length > 3 || arabic ? 'grid-cols-2' : 'grid-cols-1')}>
        {options.map((o, i) => {
          const state = picked === null ? null : i === answer ? 'ok' : i === picked ? 'bad' : 'dim'
          return (
            <button
              key={i}
              onClick={() => choose(i)}
              className={cx(
                'flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 border-b-4 px-3 py-3 font-semibold transition active:translate-y-0.5',
                state === null && 'border-line bg-surface hover:bg-surface-2',
                state === 'ok' && 'animate-pop border-ok bg-ok/15 text-ok',
                state === 'bad' && 'border-danger bg-danger/10 text-danger',
                state === 'dim' && 'border-line opacity-50',
                arabic ? 'arabic text-3xl' : kid ? 'text-lg' : 'text-base',
              )}
            >
              {state === 'ok' && <Check size={18} />}{state === 'bad' && <X size={18} />}<span dir="auto">{o}</span>
            </button>
          )
        })}
      </div>
      {picked !== null && explain && <p className="mt-3 animate-pop rounded-xl bg-surface-2 p-3 text-sm">{explain}</p>}
    </div>
  )
}

function Listen({ ex, onAnswer, kid }: { ex: Extract<Ex, { t: 'listen' }>; onAnswer: (ok: boolean) => void; kid?: boolean }) {
  const r = { ch: ex.ref[0], v: ex.ref[1], pos: ex.ref[2] }
  const [playing, setPlaying] = useState(false)
  const go = async (rate: number) => { setPlaying(true); await playRef(r, rate, 'Listen'); setPlaying(false) }
  useEffect(() => { void go(1) }, [])
  return (
    <Choice
      q={ex.q} options={ex.options} answer={ex.answer} arabic={ex.arabic} explain={ex.explain} onAnswer={onAnswer} kid={kid}
      header={
        <div className="mb-5 flex items-center justify-center gap-3">
          <button onClick={() => void go(1)} className={cx('grid h-20 w-20 place-items-center rounded-3xl bg-brand text-brand-ink shadow-lg transition active:scale-95', playing && 'animate-pulse')} aria-label="Play"><Play size={34} /></button>
          <button onClick={() => void go(0.6)} className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-soft text-brand transition active:scale-95" aria-label="Play slowly"><Snail size={24} /></button>
        </div>
      }
    />
  )
}

function Match({ q, pairs, onAnswer }: { q: string; pairs: [string, string][]; onAnswer: (ok: boolean) => void }) {
  const left = useMemo(() => shuffle(pairs.map((p, i) => ({ t: p[0], i }))), [pairs])
  const right = useMemo(() => shuffle(pairs.map((p, i) => ({ t: p[1], i }))), [pairs])
  const [sel, setSel] = useState<number | null>(null)
  const [done, setDone] = useState<number[]>([])
  const [bad, setBad] = useState<number | null>(null)
  const [mistakes, setMistakes] = useState(0)
  const pickRight = (i: number) => {
    if (sel === null || done.includes(i)) return
    if (i === sel) {
      const next = [...done, i]
      setDone(next)
      setSel(null)
      if (next.length === pairs.length) { feedback('correct', 15); onAnswer(mistakes <= 1) } else play('count')
    } else {
      setBad(i)
      setMistakes((m) => m + 1)
      feedback('wrong', [30, 40, 30])
      setTimeout(() => setBad(null), 500)
    }
  }
  const isAr = (s: string) => /[؀-ۿ]/.test(s)
  const cell = (on: boolean, ok: boolean, wrong: boolean) => cx('min-h-14 w-full rounded-2xl border-2 border-b-4 px-2 py-2 font-semibold transition',
    ok ? 'border-ok/40 bg-ok/10 text-ok opacity-60' : wrong ? 'animate-pop border-danger bg-danger/10' : on ? 'border-brand bg-brand-soft text-brand' : 'border-line bg-surface hover:bg-surface-2')
  return (
    <div>
      <h3 className="mb-4 text-xl font-bold">{q}</h3>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-2">
          {left.map((x) => (
            <button key={x.i} disabled={done.includes(x.i)} onClick={() => { play('tap'); setSel(x.i) }} className={cell(sel === x.i, done.includes(x.i), false)}>
              <span className={isAr(x.t) ? 'arabic text-2xl' : ''}>{x.t}</span>
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {right.map((x) => (
            <button key={x.i} disabled={done.includes(x.i)} onClick={() => pickRight(x.i)} className={cell(false, done.includes(x.i), bad === x.i)}>
              <span className={isAr(x.t) ? 'arabic text-2xl' : 'text-sm'}>{x.t}</span>
            </button>
          ))}
        </div>
      </div>
      {sel === null && done.length < pairs.length && <p className="mt-3 text-center text-xs text-muted">Tap an item on the left, then its match on the right.</p>}
    </div>
  )
}

export function RuleSpot({ verseKey, rule, explain, onAnswer, kid }: { verseKey: string; rule: string; explain?: string; onAnswer: (ok: boolean) => void; kid?: boolean }) {
  const q = useVerse(verseKey)
  const info = RULES.find((r) => r.key === rule)!
  const options = useMemo(() => shuffle([info, ...shuffle(RULES.filter((r) => r.key !== rule)).slice(0, 3)]), [info, rule])
  return (
    <Choice
      q="Which tajweed rule is highlighted?"
      options={options.map((o) => o.name)}
      answer={options.indexOf(info)}
      explain={explain ?? `${info.name}: ${info.short}`}
      onAnswer={onAnswer}
      kid={kid}
      header={
        <div className="mb-4 rounded-2xl border border-line bg-bg p-3 text-center">
          {q.data ? <TajweedFocus verse={q.data} classes={info.rules} size={30} dim /> : <Shimmer className="h-14" />}
          <div className="mt-1 text-xs text-muted">Quran {verseKey}</div>
        </div>
      }
    />
  )
}
