import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { BookOpen, CheckCircle2, Clock, GraduationCap, HandHeart, Lightbulb, Lock, Mic, Printer, Repeat, Sparkles, Target } from 'lucide-react'
import { useAuth, useActiveProfile } from '../../stores/auth'
import { getState, today, type Profile } from '../../lib/firebase/data'
import { getChapters } from '../../lib/quran/api'
import { levelFromXp, titleFor } from '../../lib/xp'
import { Button, Card, Empty, PageHeader, Pill, Progress as Bar, Segmented, Spinner, cx } from '../../components/ui'
import { play } from '../../lib/sound'
import {
  ActivityFeed, Avatar, Flame, JUZ_AMMA_AYAHS, ProgressStyles, SignInCTA, Stat, accuracyOf, addDays, fillDays, hifzSummary, lessonsDoneIn,
  pct, rankRules, shortDate, sumDays, useActivity, useDaily, type HifzMap, type Totals,
} from './shared'
import { AccuracyChart, AyahsChart, MinutesChart, PrayerGrid, RulesChart } from './Charts'
import { badgeInputFrom } from './useBadges'
import { evaluateBadges } from './badges'
import { BadgeArt } from './BadgeArt'

type Period = 'week' | 'month'

export default function ChildReport() {
  const { pid } = useParams()
  const { user, loading, profiles, unlockedId } = useAuth()
  const active = useActiveProfile()
  if (loading) return <Spinner label="Preparing report…" />
  if (!user)
    return (
      <>
        <PageHeader title="Report" back="/family" />
        <SignInCTA title="Progress reports" desc="Sign in to see weekly and monthly reports for each member of your family." />
      </>
    )
  const self = profiles.find((p) => p.kind === 'self') ?? profiles[0]
  const locked = active?.kind === 'child' && !!self?.pinHash && unlockedId !== self.id && active.id !== pid
  if (locked)
    return (
      <>
        <PageHeader title="Report" back="/family" />
        <Empty icon={<Lock />} title="Parents only" desc="Unlock the family dashboard with the parent PIN to view other reports." action={<Link to="/family"><Button>Go to Family</Button></Link>} />
      </>
    )
  const profile = profiles.find((p) => p.id === pid)
  if (!profile)
    return (
      <>
        <PageHeader title="Report" back="/family" />
        {profiles.length ? <Empty icon="🔍" title="Profile not found" desc="It may have been removed." action={<Link to="/family"><Button>Back to Family</Button></Link>} /> : <Spinner />}
      </>
    )
  return <Report uid={user.uid} p={profile} />
}

