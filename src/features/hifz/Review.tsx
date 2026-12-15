import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { ChevronLeft, Eye, Lightbulb, Pause, Play, RotateCcw, Trophy } from 'lucide-react'
import { getChapterVerses, stripHtml } from '../../lib/quran/api'
import { pause, playChapter, usePlayer } from '../../lib/audio/player'
import { useSettings } from '../../stores/settings'
import { AyahText } from '../../components/AyahText'
import { Button, Card, Empty, Progress, Segmented, Spinner, cx } from '../../components/ui'
import { feedback, haptic, play } from '../../lib/sound'
import { track } from '../../lib/track'
import { GRADES, Rating, dueCards, fmtDue, review, reviewMany, compareKeys, type HifzGrade } from '../../lib/srs/fsrs'
import { Confetti, Star8, useChapters } from '../quran/parts'
import { groupConsecutive, useHifzCards, useHifzToday } from './hifz'

const SESSION_MAX = 25

export default function Review() {
  const [cards, setCards, ready] = useHifzCards()
  const [, addToday] = useHifzToday()
  const chapters = useChapters()
  const [queue, setQueue] = useState<string[][] | null>(null)
  const [idx, setIdx] = useState(0)
  const [reviewed, setReviewed] = useState(0)
  const [again, setAgain] = useState(0)
  const [confetti, setConfetti] = useState(0)
  const tracked = useRef(false)
  const reviewedRef = useRef(0)
  reviewedRef.current = reviewed

  useEffect(() => {
    if (!ready || queue) return
    const due = dueCards(cards).sort(compareKeys)
    setQueue(groupConsecutive(due, 5).slice(0, SESSION_MAX))
  }, [ready, cards, queue])

  const finished = !!queue && queue.length > 0 && idx >= queue.length

  useEffect(() => {
    if (!finished || tracked.current) return
    tracked.current = true
    setConfetti((c) => c + 1)
    play('complete')
    haptic([20, 40, 20])
    if (reviewed) void track({ type: 'review', ayahs: reviewed, xp: Math.max(5, reviewed * 3) })
  }, [finished, reviewed])

  useEffect(() => () => {
    if (!tracked.current && reviewedRef.current) {
      tracked.current = true
      void track({ type: 'review', ayahs: reviewedRef.current, xp: reviewedRef.current * 3 })
    }
  }, [])

  const grade = (keys: string[], g: HifzGrade) => {
    setCards((prev) => reviewMany(prev, keys, g))
    setReviewed((r) => r + keys.length)
    addToday('reviewed', keys.length)
    if (g === Rating.Again) {
      feedback('wrong', 20)
      setAgain((a) => a + 1)
      setQueue((q) => (q && q.filter((x) => x === keys).length < 2 ? [...q, keys] : q))
    } else feedback('correct', 12)
    setIdx((i) => i + 1)
  }

  const header = (
    <div className="mb-4 flex items-center gap-2">
      <Link to="/hifz" className="-ml-2 rounded-xl p-2 hover:bg-surface-2" aria-label="Back"><ChevronLeft /></Link>
      <div className="flex-1">
        <h1 className="text-2xl font-extrabold tracking-tight">Review</h1>
        <p className="text-sm text-muted">Recall each passage from memory, then reveal and grade.</p>
      </div>
    </div>
  )

  if (!ready || !queue || chapters.isLoading) return <div>{header}<Spinner label="Gathering your reviews…" /></div>

  if (!Object.keys(cards).length) {
    return (
      <div className="mx-auto max-w-2xl">
        {header}
        <Empty icon="🌱" title="Nothing memorised yet" desc="Start a memorisation session and your ayahs will appear here when they are due." action={<Link to="/hifz" className="mt-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-brand-ink">Go to Hifz</Link>} />
      </div>
    )
  }

  if (!queue.length) {
    const nextDue = Object.values(cards).sort((a, b) => a.due - b.due)[0]
    return (
      <div className="mx-auto max-w-2xl">
        {header}
        <Empty icon="✨" title="All caught up!" desc={nextDue ? `Your next review is ${fmtDue(nextDue)}. Great time to learn something new.` : undefined} action={<Link to="/hifz" className="mt-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-brand-ink">Back to Hifz</Link>} />
      </div>
    )
  }

  if (finished) {
    return (
      <div className="mx-auto max-w-2xl">
        <Confetti fire={confetti} />
        {header}
        <div className="animate-pop relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 to-emerald-950 p-6 text-center text-white shadow-xl">
          <div className="geo absolute inset-0 opacity-60" />
          <div className="relative">
            <div className="mx-auto mb-3 grid h-20 w-20 place-items-center rounded-full bg-amber-300 text-emerald-950 shadow-lg"><Trophy size={38} /></div>
            <h2 className="text-2xl font-extrabold">Review complete!</h2>
            <p className="mt-1 text-white/80">{reviewed} ayah{reviewed === 1 ? '' : 's'} reviewed{again ? ` · ${again} to strengthen` : ''}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Link to="/hifz" className="inline-flex h-11 items-center rounded-xl bg-amber-300 px-5 font-semibold text-emerald-950">Hifz home</Link>
              <button onClick={() => { play('tap'); setQueue(null); setIdx(0); tracked.current = false; setReviewed(0); setAgain(0) }} className="inline-flex h-11 items-center gap-2 rounded-xl bg-white/10 px-5 font-semibold ring-1 ring-white/30">
                <RotateCcw size={16} /> Check for more
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const group = queue[idx]
  return (
    <div className="mx-auto max-w-3xl">
      <Confetti fire={confetti} />
      {header}
      <div className="mb-1 flex justify-between text-xs font-semibold text-muted">
        <span>{idx + 1} / {queue.length}</span>
        <span>{reviewed} ayahs reviewed</span>
      </div>
      <Progress value={idx / queue.length} tone="gold" className="mb-4 h-2.5" />
      <ReviewCard key={`${idx}-${group[0]}`} keys={group} cards={cards} onGrade={(g) => grade(group, g)} chapterName={(id) => chapters.data?.find((c) => c.id === id)} />
    </div>
  )
}

function ReviewCard({ keys, cards, onGrade, chapterName }: {
  keys: string[]
  cards: ReturnType<typeof useHifzCards>[0]
  onGrade: (g: HifzGrade) => void
  chapterName: (id: number) => { name_simple: string; name_arabic: string; translated_name: { name: string } } | undefined
}) {
  const tid = useSettings((s) => s.translationId)
  const [c, from] = keys[0].split(':').map(Number)
  const to = Number(keys[keys.length - 1].split(':')[1])
  const q = useQuery({ queryKey: ['chapterVerses', c, tid], queryFn: () => getChapterVerses(c, tid), staleTime: 3_600_000 })
  const verses = useMemo(() => (q.data ?? []).filter((v) => v.verse_number >= from && v.verse_number <= to), [q.data, from, to])
  const [mode, setMode] = useState<'blank' | 'hint'>('blank')
  const [revealed, setRevealed] = useState<Set<string>>(new Set())
  const [showAll, setShowAll] = useState(false)
  const p = usePlayer()
  const mine = p.mode === 'chapter' && p.chapter === c
  const ch = chapterName(c)
  const total = verses.reduce((a, v) => a + v.words.filter((w) => w.char_type_name === 'word').length, 0)
  const previews = useMemo(() => {
    const now = new Date()
    return Object.fromEntries(GRADES.map((g) => [g.grade, fmtDue(review(cards[keys[0]], g.grade, now), now.getTime())]))
  }, [cards, keys])

  if (q.isLoading) return <Spinner />
  if (q.isError) return <Card className="text-center text-danger">Could not load these ayahs. <Button variant="secondary" onClick={() => void q.refetch()}>Retry</Button></Card>

  const tone: Record<string, string> = {
    danger: 'border-danger/40 hover:bg-danger/10 text-danger',
    gold: 'border-gold/50 hover:bg-gold-soft text-gold',
    brand: 'border-brand/40 hover:bg-brand-soft text-brand',
    ok: 'border-ok/40 hover:bg-ok/10 text-ok',
  }

  return (
    <div className="animate-pop overflow-hidden rounded-3xl border border-line bg-surface">
      <div className="pattern-bg flex items-center gap-3 border-b border-line p-4">
        <Star8 size={40}>{c}</Star8>
        <div className="min-w-0 flex-1">
          <div className="truncate text-lg font-extrabold">{ch?.name_simple ?? `Surah ${c}`} {from}{to !== from ? `–${to}` : ''}</div>
          <div className="text-xs text-muted">{keys.length} ayah{keys.length === 1 ? '' : 's'} · {ch?.translated_name.name}</div>
        </div>
        <div className="arabic text-2xl text-brand">{ch?.name_arabic}</div>
      </div>

      <div className="p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <Segmented<'blank' | 'hint'> value={mode} onChange={setMode} options={[{ value: 'blank', label: 'Blank' }, { value: 'hint', label: <span className="inline-flex items-center gap-1"><Lightbulb size={13} /> First letters</span> }]} />
          <span className="text-xs tabular-nums text-muted">{showAll ? total : revealed.size}/{total} shown</span>
        </div>
        <p className="mb-3 text-sm text-muted">Recite from memory. Tap a word to peek at it.</p>

        <div className="space-y-4">
          {verses.map((v) => (
            <div key={v.verse_key}>
              <AyahText
                verse={v}
                wbw={false}
                className="text-right"
                wordState={(pos) => {
                  if (mine && p.activeVerse === v.verse_key && p.activeWord === pos) return 'active'
                  if (showAll || revealed.has(`${v.verse_key}#${pos}`)) return undefined
                  return mode === 'hint' ? 'hint' : 'hidden'
                }}
                onWord={(w) => {
                  const id = `${v.verse_key}#${w.position}`
                  if (showAll || revealed.has(id)) return
                  play('reveal')
                  setRevealed((s) => new Set(s).add(id))
                }}
              />
              {showAll && v.translations?.[0] && <p className="mt-1 text-sm leading-relaxed text-muted">{stripHtml(v.translations[0].text)}</p>}
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-line bg-surface-2/40 p-3">
        {!showAll ? (
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={() => { if (mine && p.playing) pause(); else void playChapter(c, { from, to, title: `${ch?.name_simple ?? ''} ${from}–${to}` }) }}>
              {mine && p.playing ? <Pause size={16} /> : <Play size={16} />} Listen
            </Button>
            <Button onClick={() => { play('reveal'); setShowAll(true) }}><Eye size={16} /> Reveal & grade</Button>
          </div>
        ) : (
          <div>
            <div className="mb-2 text-center text-sm font-semibold">How well did you remember it?{revealed.size ? <span className="font-normal text-muted"> ({revealed.size} peek{revealed.size === 1 ? '' : 's'})</span> : null}</div>
            <div className="grid grid-cols-4 gap-2">
              {GRADES.map((g) => (
                <button key={g.grade} onClick={() => onGrade(g.grade)} className={cx('rounded-2xl border-2 bg-surface px-1 py-2.5 text-center transition active:scale-95', tone[g.tone])}>
                  <div className="text-sm font-extrabold sm:text-base">{g.label}</div>
                  <div className="text-[10px] text-muted sm:text-xs">{previews[g.grade]}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
