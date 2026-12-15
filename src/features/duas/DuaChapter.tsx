import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { Brain, Check, Copy, Eye, Heart, Pause, Play, RotateCcw, Volume2 } from 'lucide-react'
import { Button, Card, Empty, PageHeader, Pill, Progress, Spinner, cx } from '../../components/ui'
import { toast } from '../../components/toast'
import { getHisnChapter, getHisnChapters, favKey, queryKeys, type HisnDua } from '../../data/duas'
import { playClip, pause, usePlayer } from '../../lib/audio/player'
import { useProfileState } from '../../lib/useProfileState'
import { track } from '../../lib/track'
import { feedback, play } from '../../lib/sound'

export default function DuaChapter() {
  const { id = '' } = useParams()
  const q = useQuery({ queryKey: queryKeys.chapter(id), queryFn: () => getHisnChapter(id), staleTime: 864e5, enabled: !!id })
  const list = useQuery({ queryKey: queryKeys.chapters, queryFn: getHisnChapters, staleTime: 864e5 })
  const meta = list.data?.find((c) => String(c.ID) === id)
  const [favs, setFavs] = useProfileState<string[]>('favDuas', [])
  const player = usePlayer()
  const fullTitle = `${meta?.TITLE ?? 'Duas'} (full chapter)`
  const chapterAudioPlaying = player.playing && player.title === fullTitle

  useEffect(() => {
    if (!q.data || !location.hash) return
    const el = document.getElementById(location.hash.slice(1))
    if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 150)
  }, [q.data])

  const title = meta?.TITLE ?? q.data?.title ?? 'Duas'

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={`Hisn al-Muslim · chapter ${id}`}
        back="/duas"
        right={meta?.AUDIO_URL ? (
          <Button
            variant="secondary"
            size="icon"
            aria-label="Play whole chapter"
            onClick={() => (chapterAudioPlaying ? pause() : void playClip(meta.AUDIO_URL, fullTitle))}
          >
            {chapterAudioPlaying ? <Pause size={18} /> : <Volume2 size={18} />}
          </Button>
        ) : undefined}
      />
      {q.isLoading && <Spinner label="Loading…" />}
      {q.isError && <Empty icon="📡" title="Couldn't load this chapter" desc="Check your connection." action={<Button onClick={() => void q.refetch()}>Retry</Button>} />}
      {q.data && !q.data.duas.length && <Empty title="No duas in this chapter" />}
      <div className="space-y-4">
        {q.data?.duas.map((d, i) => (
          <DuaCard
            key={d.ID}
            d={d}
            index={i + 1}
            chapterId={id}
            chapterTitle={title}
            fav={favs.includes(favKey(id, d.ID))}
            onFav={() => {
              const k = favKey(id, d.ID)
              const on = !favs.includes(k)
              setFavs((v) => (on ? [...v, k] : v.filter((x) => x !== k)))
              feedback(on ? 'correct' : 'tap', 10)
              if (on) toast('Saved to favourites', 'ok')
            }}
          />
        ))}
      </div>
      {q.data && <p className="mt-6 text-center text-xs text-muted">Source: Hisn al-Muslim, compiled by Sa'id ibn Wahf al-Qahtani. Text and audio from hisnmuslim.com.</p>}
    </div>
  )
}

export function DuaCard({ d, index, chapterId, chapterTitle, fav, onFav }: { d: HisnDua; index: number; chapterId: string; chapterTitle: string; fav: boolean; onFav: () => void }) {
  const [memo, setMemo] = useState(false)
  const player = usePlayer()
  const clipTitle = `${chapterTitle} · ${index}`
  const isPlaying = player.playing && player.title === clipTitle

  const copy = async () => {
    const text = [d.ARABIC_TEXT, d.LANGUAGE_ARABIC_TRANSLATED_TEXT, d.TRANSLATED_TEXT, `— Hisn al-Muslim ${chapterId}, #${d.ID}`].filter(Boolean).join('\n\n')
    try {
      await navigator.clipboard.writeText(text)
      feedback('correct', 8)
      toast('Copied', 'ok')
    } catch {
      toast('Could not copy', 'error')
    }
  }

  return (
    <div id={`dua-${d.ID}`} className="scroll-mt-20">
    <Card>
      <div className="mb-3 flex items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-soft text-xs font-bold text-brand">{index}</span>
        {d.REPEAT > 1 && <Pill tone="gold">Repeat ×{d.REPEAT}</Pill>}
        <span className="flex-1" />
        {d.AUDIO && (
          <Button variant="ghost" size="icon" aria-label="Play audio" onClick={() => (isPlaying ? pause() : void playClip(d.AUDIO, clipTitle))}>
            {isPlaying ? <Pause size={18} className="text-brand" /> : <Play size={18} />}
          </Button>
        )}
        <Button variant="ghost" size="icon" aria-label="Copy" onClick={() => void copy()}><Copy size={17} /></Button>
        <Button variant="ghost" size="icon" aria-label="Favourite" onClick={onFav} sound={false}>
          <Heart size={18} className={cx('transition', fav && 'scale-110 fill-rose-500 text-rose-500')} />
        </Button>
      </div>

      {memo ? (
        <Memorize text={d.ARABIC_TEXT} label={chapterTitle} onClose={() => setMemo(false)} />
      ) : (
        <p className="arabic text-[1.65rem] leading-[2.2] text-ink">{d.ARABIC_TEXT}</p>
      )}

      {d.LANGUAGE_ARABIC_TRANSLATED_TEXT && <p className="mt-3 text-sm italic text-brand">{d.LANGUAGE_ARABIC_TRANSLATED_TEXT}</p>}
      {d.TRANSLATED_TEXT && <p className="mt-2 text-[15px] leading-relaxed text-ink/90">{d.TRANSLATED_TEXT}</p>}

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
        <span className="text-xs text-muted">Hisn al-Muslim · ch. {chapterId} · #{d.ID}</span>
        {!memo && <Button size="sm" variant="secondary" onClick={() => { play('start'); setMemo(true) }}><Brain size={16} /> Memorize</Button>}
      </div>
    </Card>
    </div>
  )
}

