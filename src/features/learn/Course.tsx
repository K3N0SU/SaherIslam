import { Link, useParams } from 'react-router'
import { Check, Lock, Star } from 'lucide-react'
import { courseById, courseProgress, isUnlocked, lessonKey, TRACKS, type ProgressMap } from '../../data/courses'
import { Empty, PageHeader, Progress, cx } from '../../components/ui'
import { useProfileState } from '../../lib/useProfileState'
import { useActiveProfile } from '../../stores/auth'
import { play } from '../../lib/sound'
import { toast } from '../../components/toast'

const OFFSETS = [0, 52, 78, 52, 0, -52, -78, -52]

export default function Course() {
  const { courseId = '' } = useParams()
  const c = courseById(courseId)
  const [progress] = useProfileState<ProgressMap>('lessonProgress', {})
  const kid = useActiveProfile()?.ageBand === 'kid'
  if (!c) return <Empty icon="📚" title="Course not found" action={<Link to="/learn" className="font-semibold text-brand">All courses</Link>} />
  const p = courseProgress(c, progress)
  const track = TRACKS.find((t) => t.id === c.track)!
  const currentIdx = c.lessons.findIndex((l, i) => isUnlocked(c, i, progress) && !progress[lessonKey(c.id, l.id)]?.done)

  return (
    <div className="pb-10">
      <PageHeader title={c.title} subtitle={`${track.emoji} ${track.name} · ${c.subtitle}`} back="/learn" />
      <div className="mb-6 rounded-2xl border border-line bg-surface p-4">
        <div className="flex items-center justify-between text-sm"><span className="font-semibold">{p.done} / {p.total} lessons</span><span className="text-muted">{Math.round(p.pct * 100)}%</span></div>
        <Progress value={p.pct} className="mt-2 h-3" tone={p.pct === 1 ? 'gold' : 'brand'} />
      </div>

      <div className="relative mx-auto flex max-w-sm flex-col items-center gap-5">
        {c.lessons.map((l, i) => {
          const done = !!progress[lessonKey(c.id, l.id)]?.done
          const score = progress[lessonKey(c.id, l.id)]?.score ?? 0
          const unlocked = isUnlocked(c, i, progress)
          const current = i === currentIdx
          const x = OFFSETS[i % OFFSETS.length]
          const node = (
            <span className={cx(
              'relative grid h-20 w-20 place-items-center rounded-full border-b-[6px] text-3xl shadow-md transition active:translate-y-1 active:border-b-2',
              done ? 'border-amber-600 bg-gold text-black' : current ? 'border-emerald-800 bg-brand text-brand-ink' : unlocked ? 'border-line bg-surface' : 'border-line bg-surface-2 text-muted',
              current && 'ring-4 ring-brand/25',
            )}>
              {done ? (kid ? l.emoji : <Check size={34} strokeWidth={3} />) : unlocked ? l.emoji : <Lock size={26} />}
              {current && <span className="absolute -top-9 whitespace-nowrap rounded-xl bg-surface px-3 py-1 text-xs font-extrabold text-brand shadow-md after:absolute after:left-1/2 after:top-full after:-translate-x-1/2 after:border-8 after:border-transparent after:border-t-[var(--surface)] after:content-['']">{p.done === 0 ? 'START' : 'NEXT'}</span>}
            </span>
          )
          return (
            <div key={l.id} className="flex flex-col items-center" style={{ transform: `translateX(${x}px)` }}>
              {unlocked ? (
                <Link to={`/learn/course/${c.id}/${l.id}`} onClick={() => play('tap')} className={cx(current && 'animate-[pop_.4s_ease-out]')} aria-label={l.title}>{node}</Link>
              ) : (
                <button onClick={() => { play('wrong'); toast('Finish the previous lesson to unlock this one', 'info') }} aria-label={`${l.title} (locked)`}>{node}</button>
              )}
              <div className="mt-2 max-w-[11rem] text-center">
                <div className={cx('text-sm font-bold leading-tight', !unlocked && 'text-muted')}>{l.title}</div>
                <div className="text-[11px] text-muted">{l.minutes} min · {l.xp} XP</div>
                {done && (
                  <div className="mt-0.5 flex justify-center gap-0.5">
                    {[0.34, 0.67, 1].map((t) => <Star key={t} size={12} className={score >= t - 0.01 ? 'fill-gold text-gold' : 'text-line'} />)}
                  </div>
                )}
              </div>
            </div>
          )
        })}
        <div className="mt-2 text-center">
          <div className="text-5xl">{p.pct === 1 ? '🏆' : '🏁'}</div>
          <div className="text-sm font-semibold text-muted">{p.pct === 1 ? 'Course complete, māshāʾ Allāh!' : 'Finish line'}</div>
        </div>
      </div>
    </div>
  )
}
