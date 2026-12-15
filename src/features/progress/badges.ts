import type { DailyStats } from '../../lib/firebase/data'
import { levelFromXp } from '../../lib/xp'

export type BadgeTier = 'bronze' | 'silver' | 'gold' | 'emerald' | 'ruby'
export type BadgeCategory = 'Consistency' | 'Quran' | 'Memorization' | 'Recitation' | 'Learning' | 'Worship' | 'Milestones'

export interface BadgeInput {
  xp: number
  streak: number
  bestStreak: number
  dailyGoalMinutes: number
  days: (Partial<DailyStats> & { date: string })[]
  hifzKeys: string[]
  hifzMastered: number
  fatihaMastered: boolean
  lessonsDone: number
  namesLearned: number
  lettersLearned: number
  perfectRecitation: boolean
}

export interface BadgeStats {
  xp: number; level: number; streak: number; bestStreak: number
  minutes: number; activeDays: number; goalDays: number
  recited: number; reviewed: number; memorizedLogged: number; memorized: number; mastered: number
  recitations: number; avgAccuracy: number; perfect: number
  lessons: number; quizzes: number; duas: number; hadiths: number; dhikr: number
  prayers: number; fullPrayerDays: number; fullPrayerRun: number; fajrDays: number
  names: number; letters: number
  fatiha: number; fatihaMastered: number; quls: number; mulk: number; yasin: number; kahf: number; juzAmma: number
}

export interface Badge {
  id: string
  title: string
  desc: string
  emoji: string
  tier: BadgeTier
  category: BadgeCategory
  target: number
  unit?: string
  metric: (s: BadgeStats) => number
}

export interface BadgeResult {
  badge: Badge
  value: number
  progress: number
  unlocked: boolean
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0)
const FIVE = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']

function dayIndex(s: string) {
  const [y, m, d] = s.split('-').map(Number)
  return Math.round(Date.UTC(y, (m || 1) - 1, d || 1) / 864e5)
}

export function computeBadgeStats(i: BadgeInput): BadgeStats {
  const s: BadgeStats = {
    xp: i.xp, level: levelFromXp(i.xp).level, streak: i.streak, bestStreak: Math.max(i.bestStreak, i.streak),
    minutes: 0, activeDays: 0, goalDays: 0, recited: 0, reviewed: 0, memorizedLogged: 0, memorized: 0, mastered: i.hifzMastered,
    recitations: 0, avgAccuracy: 0, perfect: i.perfectRecitation ? 1 : 0, lessons: 0, quizzes: 0, duas: 0, hadiths: 0, dhikr: 0,
    prayers: 0, fullPrayerDays: 0, fullPrayerRun: 0, fajrDays: 0, names: i.namesLearned, letters: i.lettersLearned,
    fatiha: 0, fatihaMastered: i.fatihaMastered ? 1 : 0, quls: 0, mulk: 0, yasin: 0, kahf: 0, juzAmma: 0,
  }
  let accSum = 0
  const fullDays: number[] = []
  for (const d of i.days) {
    const minutes = num(d.minutes)
    s.minutes += minutes
    s.recited += num(d.ayahsRecited); s.reviewed += num(d.ayahsReviewed); s.memorizedLogged += num(d.ayahsMemorized)
    s.lessons += num(d.lessons); s.quizzes += num(d.quizzes); s.duas += num(d.duas); s.hadiths += num(d.hadiths); s.dhikr += num(d.dhikr)
    accSum += num(d.accuracySum); s.recitations += num(d.accuracyN)
    if (num(d.accuracyN) > 0 && num(d.accuracySum) >= num(d.accuracyN) - 1e-6) s.perfect = 1
    const p = FIVE.filter((k) => d.prayers?.[k]).length
    s.prayers += p
    if (p === 5) { s.fullPrayerDays++; fullDays.push(dayIndex(d.date)) }
    if (d.prayers?.fajr) s.fajrDays++
    if (minutes > 0 || num(d.xp) > 0 || p > 0) s.activeDays++
    if (i.dailyGoalMinutes > 0 && minutes >= i.dailyGoalMinutes) s.goalDays++
  }
  s.avgAccuracy = s.recitations ? accSum / s.recitations : 0
  s.lessons = Math.max(s.lessons, i.lessonsDone)
  fullDays.sort((a, b) => a - b)
  let run = 0
  for (let k = 0; k < fullDays.length; k++) {
    run = k > 0 && fullDays[k] === fullDays[k - 1] + 1 ? run + 1 : 1
    s.fullPrayerRun = Math.max(s.fullPrayerRun, run)
  }
  const bySurah: Record<number, number> = {}
  for (const k of i.hifzKeys) {
    const ch = Number(k.split(':')[0])
    bySurah[ch] = (bySurah[ch] ?? 0) + 1
    if (ch >= 78) s.juzAmma++
  }
  s.memorized = Math.max(i.hifzKeys.length, s.memorizedLogged)
  s.fatiha = bySurah[1] ?? 0
  s.quls = Math.min(4, bySurah[112] ?? 0) + Math.min(5, bySurah[113] ?? 0) + Math.min(6, bySurah[114] ?? 0)
  s.mulk = bySurah[67] ?? 0
  s.yasin = bySurah[36] ?? 0
  s.kahf = bySurah[18] ?? 0
  return s
}