function Report({ uid, p }: { uid: string; p: Profile }) {
  const [period, setPeriod] = useState<Period>('week')
  const len = period === 'week' ? 7 : 30
  const todayStr = today()
  const daily = useDaily(uid, p.id)
  const activity = useActivity(uid, p.id, 100)
  const hifzQ = useQuery({ queryKey: ['state', uid, p.id, 'hifzCards'], queryFn: () => getState<HifzMap>(uid, p.id, 'hifzCards') })
  const lessonQ = useQuery({ queryKey: ['state', uid, p.id, 'lessonProgress'], queryFn: () => getState<unknown>(uid, p.id, 'lessonProgress') })
  const namesQ = useQuery({ queryKey: ['state', uid, p.id, 'namesLearned'], queryFn: () => getState<unknown>(uid, p.id, 'namesLearned') })
  const lettersQ = useQuery({ queryKey: ['state', uid, p.id, 'lettersLearned'], queryFn: () => getState<unknown>(uid, p.id, 'lettersLearned') })
  const chapters = useQuery({ queryKey: ['chapters'], queryFn: getChapters, staleTime: Infinity })

  const all = useMemo(() => daily.data ?? [], [daily.data])
  const days = useMemo(() => fillDays(all, todayStr, len), [all, todayStr, len])
  const prevDays = useMemo(() => fillDays(all, addDays(todayStr, -len), len), [all, todayStr, len])
  const cur = useMemo(() => sumDays(days), [days])
  const prev = useMemo(() => sumDays(prevDays), [prevDays])
  const hz = useMemo(() => hifzSummary(hifzQ.data), [hifzQ.data])
  const lessonsTotal = Math.max(lessonsDoneIn(lessonQ.data), sumDays(all).lessons)
  const goal = p.dailyGoalMinutes || 15
  const goalDays = days.filter((d) => (d.minutes ?? 0) >= goal).length
  const alive = p.lastActiveDate === todayStr || p.lastActiveDate === addDays(todayStr, -1)
  const streak = alive ? p.streak ?? 0 : 0

  const acc = accuracyOf(cur)
  const accPrev = accuracyOf(prev)
  const accDelta = acc != null && accPrev != null ? acc - accPrev : null
  const rules = rankRules(cur.ruleErrors)
  const lvl = levelFromXp(p.xp ?? 0)

  const badges = useMemo(
    () =>
      evaluateBadges(
        badgeInputFrom({
          xp: p.xp ?? 0, streak: p.streak ?? 0, bestStreak: p.bestStreak ?? 0, dailyGoalMinutes: goal, days: all,
          hifz: hifzQ.data, lessonProgress: lessonQ.data, namesLearned: namesQ.data, lettersLearned: lettersQ.data, activity: activity.data,
        }),
      ).filter((r) => r.unlocked),
    [p.xp, p.streak, p.bestStreak, goal, all, hifzQ.data, lessonQ.data, namesQ.data, lettersQ.data, activity.data],
  )

  const fromStr = days[0]?.date ?? todayStr
  const periodActivity = (activity.data ?? []).filter((a) => a.date >= fromStr).slice(0, 12)
  const summary = buildSummary(p.name, cur, len, acc, accDelta)
  const { strengths, suggestions } = buildAdvice({ cur, prev, len, goal, goalDays, acc, accDelta, streak, rules, hzDue: hz.due, hzCount: hz.count })

  const topSurahs = Object.entries(hz.bySurah).sort((a, b) => b[1] - a[1]).slice(0, 6)
  const chName = (id: number) => chapters.data?.find((c) => c.id === id)?.name_simple ?? `Surah ${id}`
  const chTotal = (id: number) => chapters.data?.find((c) => c.id === id)?.verses_count

  if (daily.isLoading) return <Spinner label="Preparing report…" />

  return (
    <div className="pb-8 print:pb-0 print:text-black">
      <ProgressStyles />
      <div className="print:hidden">
        <PageHeader
          title={`${p.name}'s report`}
          back="/family"
          right={<Button size="sm" variant="outline" onClick={() => { play('tap'); window.print() }}><Printer size={16} /> <span className="hidden sm:inline">Print / Save PDF</span></Button>}
        />
        <Segmented<Period> value={period} onChange={setPeriod} className="mb-4 max-w-xs" options={[{ value: 'week', label: 'This week' }, { value: 'month', label: 'Last 30 days' }]} />
      </div>

      <div className="mb-4 hidden items-center justify-between border-b border-line pb-3 print:flex">
        <div>
          <div className="text-xs uppercase tracking-widest text-muted">SaherIslam · Progress report</div>
          <div className="text-2xl font-extrabold">{p.name}</div>
        </div>
        <div className="text-right text-sm text-muted">{shortDate(fromStr)} – {shortDate(todayStr)} {new Date().getFullYear()}</div>
      </div>

      <div className="pattern-bg sp-rise mb-4 rounded-3xl border border-line bg-surface p-5 break-inside-avoid">
        <div className="flex items-center gap-4">
          <Avatar emoji={p.avatar} size={60} />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">{period === 'week' ? 'Past 7 days' : 'Past 30 days'} · {shortDate(fromStr)} – {shortDate(todayStr)}</div>
            <div className="text-sm text-muted">Level {lvl.level} · {titleFor(lvl.level)} · {(p.xp ?? 0).toLocaleString()} XP</div>
          </div>
          <div className="flex items-center gap-1">
            <Flame size={40} lit={streak > 0} />
            <div className="text-center"><div className="text-2xl font-black leading-none">{streak}</div><div className="text-[10px] text-muted">day streak</div></div>
          </div>
        </div>
        <p className="mt-4 text-lg font-semibold leading-relaxed">{summary}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 print:grid-cols-4">
        <Stat icon={<CheckCircle2 size={18} />} label="Days practised" value={`${cur.activeDays}/${len}`} sub={`goal met on ${goalDays} day${goalDays === 1 ? '' : 's'}`} />
        <Stat icon={<Clock size={18} />} label="Minutes" value={Math.round(cur.minutes)} sub={delta(cur.minutes, prev.minutes, ' min')} tone="sky" />
        <Stat icon={<BookOpen size={18} />} label="New ayahs memorized" value={cur.memorized} sub={`${cur.reviewed} reviewed`} tone="gold" />
        <Stat icon={<Mic size={18} />} label="Recitation accuracy" value={pct(acc)} sub={accDelta != null ? `${accDelta >= 0 ? '+' : ''}${Math.round(accDelta * 100)} pts vs before` : `${cur.recited} ayahs recited`} tone="violet" />
        <Stat icon={<GraduationCap size={18} />} label="Lessons done" value={cur.lessons} sub={`${lessonsTotal} in total`} tone="violet" />
        <Stat icon={<HandHeart size={18} />} label="Prayers logged" value={cur.prayers} sub={`all five on ${cur.fullPrayerDays} day${cur.fullPrayerDays === 1 ? '' : 's'}`} tone="sky" />
        <Stat icon={<Repeat size={18} />} label="Dhikr" value={cur.dhikr.toLocaleString()} sub={`${cur.duas} duas · ${cur.hadiths} hadith`} tone="rose" />
        <Stat icon={<Sparkles size={18} />} label="XP earned" value={cur.xp.toLocaleString()} sub={delta(cur.xp, prev.xp, ' XP')} tone="gold" />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 print:grid-cols-2">
        <Card className="break-inside-avoid border-brand/30 bg-brand-soft/40">
          <h3 className="mb-2 flex items-center gap-2 font-bold text-brand"><Target size={18} /> Going well</h3>
          <ul className="space-y-2 text-sm">
            {strengths.map((s, i) => <li key={i} className="flex gap-2"><span>✅</span><span>{s}</span></li>)}
          </ul>
        </Card>
        <Card className="break-inside-avoid border-gold/30 bg-gold-soft/40">
          <h3 className="mb-2 flex items-center gap-2 font-bold text-gold"><Lightbulb size={18} /> Ideas for next {period === 'week' ? 'week' : 'month'}</h3>
          <ul className="space-y-2 text-sm">
            {suggestions.map((s, i) => <li key={i} className="flex gap-2"><span>💡</span><span>{s}</span></li>)}
          </ul>
        </Card>
      </div>

      <h2 className="mb-3 mt-6 text-lg font-bold">Day by day</h2>
      <div className="grid gap-3 lg:grid-cols-2 print:grid-cols-2">
        <MinutesChart days={days} goal={goal} />
        <AccuracyChart days={days} />
        <AyahsChart days={days} />
        <PrayerGrid days={days} />
      </div>

      <h2 className="mb-3 mt-6 text-lg font-bold">Tajweed to work on</h2>
      <div className="grid gap-3 lg:grid-cols-2 print:grid-cols-2">
        <RulesChart errors={cur.ruleErrors} />
        <Card className="break-inside-avoid">
          {rules.length ? (
            <ul className="space-y-3">
              {rules.slice(0, 4).map((r, i) => (
                <li key={r.name} className="flex gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-black text-white" style={{ background: r.color }}>{i + 1}</span>
                  <div>
                    <div className="text-sm font-bold">{r.name} <span className="font-normal text-muted">· {r.count} time{r.count === 1 ? '' : 's'}</span></div>
                    <div className="text-sm text-muted">{r.tip}</div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-4 text-sm text-muted">
              {cur.accuracyN ? 'No tajweed mistakes were flagged. Excellent!' : `${p.name} did not use the recitation tutor in this period, so there is nothing to show yet.`}
            </p>
          )}
          <p className="mt-3 border-t border-line pt-3 text-xs text-muted">
            Tutor strictness: <b className="capitalize text-ink">{p.strictness}</b>. You can change it in the Family page.
          </p>
        </Card>
      </div>

      <h2 className="mb-3 mt-6 text-lg font-bold">Memorization</h2>
      <Card className="break-inside-avoid">
        {hifzQ.isLoading ? <Spinner /> : hz.count === 0 ? (
          <p className="text-sm text-muted">No ayahs in the memorization plan yet. Short surahs from Juz ʿAmma, starting with al-Fatiha, are a lovely place to begin.</p>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2 text-center">
              <Box label="Memorized" value={hz.count} />
              <Box label="Strong in memory" value={hz.mastered} />
              <Box label="Due for review" value={hz.due} warn={hz.due > 0} />
            </div>
            <div className="mt-4">
              <div className="mb-1 flex justify-between text-xs"><span className="font-semibold">Juz ʿAmma</span><span className="text-muted">{hz.juzAmma} / {JUZ_AMMA_AYAHS} ayahs ({Math.round((hz.juzAmma / JUZ_AMMA_AYAHS) * 100)}%)</span></div>
              <Bar value={hz.juzAmma / JUZ_AMMA_AYAHS} tone="gold" />
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {topSurahs.map(([id, c]) => {
                const total = chTotal(+id)
                return (
                  <div key={id} className="rounded-xl bg-surface-2 px-3 py-2">
                    <div className="flex justify-between text-sm"><span className="font-semibold">{id}. {chName(+id)}</span><span className="text-muted">{c}{total ? ` / ${total}` : ''}</span></div>
                    {total && <Bar value={c / total} className="mt-1 h-1.5" />}
                  </div>
                )
              })}
            </div>
          </>
        )}
      </Card>

      {badges.length > 0 && (
        <>
          <h2 className="mb-3 mt-6 text-lg font-bold">Badges earned <Pill tone="gold" className="ml-1 align-middle">{badges.length}</Pill></h2>
          <Card className="break-inside-avoid">
            <div className="flex flex-wrap gap-3">
              {badges.slice(-12).reverse().map((r) => (
                <div key={r.badge.id} className="flex w-20 flex-col items-center text-center">
                  <BadgeArt badge={r.badge} unlocked size={52} />
                  <span className="mt-1 text-[11px] font-semibold leading-tight">{r.badge.title}</span>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}

      <h2 className="mb-3 mt-6 text-lg font-bold">What {p.name} did</h2>
      <Card className="py-1 break-inside-avoid">
        {activity.isLoading ? <Spinner /> : <ActivityFeed items={periodActivity} todayStr={todayStr} empty="No activity in this period." />}
      </Card>

      <p className="mt-6 hidden text-center text-xs text-muted print:block">Generated {new Date().toLocaleString()} · SaherIslam</p>
    </div>
  )
}

function Box({ label, value, warn }: { label: string; value: number; warn?: boolean }) {
  return (
    <div className={cx('rounded-xl px-2 py-3', warn ? 'bg-gold-soft' : 'bg-surface-2')}>
      <div className={cx('text-2xl font-extrabold tabular-nums', warn && 'text-gold')}>{value}</div>
      <div className="text-[11px] text-muted">{label}</div>
    </div>
  )
}

function delta(a: number, b: number, unit: string) {
  const d = Math.round(a - b)
  if (!b && !a) return 'nothing before either'
  if (d === 0) return 'same as before'
  return `${d > 0 ? '+' : ''}${d.toLocaleString()}${unit} vs before`
}

const plural = (v: number, w: string) => `${v.toLocaleString()} ${w}${v === 1 ? '' : 's'}`

function buildSummary(name: string, t: Totals, len: number, acc: number | null, accDelta: number | null) {
  if (t.activeDays === 0) return `${name} has not practised in the past ${len} days. A short, happy session today is a great way to restart.`
  const parts = [`${name} practised ${t.activeDays} of ${len} days`, plural(Math.round(t.minutes), 'minute')]
  if (t.memorized) parts.push(`memorized ${plural(t.memorized, 'new ayah')}`)
  if (t.reviewed) parts.push(`reviewed ${plural(t.reviewed, 'ayah')}`)
  if (t.lessons) parts.push(`finished ${plural(t.lessons, 'lesson')}`)
  if (acc != null) {
    const d = accDelta != null && Math.round(accDelta * 100) !== 0 ? ` (${accDelta > 0 ? '+' : ''}${Math.round(accDelta * 100)}%)` : ''
    parts.push(`recitation accuracy ${Math.round(acc * 100)}%${d}`)
  }
  const last = parts.pop()!
  return `${parts.join(', ')}${parts.length > 1 ? ',' : ''} and ${last}.`
}

function buildAdvice(a: {
  cur: Totals; prev: Totals; len: number; goal: number; goalDays: number; acc: number | null; accDelta: number | null
  streak: number; rules: ReturnType<typeof rankRules>; hzDue: number; hzCount: number
}) {
  const { cur, len, goal, goalDays, acc, accDelta, streak, rules, hzDue, hzCount } = a
  const strengths: string[] = []
  const suggestions: string[] = []
  const share = cur.activeDays / len

  if (share >= 0.7) strengths.push(`Very consistent: practised on ${cur.activeDays} of ${len} days.`)
  if (streak >= 7) strengths.push(`An amazing ${streak}-day streak. Consistency is one of the most beloved deeds.`)
  if (goalDays >= Math.ceil(len * 0.5)) strengths.push(`Reached the ${goal}-minute daily goal on ${goalDays} days.`)
  if (acc != null && acc >= 0.85) strengths.push(`Clear and accurate recitation (${Math.round(acc * 100)}% on average).`)
  if (accDelta != null && accDelta >= 0.05) strengths.push(`Recitation accuracy improved by ${Math.round(accDelta * 100)} points.`)
  if (cur.memorized >= 3) strengths.push(`Memorized ${plural(cur.memorized, 'new ayah')}.`)
  if (cur.reviewed >= 15) strengths.push(`Keeps memorization fresh with ${plural(cur.reviewed, 'review')}.`)
  if (cur.fullPrayerDays >= Math.ceil(len * 0.5)) strengths.push(`Logged all five prayers on ${plural(cur.fullPrayerDays, 'day')}.`)
  if (cur.lessons >= 2) strengths.push(`Completed ${plural(cur.lessons, 'lesson')}.`)
  if (cur.dhikr >= 100) strengths.push(`Made ${cur.dhikr.toLocaleString()} dhikr.`)
  if (cur.minutes > a.prev.minutes * 1.2 && a.prev.minutes > 0) strengths.push(`Spent more time learning than the period before.`)
  if (!strengths.length) strengths.push(cur.activeDays ? `Showed up on ${plural(cur.activeDays, 'day')}. Every start counts!` : 'Every journey starts with a single step. Today is a great day to begin.')

  if (share < 0.4) suggestions.push(`Build a routine: pick a fixed time each day (for example after Maghrib) for ${goal} minutes.`)
  const activeAvg = cur.activeDays ? cur.minutes / cur.activeDays : 0
  if (cur.activeDays >= 2 && activeAvg < goal * 0.6) suggestions.push(`On active days the average is ${Math.round(activeAvg)} minutes. A smaller goal of ${Math.max(5, Math.round(activeAvg / 5) * 5)} minutes may feel more achievable.`)
  if (hzDue > 0) suggestions.push(`${plural(hzDue, 'memorized ayah')} ${hzDue === 1 ? 'is' : 'are'} due for review. Reviewing before learning new ayahs keeps them strong.`)
  if (acc != null && acc < 0.7) suggestions.push(`Accuracy is ${Math.round(acc * 100)}%. Listening to the reciter first, then reciting slowly ayah by ayah, helps a lot.`)
  if (accDelta != null && accDelta <= -0.05) suggestions.push(`Accuracy dipped by ${Math.round(-accDelta * 100)} points. Perhaps revisit easier ayahs or slow down a little.`)
  if (rules[0]) suggestions.push(`Practise ${rules[0].name}: ${rules[0].tip}`)
  if (cur.accuracyN === 0) suggestions.push('Try the recitation tutor together so you can see which tajweed rules need practice.')
  if (hzCount === 0 && cur.memorized === 0) suggestions.push('Start memorizing with al-Fatiha or the short surahs at the end of the Quran.')
  if (cur.prayers === 0) suggestions.push('Log prayers in the app to build the habit together and celebrate full days.')
  if (!suggestions.length) suggestions.push('Keep going! Consider adding a new surah or raising the daily goal a little.')

  return { strengths: strengths.slice(0, 5), suggestions: suggestions.slice(0, 4) }
}