const LEVELS = 4

function Memorize({ text, label, onClose }: { text: string; label: string; onClose: () => void }) {
  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text])
  const order = useMemo(() => words.map((_, i) => i).sort((a, b) => ((a * 2654435761) % 997) - ((b * 2654435761) % 997)), [words])
  const [level, setLevel] = useState(1)
  const [revealed, setRevealed] = useState<Set<number>>(new Set())
  const [done, setDone] = useState(false)

  const hidden = useMemo(() => {
    const n = level >= LEVELS ? words.length : Math.round((words.length * level) / LEVELS)
    return new Set(order.slice(0, n))
  }, [level, order, words.length])

  const knew = () => {
    if (level >= LEVELS) {
      setDone(true)
      feedback('complete', [20, 40, 20, 40, 60])
      void track({ type: 'dua', xp: 10, label })
      return
    }
    feedback('correct', 12)
    setRevealed(new Set())
    setLevel((l) => l + 1)
  }
  const again = () => {
    play('flip')
    setRevealed(new Set())
    setLevel((l) => Math.max(1, l - 1))
  }

  if (done) {
    return (
      <div className="animate-pop rounded-2xl bg-brand-soft p-6 text-center">
        <div className="text-4xl">🌟</div>
        <div className="mt-2 text-lg font-bold text-brand">Memorized, ma sha' Allah!</div>
        <p className="text-sm text-muted">You recited it with every word hidden. Review it again tomorrow to make it stick.</p>
        <div className="mt-4 flex justify-center gap-2">
          <Button variant="outline" size="sm" onClick={() => { setDone(false); setLevel(1); setRevealed(new Set()) }}><RotateCcw size={16} /> Practise again</Button>
          <Button size="sm" onClick={onClose}>Done</Button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-3 flex items-center gap-3">
        <Progress value={level / LEVELS} className="flex-1" />
        <span className="text-xs font-semibold text-muted">Step {level}/{LEVELS}</span>
      </div>
      <p className="arabic flex flex-wrap gap-x-2 gap-y-1 text-[1.65rem] leading-[2.2]" dir="rtl">
        {words.map((w, i) => {
          const isHidden = hidden.has(i) && !revealed.has(i)
          return isHidden ? (
            <button
              key={i}
              onClick={() => { play('reveal'); setRevealed((s) => new Set(s).add(i)) }}
              className="my-1 inline-block rounded-lg bg-surface-2 px-1 align-middle text-transparent ring-1 ring-line transition hover:bg-brand-soft"
              style={{ minWidth: `${Math.max(2, w.length * 0.45)}em` }}
              aria-label="Reveal word"
            >
              {w}
            </button>
          ) : (
            <span key={i} className={cx(revealed.has(i) && 'text-gold')}>{w}</span>
          )
        })}
      </p>
      <p className="mt-2 text-xs text-muted">Recite from memory, tapping a blank only if you get stuck. Then check yourself honestly.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={knew}><Check size={16} /> {level >= LEVELS ? 'I recited it all' : 'I knew it'}</Button>
        <Button size="sm" variant="outline" onClick={again}><Eye size={16} /> Show more</Button>
        <Button size="sm" variant="ghost" onClick={onClose}>Exit</Button>
      </div>
      {revealed.size > 0 && <p className="mt-2 text-xs text-gold">{revealed.size} word{revealed.size === 1 ? '' : 's'} peeked: try this step again before moving on.</p>}
    </div>
  )
}
