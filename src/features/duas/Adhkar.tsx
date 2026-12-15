import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, Info, Languages, Pause, Play, RotateCcw, SkipForward } from 'lucide-react'
import { Button, Empty, PageHeader, Progress, Ring, Spinner, cx } from '../../components/ui'
import { ADHKAR_KINDS, getHisnChapter, queryKeys, type AdhkarKind } from '../../data/duas'
import { playClip, pause, usePlayer } from '../../lib/audio/player'
import { useProfileState } from '../../lib/useProfileState'
import { today } from '../../lib/firebase/data'
import { track } from '../../lib/track'
import { feedback, haptic, play } from '../../lib/sound'

export default function Adhkar() {
  const { kind = '' } = useParams()
  const meta = (ADHKAR_KINDS as Record<string, (typeof ADHKAR_KINDS)[AdhkarKind] | undefined>)[kind]
  const chapter = meta?.chapter ?? 0
  const q = useQuery({ queryKey: queryKeys.chapter(chapter), queryFn: () => getHisnChapter(chapter), staleTime: 864e5, enabled: !!meta })
  const nav = useNavigate()

  const [idx, setIdx] = useState(0)
  const [count, setCount] = useState(0)
  const [taps, setTaps] = useState(0)
  const [finished, setFinished] = useState(false)
  const [showTr, setShowTr] = useState(true)
  const [bump, setBump] = useState(0)
  const [done, setDone] = useProfileState<Record<string, boolean>>('adhkar-' + today(), {})
  const advanceTimer = useRef<number | null>(null)
  const started = useRef(Date.now())
  const player = usePlayer()

  useEffect(() => () => { if (advanceTimer.current) clearTimeout(advanceTimer.current) }, [])

  if (!meta) return <Empty icon="🤲" title="Unknown adhkar" action={<Link to="/duas"><Button>Back to duas</Button></Link>} />
  if (q.isLoading) return <><PageHeader title={meta.title} back="/duas" /><Spinner label="Loading adhkar…" /></>
  if (q.isError || !q.data) return <><PageHeader title={meta.title} back="/duas" /><Empty icon="📡" title="Couldn't load" desc="Check your connection." action={<Button onClick={() => void q.refetch()}>Retry</Button>} /></>

  const items = q.data.duas
  const total = items.length
  const d = items[Math.min(idx, total - 1)]
  const target = d.REPEAT
  const progress = (idx + (count / target)) / total
  const clipTitle = `${meta.title} · ${idx + 1}`
  const isPlaying = player.playing && player.title === clipTitle

  const finish = (finalTaps: number) => {
    setFinished(true)
    feedback('complete', [30, 60, 30, 60, 80])
    setDone((v) => ({ ...v, [kind]: true }))
    const minutes = Math.max(1, Math.round((Date.now() - started.current) / 60000))
    void track({ type: 'dhikr', count: finalTaps, xp: 20, minutes, label: meta.title })
  }

  const goNext = (tapsSoFar = taps) => {
    if (advanceTimer.current) { clearTimeout(advanceTimer.current); advanceTimer.current = null }
    if (idx + 1 >= total) { finish(tapsSoFar); return }
    play('flip')
    setIdx((i) => i + 1)
    setCount(0)
  }

  const tap = () => {
    if (count >= target || advanceTimer.current) return
    const c = count + 1
    const t = taps + 1
    setCount(c)
    setTaps(t)
    setBump((b) => b + 1)
    if (c >= target) {
      play('countDone')
      haptic([20, 40, 20])
      advanceTimer.current = window.setTimeout(() => { advanceTimer.current = null; goNext(t) }, 650)
    } else {
      play('count')
      haptic(10)
    }
  }

  const restart = () => {
    play('start')
    setIdx(0); setCount(0); setTaps(0); setFinished(false)
    started.current = Date.now()
  }

  if (finished) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center text-center">
        <div className="animate-pop mb-4 grid h-28 w-28 place-items-center rounded-full bg-brand-soft text-6xl shadow-inner">{meta.emoji}</div>
        <h1 className="text-3xl font-black">Completed!</h1>
        <p className="mt-1 text-muted">{meta.title} · {total} adhkar · {taps} remembrances</p>
        <p className="mt-4 max-w-xs text-sm text-muted">May Allah accept it from you and protect you. Come back {kind === 'morning' ? 'this evening' : kind === 'evening' ? 'tomorrow morning' : 'next time'}.</p>
        <div className="mt-6 flex gap-2">
          <Button variant="outline" onClick={restart}><RotateCcw size={16} /> Again</Button>
          <Button onClick={() => nav('/duas')}>Back to duas</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-[calc(100dvh-9rem)] flex-col">
      <PageHeader
        title={meta.title}
        subtitle={`${idx + 1} of ${total}${done[kind] ? ' · done today ✓' : ''}`}
        back="/duas"
        right={<Button variant="ghost" size="icon" aria-label="Toggle translation" onClick={() => setShowTr((v) => !v)}><Languages size={18} className={cx(showTr && 'text-brand')} /></Button>}
      />
      <Progress value={progress} className="mb-4" />
      {meta.note && idx < 2 && (
        <div className="mb-3 flex gap-2 rounded-xl bg-gold-soft p-3 text-xs text-gold"><Info size={16} className="shrink-0" /> {meta.note}</div>
      )}

      <div key={idx} className="animate-pop flex-1">
        <div className="max-h-[42vh] overflow-y-auto rounded-2xl border border-line bg-surface p-4">
          <p className="arabic text-center text-[1.6rem] leading-[2.2]">{d.ARABIC_TEXT}</p>
          {showTr && (
            <>
              {d.LANGUAGE_ARABIC_TRANSLATED_TEXT && <p className="mt-3 text-center text-sm italic text-brand">{d.LANGUAGE_ARABIC_TRANSLATED_TEXT}</p>}
              {d.TRANSLATED_TEXT && <p className="mt-2 text-center text-sm leading-relaxed text-muted">{d.TRANSLATED_TEXT}</p>}
            </>
          )}
          <p className="mt-3 text-center text-[11px] text-muted">Hisn al-Muslim · ch. {chapter} · #{d.ID}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-col items-center">
        <button
          onClick={tap}
          className={cx(
            'relative grid select-none place-items-center rounded-full transition-transform active:scale-95',
            count >= target && 'animate-pop',
          )}
          style={{ WebkitTapHighlightColor: 'transparent', touchAction: 'manipulation' }}
          aria-label="Count"
        >
          <Ring value={count / target} size={176} stroke={12} tone={count >= target ? 'gold' : 'brand'}>
            <span key={bump} className="animate-pop flex flex-col items-center">
              <span className="text-5xl font-black tabular-nums">{count}</span>
              <span className="text-xs font-semibold text-muted">of {target}</span>
            </span>
          </Ring>
          <span className="pointer-events-none absolute inset-4 rounded-full bg-brand/5" />
        </button>
        <p className="mt-2 text-xs text-muted">Tap the circle each time you say it</p>

        <div className="mt-4 flex w-full items-center justify-between">
          <Button variant="ghost" size="icon" disabled={idx === 0} onClick={() => { play('flip'); setIdx((i) => i - 1); setCount(0) }} aria-label="Previous"><ChevronLeft /></Button>
          <div className="flex gap-2">
            {d.AUDIO && (
              <Button variant="outline" size="sm" onClick={() => (isPlaying ? pause() : void playClip(d.AUDIO, clipTitle))}>
                {isPlaying ? <Pause size={16} /> : <Play size={16} />} Listen
              </Button>
            )}
            {target >= 10 && count < target && (
              <Button variant="outline" size="sm" onClick={() => { const add = Math.min(10, target - count - 1); if (add > 0) { setCount((c) => c + add); setTaps((t) => t + add); play('count') } }}>+10</Button>
            )}
          </div>
          <Button variant="ghost" size="icon" onClick={() => goNext()} aria-label="Skip"><SkipForward size={20} /></Button>
        </div>
        {idx + 1 < total && <p className="mt-1 flex items-center gap-1 text-[11px] text-muted">Next: {items[idx + 1].REPEAT > 1 ? `×${items[idx + 1].REPEAT}` : 'once'} <ChevronRight size={12} /></p>}
      </div>
    </div>
  )
}
