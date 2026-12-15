import { useMemo } from 'react'
import { useAuth, useActiveProfile } from '../../stores/auth'
import { useProfileState } from '../../lib/useProfileState'
import { evaluateBadges, type BadgeInput, type BadgeResult } from './badges'
import { countOf, hifzKeys, isMastered, lessonsDoneIn, useActivity, useDaily, type ActivityItem, type Day, type HifzMap } from './shared'

export function badgeInputFrom(args: {
  xp: number; streak: number; bestStreak: number; dailyGoalMinutes: number
  days: Day[]; hifz: HifzMap | null | undefined; lessonProgress: unknown; namesLearned: unknown; lettersLearned: unknown
  activity?: ActivityItem[]
}): BadgeInput {
  const keys = hifzKeys(args.hifz)
  const m = args.hifz ?? {}
  const fatihaMastered = [1, 2, 3, 4, 5, 6, 7].every((v) => isMastered(m[`1:${v}`]))
  return {
    xp: args.xp, streak: args.streak, bestStreak: args.bestStreak, dailyGoalMinutes: args.dailyGoalMinutes,
    days: args.days,
    hifzKeys: keys,
    hifzMastered: keys.filter((k) => isMastered(m[k])).length,
    fatihaMastered,
    lessonsDone: lessonsDoneIn(args.lessonProgress),
    namesLearned: countOf(args.namesLearned),
    lettersLearned: countOf(args.lettersLearned),
    perfectRecitation: (args.activity ?? []).some((a) => a.type === 'recite' && (a.accuracy ?? 0) >= 0.999),
  }
}

export function useBadges(): { results: BadgeResult[]; loading: boolean; signedIn: boolean } {
  const uid = useAuth((s) => s.user?.uid ?? null)
  const profile = useActiveProfile()
  const daily = useDaily(uid, profile?.id)
  const activity = useActivity(uid, profile?.id, 100)
  const [hifz, , r1] = useProfileState<HifzMap>('hifzCards', {})
  const [lessonProgress, , r2] = useProfileState<unknown>('lessonProgress', {})
  const [namesLearned, , r3] = useProfileState<unknown>('namesLearned', [])
  const [lettersLearned, , r4] = useProfileState<unknown>('lettersLearned', [])

  const results = useMemo(
    () =>
      evaluateBadges(
        badgeInputFrom({
          xp: profile?.xp ?? 0, streak: profile?.streak ?? 0, bestStreak: profile?.bestStreak ?? 0,
          dailyGoalMinutes: profile?.dailyGoalMinutes ?? 15,
          days: daily.data ?? [], hifz, lessonProgress, namesLearned, lettersLearned, activity: activity.data,
        }),
      ),
    [profile?.xp, profile?.streak, profile?.bestStreak, profile?.dailyGoalMinutes, daily.data, hifz, lessonProgress, namesLearned, lettersLearned, activity.data],
  )
  const loading = !!uid && (!profile || daily.isLoading || !(r1 && r2 && r3 && r4))
  return { results, loading, signedIn: !!uid }
}
