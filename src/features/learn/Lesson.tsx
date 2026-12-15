import { useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowRight, Heart, Lightbulb, RotateCcw, X } from 'lucide-react'
import { courseById, lessonKey, type Block, type Exercise, type ProgressMap } from '../../data/courses'
import { AyahText } from '../../components/AyahText'
import { Button, Empty, Progress, Ring, cx } from '../../components/ui'
import { useProfileState } from '../../lib/useProfileState'
import { useActiveProfile } from '../../stores/auth'
import { feedback, play } from '../../lib/sound'
import { track } from '../../lib/track'
import { ExerciseView } from './Exercise'
import { QuranWord, Shimmer, VersePlay, useVerse } from './shared'
import { stripHtml } from '../../lib/quran/api'

const HEARTS = 3

export default function LessonRoute() {
  const { courseId = '', lessonId = '' } = useParams()
  return <Lesson key={courseId + '/' + lessonId} courseId={courseId} lessonId={lessonId} />
}

function Lesson({ courseId, lessonId }: { courseId: string; lessonId: string }) {
  const nav = useNavigate()
  const kid = useActiveProfile()?.ageBand === 'kid'
  const course = courseById(courseId)
  const idx = course?.lessons.findIndex((l) => l.id === lessonId) ?? -1
  const lesson = course && idx >= 0 ? course.lessons[idx] : null
  const [, setProgress] = useProfileState<ProgressMap>('lessonProgress', {})
  const started = useRef(Date.now())

  const [phase, setPhase] = useState<'learn' | 'practice' | 'done' | 'fail'>('learn')
  const [step, setStep] = useState(0)
  const [queue, setQueue] = useState<Exercise[]>(() => lesson?.exercises ?? [])
  const [qi, setQi] = useState(0)
  const [answered, setAnswered] = useState<null | boolean>(null)
  const [hearts, setHearts] = useState(HEARTS)
  const [firstTry, setFirstTry] = useState(0)
  const [streak, setStreak] = useState(0)
  const [result, setResult] = useState<{ xp: number; score: number } | null>(null)
  const seenWrong = useRef(new Set<Exercise>())

  const total = (lesson?.blocks.length ?? 0) + (lesson?.exercises.length ?? 0)
  const pos = phase === 'learn' ? step : (lesson?.blocks.length ?? 0) + Math.min(qi, lesson?.exercises.length ?? 0)
  const next = course?.lessons[idx + 1]

  if (!course || !lesson) return <Empty icon="📚" title="Lesson not found" action={<Link to="/learn" className="font-semibold text-brand">Back to courses</Link>} />

  const finish = () => {
    const score = lesson.exercises.length ? firstTry / lesson.exercises.length : 1
    const xp = lesson.xp + (score === 1 ? 5 : 0)
    const minutes = Math.max(1, Math.round((Date.now() - started.current) / 60000))
    setProgress((p) => ({ ...p, [lessonKey(course.id, lesson.id)]: { done: true, score: Math.max(score, p[lessonKey(course.id, lesson.id)]?.score ?? 0) } }))
    void track({ type: 'lesson', xp, minutes, accuracy: score, label: lesson.title })
    play('complete')
    setResult({ xp, score })
    setPhase('done')
  }

  const onAnswer = (ok: boolean) => {
    const ex = queue[qi]
    setAnswered(ok)
    if (ok) {
      if (!seenWrong.current.has(ex)) setFirstTry((n) => n + 1)
      setStreak((s) => { const n = s + 1; if (n > 0 && n % 3 === 0) setTimeout(() => play('streak'), 350); return n })
    } else {
      setStreak(0)
      seenWrong.current.add(ex)
      setHearts((h) => h - 1)
      setQueue((q) => [...q, ex])
    }
  }

  const advance = () => {
    play('tap')
    if (phase === 'learn') {
      if (step + 1 < lesson.blocks.length) setStep(step + 1)
      else { play('start'); setPhase('practice') }
      return
    }
    if (hearts <= 0) { feedback('wrong', [60, 60, 60]); setPhase('fail'); return }
    setAnswered(null)
    if (qi + 1 >= queue.length) finish()
    else setQi(qi + 1)
  }

  const restart = () => {
    setPhase('learn'); setStep(0); setQueue(lesson.exercises); setQi(0); setAnswered(null); setHearts(HEARTS); setFirstTry(0); setStreak(0)
    seenWrong.current = new Set(); started.current = Date.now()
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-8rem)] max-w-xl flex-col">
      <div className="mb-5 flex items-center gap-3">
        <button onClick={() => nav(`/learn/course/${course.id}`)} className="rounded-xl p-1.5 text-muted hover:bg-surface-2" aria-label="Close lesson"><X /></button>
        <Progress value={phase === 'done' ? 1 : pos / Math.max(1, total)} className="h-3 flex-1" />
        <div className="flex items-center gap-0.5">
          {Array.from({ length: HEARTS }).map((_, i) => (
            <Heart key={i} size={18} className={cx('transition', i < hearts ? 'fill-danger text-danger' : 'text-line')} />
          ))}
        </div>
      </div>

      {phase === 'learn' && (
        <div key={step} className="flex-1 animate-pop">
          {step === 0 && (
            <div className="mb-4">
              <div className={cx(kid ? 'text-6xl' : 'text-4xl')}>{lesson.emoji}</div>
              <h1 className={cx('mt-1 font-extrabold tracking-tight', kid ? 'text-3xl' : 'text-2xl')}>{lesson.title}</h1>
              <p className="text-sm text-muted">{lesson.summary}</p>
            </div>
          )}
          <BlockView b={lesson.blocks[step]} kid={kid} />
        </div>
      )}

      {phase === 'practice' && queue[qi] && (
        <div key={qi} className="flex-1 animate-pop">
          {streak >= 3 && <div className="mb-2 text-sm font-bold text-gold">🔥 {streak} in a row!</div>}
          <ExerciseView ex={queue[qi]} onAnswer={onAnswer} kid={kid} />
        </div>
      )}

      {phase === 'done' && result && (
        <div className="flex flex-1 animate-pop flex-col items-center justify-center text-center">
          <div className="mb-3 text-7xl">{result.score === 1 ? '🏆' : result.score >= 0.7 ? '🌟' : '👏'}</div>
          <h2 className="text-3xl font-extrabold">{kid ? 'Amazing work!' : 'Lesson complete!'}</h2>
          <p className="mt-1 text-muted">{lesson.title}</p>
          <div className="mt-6 grid w-full max-w-sm grid-cols-2 gap-3">
            <div className="rounded-2xl border border-line bg-surface p-4"><div className="text-xs font-bold uppercase text-gold">XP</div><div className="text-3xl font-extrabold">+{result.xp}</div></div>
            <div className="flex flex-col items-center rounded-2xl border border-line bg-surface p-3"><Ring value={result.score} size={60}>{Math.round(result.score * 100)}%</Ring><div className="mt-1 text-xs text-muted">first-try accuracy</div></div>
          </div>
          {result.score === 1 && <p className="mt-3 text-sm font-semibold text-ok">Perfect! +5 bonus XP</p>}
        </div>
      )}

      {phase === 'fail' && (
        <div className="flex flex-1 animate-pop flex-col items-center justify-center text-center">
          <div className="mb-3 text-7xl">💔</div>
          <h2 className="text-2xl font-extrabold">Out of hearts</h2>
          <p className="mt-1 max-w-xs text-sm text-muted">No problem: review the lesson and try again. Every mistake is part of learning.</p>
        </div>
      )}

      <div className={cx('sticky bottom-16 z-10 -mx-4 mt-6 border-t px-4 py-3 md:bottom-0',
        answered === true ? 'border-ok/30 bg-ok/10' : answered === false ? 'border-danger/30 bg-danger/10' : 'border-line bg-bg/90 backdrop-blur')}>
        {phase === 'learn' && <Button size="lg" className="w-full" onClick={advance}>{step + 1 < lesson.blocks.length ? 'Continue' : 'Start practice'} <ArrowRight size={18} /></Button>}
        {phase === 'practice' && (
          answered === null
            ? <div className="py-3 text-center text-sm text-muted">Choose an answer</div>
            : (
              <div className="flex items-center gap-3">
                <div className={cx('flex-1 font-bold', answered ? 'text-ok' : 'text-danger')}>{answered ? pickPraise(kid) : 'Not quite: you will see it again.'}</div>
                <Button size="lg" variant={answered ? 'primary' : 'danger'} onClick={advance}>Continue</Button>
              </div>
            )
        )}
        {phase === 'done' && (
          <div className="grid grid-cols-2 gap-2">
            <Button size="lg" variant="outline" onClick={() => nav(`/learn/course/${course.id}`)}>Course</Button>
            {next ? <Button size="lg" onClick={() => nav(`/learn/course/${course.id}/${next.id}`)}>Next lesson</Button> : <Button size="lg" variant="gold" onClick={() => nav('/learn')}>All courses</Button>}
          </div>
        )}
        {phase === 'fail' && <Button size="lg" className="w-full" onClick={restart}><RotateCcw size={18} /> Try again</Button>}
      </div>
    </div>
  )
}

