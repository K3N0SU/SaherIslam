import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { BookOpen, ChevronRight, GraduationCap, HandHeart, Medal, Sparkles, Trophy } from 'lucide-react'
import { useAuth, useActiveProfile } from '../../stores/auth'
import { today } from '../../lib/firebase/data'
import { levelFromXp, titleFor } from '../../lib/xp'
import { useProfileState } from '../../lib/useProfileState'
import { Card, PageHeader, Progress as Bar, Ring, Section, Segmented, Spinner, cx } from '../../components/ui'
import { play } from '../../lib/sound'
import {
  ActivityFeed, Avatar, Flame, addDays, JUZ_AMMA_AYAHS, ProgressStyles, SignInCTA, Stat, accuracyOf, fillDays, hifzSummary, lessonsDoneIn, n, pct,
  rankRules, sumDays, useActivity, useDaily, type HifzMap,
} from './shared'
import { AccuracyChart, AyahsChart, Heatmap, MinutesChart, PrayerGrid, RulesChart, XpChart } from './Charts'
import { useBadges } from './useBadges'
import { BadgeArt } from './BadgeArt'
import { nextBadges } from './badges'

type Range = '7' | '30' | '90'

export default function ProgressPage() {
  const { user, loading } = useAuth()
  const profile = useActiveProfile()
  if (loading) return <Spinner label="Loading your progress…" />
  if (!user)
    return (
      <>
        <PageHeader title="Progress" />
        <SignInCTA title="Track your journey" desc="Sign in to see your streaks, XP, memorization, recitation accuracy and a full history of your learning, synced across devices." />
      </>
    )
  if (!profile) return <Spinner />
  return <ProgressBody uid={user.uid} />
}