export const TIER_STYLE: Record<BadgeTier, { from: string; to: string; ring: string; label: string }> = {
  bronze: { from: '#f4b07a', to: '#b8682f', ring: '#8a4a1c', label: 'Bronze' },
  silver: { from: '#eef2f7', to: '#9aa7b8', ring: '#6b7789', label: 'Silver' },
  gold: { from: '#ffe28a', to: '#d49b1a', ring: '#9c6e06', label: 'Gold' },
  emerald: { from: '#7ff0c0', to: '#11865a', ring: '#0a5c3d', label: 'Emerald' },
  ruby: { from: '#ff9fb3', to: '#c0234a', ring: '#861634', label: 'Ruby' },
}

export const BADGES: Badge[] = [
  { id: 'streak-3', title: 'Getting Started', desc: 'Practise 3 days in a row.', emoji: '🔥', tier: 'bronze', category: 'Consistency', target: 3, unit: 'days', metric: (s) => s.bestStreak },
  { id: 'streak-7', title: 'One Full Week', desc: 'Keep a 7-day streak.', emoji: '🔥', tier: 'silver', category: 'Consistency', target: 7, unit: 'days', metric: (s) => s.bestStreak },
  { id: 'streak-30', title: 'Month of Light', desc: 'Keep a 30-day streak.', emoji: '🌙', tier: 'gold', category: 'Consistency', target: 30, unit: 'days', metric: (s) => s.bestStreak },
  { id: 'streak-100', title: 'Unshakeable', desc: 'Keep a 100-day streak. "The most beloved deeds are the most consistent, even if small."', emoji: '💎', tier: 'ruby', category: 'Consistency', target: 100, unit: 'days', metric: (s) => s.bestStreak },
  { id: 'active-30', title: 'Regular', desc: 'Be active on 30 different days.', emoji: '📅', tier: 'silver', category: 'Consistency', target: 30, unit: 'days', metric: (s) => s.activeDays },
  { id: 'goal-7', title: 'Goal Getter', desc: 'Reach your daily goal on 7 days.', emoji: '🎯', tier: 'bronze', category: 'Consistency', target: 7, unit: 'days', metric: (s) => s.goalDays },
  { id: 'goal-30', title: 'Goal Master', desc: 'Reach your daily goal on 30 days.', emoji: '🏹', tier: 'gold', category: 'Consistency', target: 30, unit: 'days', metric: (s) => s.goalDays },
  { id: 'minutes-600', title: 'Ten Hours', desc: 'Spend 10 hours learning in total.', emoji: '⏳', tier: 'gold', category: 'Consistency', target: 600, unit: 'min', metric: (s) => s.minutes },

  { id: 'hifz-1', title: 'First Ayah', desc: 'Memorize your first ayah.', emoji: '🌱', tier: 'bronze', category: 'Memorization', target: 1, unit: 'ayahs', metric: (s) => s.memorized },
  { id: 'hifz-50', title: 'Growing Garden', desc: 'Memorize 50 ayahs.', emoji: '🌿', tier: 'silver', category: 'Memorization', target: 50, unit: 'ayahs', metric: (s) => s.memorized },
  { id: 'hifz-200', title: 'Blossoming', desc: 'Memorize 200 ayahs.', emoji: '🌳', tier: 'gold', category: 'Memorization', target: 200, unit: 'ayahs', metric: (s) => s.memorized },
  { id: 'fatiha', title: 'The Opening', desc: 'Memorize all 7 ayahs of al-Fatiha.', emoji: '🕋', tier: 'silver', category: 'Memorization', target: 7, unit: 'ayahs', metric: (s) => s.fatiha },
  { id: 'fatiha-mastered', title: 'Fatiha Mastered', desc: 'Make al-Fatiha strong in memory through spaced review.', emoji: '👑', tier: 'gold', category: 'Memorization', target: 1, metric: (s) => s.fatihaMastered },
  { id: 'quls', title: 'The Three Quls', desc: 'Memorize al-Ikhlas, al-Falaq and an-Nas.', emoji: '🛡️', tier: 'silver', category: 'Memorization', target: 15, unit: 'ayahs', metric: (s) => s.quls },
  { id: 'mulk', title: 'Guardian Surah', desc: 'Memorize Surah al-Mulk (67).', emoji: '🌌', tier: 'gold', category: 'Memorization', target: 30, unit: 'ayahs', metric: (s) => s.mulk },
  { id: 'yasin', title: 'Heart of the Quran', desc: 'Memorize Surah Ya-Sin (36).', emoji: '💚', tier: 'emerald', category: 'Memorization', target: 83, unit: 'ayahs', metric: (s) => s.yasin },
  { id: 'kahf', title: 'Light of Friday', desc: 'Memorize Surah al-Kahf (18).', emoji: '⛰️', tier: 'emerald', category: 'Memorization', target: 110, unit: 'ayahs', metric: (s) => s.kahf },
  { id: 'juz-amma', title: 'Juz Amma Complete', desc: 'Memorize the whole 30th juz (surahs 78–114).', emoji: '🏆', tier: 'ruby', category: 'Memorization', target: 564, unit: 'ayahs', metric: (s) => s.juzAmma },
  { id: 'mastered-50', title: 'Rock Solid', desc: 'Have 50 ayahs mastered through review.', emoji: '🪨', tier: 'gold', category: 'Memorization', target: 50, unit: 'ayahs', metric: (s) => s.mastered },
  { id: 'review-100', title: 'Faithful Reviewer', desc: 'Review 100 memorized ayahs.', emoji: '🔁', tier: 'silver', category: 'Memorization', target: 100, unit: 'ayahs', metric: (s) => s.reviewed },

  { id: 'recite-1', title: 'First Recitation', desc: 'Recite to the AI tutor for the first time.', emoji: '🎙️', tier: 'bronze', category: 'Recitation', target: 1, unit: 'ayahs', metric: (s) => s.recited },
  { id: 'recite-100', title: 'Steady Voice', desc: 'Recite 100 ayahs.', emoji: '🎶', tier: 'silver', category: 'Recitation', target: 100, unit: 'ayahs', metric: (s) => s.recited },
  { id: 'recite-1000', title: 'Murattil', desc: 'Recite 1,000 ayahs.', emoji: '📯', tier: 'gold', category: 'Recitation', target: 1000, unit: 'ayahs', metric: (s) => s.recited },
  { id: 'perfect', title: 'Flawless', desc: 'Get a perfect 100% recitation score.', emoji: '✨', tier: 'gold', category: 'Recitation', target: 1, metric: (s) => s.perfect },
  { id: 'accurate', title: 'Precise Reciter', desc: 'Average 90% accuracy over at least 20 recitations.', emoji: '🎯', tier: 'emerald', category: 'Recitation', target: 20, unit: 'recitations', metric: (s) => (s.avgAccuracy >= 0.9 ? s.recitations : Math.min(s.recitations, 19)) },

  { id: 'lesson-1', title: 'First Lesson', desc: 'Finish your first lesson.', emoji: '🎓', tier: 'bronze', category: 'Learning', target: 1, unit: 'lessons', metric: (s) => s.lessons },
  { id: 'lesson-10', title: 'Eager Student', desc: 'Finish 10 lessons.', emoji: '📚', tier: 'silver', category: 'Learning', target: 10, unit: 'lessons', metric: (s) => s.lessons },
  { id: 'lesson-50', title: 'Seeker of Knowledge', desc: 'Finish 50 lessons.', emoji: '🧭', tier: 'gold', category: 'Learning', target: 50, unit: 'lessons', metric: (s) => s.lessons },
  { id: 'quiz-10', title: 'Quiz Whiz', desc: 'Complete 10 quizzes.', emoji: '🧩', tier: 'silver', category: 'Learning', target: 10, unit: 'quizzes', metric: (s) => s.quizzes },
  { id: 'letters', title: 'Alif to Ya', desc: 'Learn all 28 Arabic letters.', emoji: '🔤', tier: 'gold', category: 'Learning', target: 28, unit: 'letters', metric: (s) => s.letters },
  { id: 'names-10', title: 'Knowing Allah', desc: 'Learn 10 of the Names of Allah.', emoji: '🌟', tier: 'bronze', category: 'Learning', target: 10, unit: 'names', metric: (s) => s.names },
  { id: 'names-99', title: 'The Beautiful Names', desc: 'Learn all 99 Names of Allah.', emoji: '💫', tier: 'ruby', category: 'Learning', target: 99, unit: 'names', metric: (s) => s.names },
  { id: 'hadith-25', title: 'Hadith Reader', desc: 'Read 25 hadith.', emoji: '📜', tier: 'silver', category: 'Learning', target: 25, unit: 'hadith', metric: (s) => s.hadiths },
  { id: 'dua-20', title: 'Hands Raised', desc: 'Learn or read 20 duas.', emoji: '🤲', tier: 'silver', category: 'Learning', target: 20, unit: 'duas', metric: (s) => s.duas },

  { id: 'prayer-1', title: 'First Prayer Logged', desc: 'Log a prayer for the first time.', emoji: '🕌', tier: 'bronze', category: 'Worship', target: 1, unit: 'prayers', metric: (s) => s.prayers },
  { id: 'prayer-day', title: 'All Five Today', desc: 'Log all five daily prayers in one day.', emoji: '🌅', tier: 'silver', category: 'Worship', target: 1, unit: 'days', metric: (s) => s.fullPrayerDays },
  { id: 'prayer-week', title: 'A Week of Salah', desc: 'Log all five prayers every day for 7 days in a row.', emoji: '🕋', tier: 'gold', category: 'Worship', target: 7, unit: 'days', metric: (s) => s.fullPrayerRun },
  { id: 'prayer-500', title: 'Pillar Keeper', desc: 'Log 500 prayers.', emoji: '🏛️', tier: 'emerald', category: 'Worship', target: 500, unit: 'prayers', metric: (s) => s.prayers },
  { id: 'fajr-7', title: 'Early Riser', desc: 'Log Fajr on 7 days.', emoji: '🌄', tier: 'silver', category: 'Worship', target: 7, unit: 'days', metric: (s) => s.fajrDays },
  { id: 'dhikr-100', title: 'Remembrance', desc: 'Make 100 dhikr.', emoji: '📿', tier: 'bronze', category: 'Worship', target: 100, metric: (s) => s.dhikr },
  { id: 'dhikr-1000', title: 'Tongue Moist with Dhikr', desc: 'Make 1,000 dhikr.', emoji: '📿', tier: 'silver', category: 'Worship', target: 1000, metric: (s) => s.dhikr },
  { id: 'dhikr-10000', title: 'Ever Remembering', desc: 'Make 10,000 dhikr.', emoji: '🌠', tier: 'gold', category: 'Worship', target: 10000, metric: (s) => s.dhikr },

  { id: 'xp-100', title: 'First Steps', desc: 'Earn 100 XP.', emoji: '⭐', tier: 'bronze', category: 'Milestones', target: 100, unit: 'XP', metric: (s) => s.xp },
  { id: 'xp-1000', title: 'Rising Star', desc: 'Earn 1,000 XP.', emoji: '🌟', tier: 'silver', category: 'Milestones', target: 1000, unit: 'XP', metric: (s) => s.xp },
  { id: 'xp-10000', title: 'Shining Light', desc: 'Earn 10,000 XP.', emoji: '☀️', tier: 'gold', category: 'Milestones', target: 10000, unit: 'XP', metric: (s) => s.xp },
  { id: 'level-5', title: 'Level 5', desc: 'Reach level 5.', emoji: '🥉', tier: 'bronze', category: 'Milestones', target: 5, unit: 'level', metric: (s) => s.level },
  { id: 'level-10', title: 'Level 10', desc: 'Reach level 10.', emoji: '🥈', tier: 'silver', category: 'Milestones', target: 10, unit: 'level', metric: (s) => s.level },
  { id: 'level-20', title: 'Level 20', desc: 'Reach level 20.', emoji: '🥇', tier: 'gold', category: 'Milestones', target: 20, unit: 'level', metric: (s) => s.level },
]

export const BADGE_CATEGORIES: BadgeCategory[] = ['Consistency', 'Memorization', 'Recitation', 'Learning', 'Worship', 'Milestones']

export function evaluateBadges(input: BadgeInput): BadgeResult[] {
  const stats = computeBadgeStats(input)
  return BADGES.map((badge) => {
    const value = Math.max(0, badge.metric(stats))
    return { badge, value, progress: Math.min(1, value / badge.target), unlocked: value >= badge.target }
  })
}

export const nextBadges = (results: BadgeResult[], count = 3) =>
  results.filter((r) => !r.unlocked).sort((a, b) => b.progress - a.progress).slice(0, count)

export const fmtNum = (v: number) => (v >= 10000 ? `${Math.round(v / 1000)}k` : Math.floor(v).toLocaleString())