const PRAISE = ['Correct!', 'Excellent!', 'Well done!', 'Spot on!', 'Māshāʾ Allāh!']
const KID_PRAISE = ['Super star! ⭐', 'You got it! 🎉', 'Awesome! 🚀', 'Brilliant! 🌈']
const pickPraise = (kid: boolean) => { const a = kid ? KID_PRAISE : PRAISE; return a[Math.floor(Math.random() * a.length)] }

export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return <>{parts.map((p, i) => (p.startsWith('**') ? <b key={i}>{p.slice(2, -2)}</b> : <span key={i}>{p}</span>))}</>
}

export function BlockView({ b, kid }: { b: Block; kid?: boolean }) {
  switch (b.t) {
    case 'text': return <p className={cx('leading-relaxed', kid ? 'text-lg' : 'text-base')}><Rich text={b.text} /></p>
    case 'tip': return <div className="flex gap-3 rounded-2xl border border-gold/30 bg-gold-soft/50 p-4 text-sm"><Lightbulb size={20} className="shrink-0 text-gold" /><span><Rich text={b.text} /></span></div>
    case 'letters': return (
      <div>
        <div dir="rtl" className="flex flex-wrap justify-center gap-2">
          {b.items.map((x, i) => (
            <span key={i} className="arabic grid min-h-20 min-w-20 animate-pop place-items-center rounded-2xl border-2 border-line bg-surface px-3 text-5xl leading-[1.6] shadow-sm" style={{ animationDelay: `${i * 40}ms` }}>{x}</span>
          ))}
        </div>
        {b.caption && <p className="mt-3 text-center text-sm text-muted">{b.caption}</p>}
      </div>
    )
    case 'word': return <QuranWord r={{ ch: b.ref[0], v: b.ref[1], pos: b.ref[2] }} big caption={b.caption} />
    case 'ayah': return <AyahBlock verseKey={b.key} caption={b.caption} tajweed={b.tajweed} />
    case 'table': return (
      <div className="overflow-hidden rounded-2xl border border-line">
        <table className="w-full text-sm">
          {b.head && <thead className="bg-surface-2 text-left text-xs uppercase tracking-wide text-muted"><tr>{b.head.map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr></thead>}
          <tbody>{b.rows.map((r, i) => <tr key={i} className="border-t border-line">{r.map((c, j) => <td key={j} className={cx('px-3 py-2', /[؀-ۿ]/.test(c) && 'arabic text-xl')} dir="auto">{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    )
    case 'link': return <Link to={b.to} className="block rounded-2xl border border-brand/30 bg-brand-soft p-4 font-semibold text-brand">{b.label} →</Link>
  }
}

function AyahBlock({ verseKey, caption, tajweed }: { verseKey: string; caption?: string; tajweed?: boolean }): ReactNode {
  const q = useVerse(verseKey)
  const tr = useMemo(() => (q.data?.translations?.[0]?.text ? stripHtml(q.data.translations[0].text) : null), [q.data])
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      {q.data ? <AyahText verse={q.data} tajweed={tajweed} size={30} wbw={false} /> : <Shimmer className="h-16" />}
      {tr && <p className="mt-2 text-sm text-muted">{tr}</p>}
      <div className="mt-3 flex items-center gap-2">
        <VersePlay verseKey={verseKey} />
        {caption && <span className="text-xs font-medium text-brand">{caption}</span>}
      </div>
    </div>
  )
}