function ProgressBody({ uid }: { uid: string }) {
  const profile = useActiveProfile()!
  const [range, setRange] = useState<Range>('7')
  const todayStr = today()
  const daily = useDaily(uid, profile.id)
  const activity = useActivity(uid, profile.id, 25)
  const [hifz] = useProfileState<HifzMap>('hifzCards', {})
  const [lessonProgress] = useProfileState<unknown>('lessonProgress', {})
  const { results } = useBadges()

  const all = useMemo(() => daily.data ?? [], [daily.data])
  const days = useMemo(() => fillDays(all, todayStr, Number(range)), [all, todayStr, range])
  const totals = useMemo(() => sumDays(days), [days])
  const allTotals = useMemo(() => sumDays(all), [all])
  const todayStats = all.find((d) => d.date === todayStr)
  const hz = useMemo(() => hifzSummary(hifz), [hifz])
  const lessonsDone = Math.max(lessonsDoneIn(lessonProgress), allTotals.lessons)

  const lvl = levelFromXp(profile.xp ?? 0)
  const goal = profile.dailyGoalMinutes || 15
  const todayMin = Math.round(n(todayStats?.minutes))
  const goalPct = Math.min(1, todayMin / goal)
  const streakAlive = profile.lastActiveDate === todayStr || profile.lastActiveDate === addDays(todayStr, -1)
  const streak = streakAlive ? profile.streak ?? 0 : 0
  const unlocked = results.filter((r) => r.unlocked).length
  const upNext = nextBadges(results, 3)
  const weakest = rankRules(totals.ruleErrors)

  return (
    <div className="pb-6">
      <ProgressStyles />
      <PageHeader
        title="Your progress"
        subtitle={
          <span className="inline-flex items-center gap-1.5">
            <Avatar emoji={profile.avatar} size={20} className="ring-0" /> {profile.name}
          </span>
        }
        right={
          <Link to="/achievements" onClick={() => play('tap')} className="inline-flex items-center gap-1.5 rounded-xl bg-gold-soft px-3 py-2 text-sm font-semibold text-gold">
            <Trophy size={16} /> {unlocked}
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="sp-rise geo relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand to-emerald-800 p-5 text-white shadow-lg sm:col-span-1">
          <div className="text-xs font-semibold uppercase tracking-wider text-white/70">Level</div>
          <div className="flex items-end gap-2">
            <span className="text-5xl font-black leading-none">{lvl.level}</span>
            <span className="mb-1 text-sm font-semibold text-white/85">{titleFor(lvl.level)}</span>
          </div>
          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/20">
            <div className="sp-shine h-full rounded-full bg-gradient-to-r from-amber-200 to-amber-400 transition-all duration-700" style={{ width: `${Math.max(3, lvl.progress * 100)}%` }} />
          </div>
          <div className="mt-1.5 flex justify-between text-xs text-white/80">
            <span>{(profile.xp ?? 0).toLocaleString()} XP</span>
            <span>{lvl.toNext.toLocaleString()} to level {lvl.level + 1}</span>
          </div>
          <Sparkles className="absolute right-4 top-4 text-amber-200/70" size={22} />
        </div>

        <Card className="sp-rise flex items-center gap-4" >
          <Flame size={64} lit={streak > 0} />
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">Streak</div>
            <div className="text-4xl font-black leading-none tabular-nums">{streak}<span className="ml-1 text-base font-bold text-muted">day{streak === 1 ? '' : 's'}</span></div>
            <div className="mt-1 text-xs text-muted">Best: {Math.max(profile.bestStreak ?? 0, streak)} days</div>
            {streak > 0 && profile.lastActiveDate !== todayStr && <div className="mt-1 text-xs font-semibold text-gold">Practise today to keep it going!</div>}
          </div>
        </Card>

        <Card className="sp-rise flex items-center gap-4">
          <Ring value={goalPct} size={84} stroke={9} tone={goalPct >= 1 ? 'gold' : 'brand'}>
            <span className="text-center leading-tight">
              <span className="block text-lg font-black">{todayMin}</span>
              <span className="block text-[10px] font-medium text-muted">/ {goal} min</span>
            </span>
          </Ring>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">Today's goal</div>
            <div className="text-lg font-bold">{goalPct >= 1 ? 'Goal reached! 🎉' : `${goal - todayMin} min to go`}</div>
            <div className="text-xs text-muted">+{n(todayStats?.xp)} XP today</div>
          </div>
        </Card>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat icon={<BookOpen size={18} />} label="Ayahs memorized" value={Math.max(hz.count, allTotals.memorized)} sub={`${hz.mastered} mastered`} />
        <Stat icon={<GraduationCap size={18} />} label="Lessons completed" value={lessonsDone} tone="violet" />
        <Stat icon={<HandHeart size={18} />} label="Prayers logged" value={allTotals.prayers} sub={`${allTotals.fullPrayerDays} full days`} tone="sky" />
        <Stat icon={<Medal size={18} />} label="Avg. accuracy" value={pct(accuracyOf(allTotals))} sub={`${allTotals.accuracyN} recitations`} tone="gold" />
      </div>

      <div className="mb-3 mt-6 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Activity</h2>
        <Segmented<Range> value={range} onChange={setRange} className="w-56" options={[{ value: '7', label: '7 days' }, { value: '30', label: '30 days' }, { value: '90', label: '90 days' }]} />
      </div>
      {daily.isLoading ? (
        <Spinner />
      ) : (
        <>
          <div className="mb-3 grid grid-cols-3 gap-3 text-center">
            <Mini label="Active days" value={`${totals.activeDays}/${range}`} />
            <Mini label="Minutes" value={Math.round(totals.minutes)} />
            <Mini label="Accuracy" value={pct(accuracyOf(totals))} />
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            <MinutesChart days={days} goal={goal} />
            <XpChart days={days} />
            <AyahsChart days={days} />
            <AccuracyChart days={days} />
          </div>
          <div className="mt-3">
            <Heatmap days={all} todayStr={todayStr} goal={goal} />
          </div>
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            <div className="space-y-3">
              <RulesChart errors={totals.ruleErrors} />
              {weakest.length > 0 && (
                <Card>
                  <div className="mb-2 text-sm font-bold">Tips</div>
                  <ul className="space-y-2">
                    {weakest.slice(0, 3).map((r) => (
                      <li key={r.name} className="flex gap-2 text-sm">
                        <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: r.color }} />
                        <span><b>{r.name}:</b> <span className="text-muted">{r.tip}</span></span>
                      </li>
                    ))}
                  </ul>
                  <Link to="/learn/tajweed" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand">Review tajweed rules <ChevronRight size={16} /></Link>
                </Card>
              )}
            </div>
            <PrayerGrid days={days} />
          </div>
        </>
      )}

      <div className="mt-6 grid gap-3 lg:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-bold">Memorization</h3>
            <Link to="/hifz" className="text-sm font-semibold text-brand">Open hifz</Link>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <Mini label="Memorized" value={hz.count} />
            <Mini label="Mastered" value={hz.mastered} />
            <Mini label="Due now" value={hz.due} accent={hz.due > 0} />
          </div>
          <div className="mt-4">
            <div className="mb-1 flex justify-between text-xs"><span className="font-semibold">Juz ʿAmma</span><span className="text-muted">{hz.juzAmma} / {JUZ_AMMA_AYAHS} ayahs</span></div>
            <Bar value={hz.juzAmma / JUZ_AMMA_AYAHS} tone="gold" />
          </div>
          {hz.due > 0 && (
            <Link to="/hifz/review" className="mt-4 flex items-center justify-between rounded-xl bg-brand-soft px-3 py-2.5 text-sm font-semibold text-brand">
              {hz.due} ayah{hz.due === 1 ? '' : 's'} ready for review <ChevronRight size={16} />
            </Link>
          )}
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-bold">Next badges</h3>
            <Link to="/achievements" className="text-sm font-semibold text-brand">All {results.length}</Link>
          </div>
          <div className="space-y-3">
            {upNext.map((r) => (
              <Link key={r.badge.id} to="/achievements" className="flex items-center gap-3">
                <BadgeArt badge={r.badge} unlocked={false} size={46} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">{r.badge.title}</div>
                  <div className="truncate text-xs text-muted">{r.badge.desc}</div>
                  <Bar value={r.progress} className="mt-1 h-1.5" />
                </div>
              </Link>
            ))}
            {!upNext.length && <p className="text-sm text-muted">You've unlocked every badge. MashaAllah!</p>}
          </div>
        </Card>
      </div>

      <Section title="Recent activity" className="mt-6">
        <Card className="py-1">
          {activity.isLoading ? <Spinner /> : <ActivityFeed items={activity.data ?? []} todayStr={todayStr} empty="Nothing yet. Read, recite or take a lesson and it will show up here." />}
        </Card>
      </Section>
    </div>
  )
}

function Mini({ label, value, accent }: { label: string; value: React.ReactNode; accent?: boolean }) {
  return (
    <div className={cx('rounded-xl bg-surface-2 px-2 py-2.5', accent && 'bg-gold-soft')}>
      <div className={cx('text-lg font-extrabold tabular-nums', accent && 'text-gold')}>{value}</div>
      <div className="text-[11px] text-muted">{label}</div>
    </div>
  )
}
