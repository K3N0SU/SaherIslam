import { Link } from 'react-router'
import { BookOpen, Brain, Languages, Map, Palette, Play, Trophy } from 'lucide-react'
import { COURSES, TRACKS, courseProgress, isUnlocked, lessonKey, type ProgressMap } from '../../data/courses'
import { LETTERS } from '../../data/letters'
import { Card, PageHeader, Progress, Section, Tile, cx } from '../../components/ui'
import { useProfileState } from '../../lib/useProfileState'
import { useActiveProfile } from '../../stores/auth'
import { play } from '../../lib/sound'

const GRAD: Record<string, string> = {
  brand: 'from-emerald-500/20 to-emerald-500/5',
  teal: 'from-teal-500/20 to-teal-500/5',
  purple: 'from-violet-500/20 to-violet-500/5',
  gold: 'from-amber-500/25 to-amber-500/5',
  blue: 'from-sky-500/20 to-sky-500/5',
  rose: 'from-rose-500/20 to-rose-500/5',
}

export default function LearnHome() {
  const profile = useActiveProfile()
  const kid = profile?.ageBand === 'kid'
  const [progress] = useProfileState<ProgressMap>('lessonProgress', {})
  const [lettersLearned] = useProfileState<string[]>('lettersLearned', [])
  const [high] = useProfileState<number>('quizHigh', 0)

  const started = COURSES.find((c) => c.lessons.some((l) => progress[lessonKey(c.id, l.id)]?.done) && courseProgress(c, progress).pct < 1)
  const cont = started ?? COURSES[0]
  const ci = cont.lessons.findIndex((l, i) => isUnlocked(cont, i, progress) && !progress[lessonKey(cont.id, l.id)]?.done)
  const nextLesson = ci >= 0 ? cont.lessons[ci] : null
  const totalDone = Object.values(progress).filter((p) => p.done).length

  return (
    <div className="pb-6">
      <PageHeader title={kid ? `Let's learn, ${profile?.name ?? 'friend'}! 🌟` : 'Learn'} subtitle={kid ? 'Pick an adventure' : `${totalDone} lessons completed · ${lettersLearned.length}/${LETTERS.length} letters`} />

      {nextLesson && (
        <Link
          to={`/learn/course/${cont.id}/${nextLesson.id}`}
          onClick={() => play('start')}
          className={cx('relative mb-6 flex items-center gap-4 overflow-hidden rounded-3xl bg-gradient-to-br p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md', kid ? 'from-amber-400 to-pink-500 text-white' : 'from-emerald-600 to-teal-700 text-white')}
        >
          <div className="pointer-events-none absolute -right-6 -top-6 text-[120px] opacity-15">{nextLesson.emoji}</div>
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white/20 text-4xl backdrop-blur">{nextLesson.emoji}</div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold uppercase tracking-wider opacity-80">{started ? 'Continue' : 'Start here'} · {cont.title}</div>
            <div className="truncate text-xl font-extrabold">{nextLesson.title}</div>
            <div className="text-sm opacity-90">{nextLesson.minutes} min · +{nextLesson.xp} XP</div>
          </div>
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-emerald-700 shadow"><Play size={22} className="ml-0.5 fill-current" /></div>
        </Link>
      )}

      <Section title={kid ? 'Fun tools 🧰' : 'Study tools'}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Tile to="/learn/letters" icon={<span className="arabic text-2xl leading-none">ب</span>} title="Letters" desc="How to pronounce each" color="brand" />
          <Tile to="/learn/makharij" icon={<Map size={22} />} title="Makharij map" desc="Mouth & throat points" color="rose" />
          <Tile to="/learn/tajweed" icon={<Palette size={22} />} title="Tajweed rules" desc="With live ayahs" color="purple" />
          <Tile to="/learn/vocab" icon={<Languages size={22} />} title="Vocabulary" desc="Quranic flashcards" color="blue" />
          <Tile to="/learn/quiz" icon={<Trophy size={22} />} title="Quiz Arena" desc={high ? `Best: ${high}` : 'Beat the clock'} color="gold" />
          <Tile to="/pray" icon={<span className="text-xl">🤲</span>} title="Learn to pray" desc="Wuḍūʾ & ṣalāh guides" color="teal" />
        </div>
      </Section>

      {TRACKS.map((t) => (
        <Section key={t.id} title={<span>{t.emoji} {t.name}</span>}>
          <p className="-mt-1 mb-2 text-sm text-muted">{t.desc}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {COURSES.filter((c) => c.track === t.id).map((c) => {
              const p = courseProgress(c, progress)
              return (
                <Link key={c.id} to={`/learn/course/${c.id}`} onClick={() => play('tap')} className={cx('group rounded-2xl border border-line bg-gradient-to-br p-4 transition hover:-translate-y-0.5 hover:shadow-md', GRAD[c.color])}>
                  <div className="flex items-start gap-3">
                    <div className={cx('grid shrink-0 place-items-center rounded-2xl bg-surface shadow-sm transition group-hover:scale-105', kid ? 'h-16 w-16 text-4xl' : 'h-12 w-12 text-2xl')}>{c.emoji}</div>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold leading-tight">{c.title}</div>
                      <div className="text-xs text-muted">{c.subtitle}</div>
                      <div className="mt-2 flex items-center gap-2">
                        <Progress value={p.pct} className="flex-1" tone={p.pct === 1 ? 'gold' : 'brand'} />
                        <span className="text-xs font-semibold text-muted">{p.done}/{p.total}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </Section>
      ))}

      <Card className="flex items-center gap-3">
        <BookOpen className="shrink-0 text-brand" />
        <p className="text-sm text-muted">Explanations follow classical references (al-Jazariyyah, Tuḥfat al-Aṭfāl) for Ḥafṣ ʿan ʿĀṣim. Quran text and audio come from Quran.com. Learning with a qualified teacher is always recommended.</p>
        <Brain className="hidden shrink-0 text-gold sm:block" />
      </Card>
    </div>
  )
}
