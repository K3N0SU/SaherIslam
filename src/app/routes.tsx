import { lazy } from 'react'
import type { RouteObject } from 'react-router'

const L = (f: () => Promise<{ default: React.ComponentType }>) => {
  const C = lazy(f)
  return <C />
}

export const routes: RouteObject[] = [
  { index: true, element: L(() => import('../features/home/Home')) },

  { path: 'auth', element: L(() => import('../features/auth/SignIn')) },
  { path: 'auth/signup', element: L(() => import('../features/auth/SignUp')) },
  { path: 'auth/forgot', element: L(() => import('../features/auth/Forgot')) },
  { path: 'auth/phone', element: L(() => import('../features/auth/PhoneSignIn')) },
  { path: 'settings', element: L(() => import('../features/settings/Settings')) },
  { path: 'profiles', element: L(() => import('../features/profiles/Profiles')) },

  { path: 'quran', element: L(() => import('../features/quran/SurahList')) },
  { path: 'quran/search', element: L(() => import('../features/quran/Search')) },
  { path: 'quran/bookmarks', element: L(() => import('../features/quran/Bookmarks')) },
  { path: 'quran/page/:page', element: L(() => import('../features/quran/PageReader')) },
  { path: 'quran/:chapter', element: L(() => import('../features/quran/Reader')) },

  { path: 'hifz', element: L(() => import('../features/hifz/HifzHome')) },
  { path: 'hifz/practice/:chapter', element: L(() => import('../features/hifz/Practice')) },
  { path: 'hifz/review', element: L(() => import('../features/hifz/Review')) },
  { path: 'recite', element: L(() => import('../features/recite/ReciteHome')) },
  { path: 'recite/:chapter', element: L(() => import('../features/recite/Tutor')) },

  { path: 'learn', element: L(() => import('../features/learn/LearnHome')) },
  { path: 'learn/letters', element: L(() => import('../features/learn/Letters')) },
  { path: 'learn/letters/:id', element: L(() => import('../features/learn/LetterDetail')) },
  { path: 'learn/makharij', element: L(() => import('../features/learn/Makharij')) },
  { path: 'learn/tajweed', element: L(() => import('../features/learn/TajweedRules')) },
  { path: 'learn/course/:courseId', element: L(() => import('../features/learn/Course')) },
  { path: 'learn/course/:courseId/:lessonId', element: L(() => import('../features/learn/Lesson')) },
  { path: 'learn/vocab', element: L(() => import('../features/learn/Vocab')) },
  { path: 'learn/quiz', element: L(() => import('../features/learn/QuizArena')) },

  { path: 'pray', element: L(() => import('../features/pray/LearnToPray')) },
  { path: 'pray/:guide', element: L(() => import('../features/pray/Guide')) },
  { path: 'prayer-times', element: L(() => import('../features/prayer/PrayerTimes')) },
  { path: 'qibla', element: L(() => import('../features/prayer/Qibla')) },
  { path: 'calendar', element: L(() => import('../features/prayer/HijriCalendar')) },
  { path: 'duas', element: L(() => import('../features/duas/DuaHome')) },
  { path: 'duas/:id', element: L(() => import('../features/duas/DuaChapter')) },
  { path: 'adhkar/:kind', element: L(() => import('../features/duas/Adhkar')) },
  { path: 'tasbih', element: L(() => import('../features/duas/Tasbih')) },
  { path: 'hadith', element: L(() => import('../features/hadith/HadithHome')) },
  { path: 'hadith/:book', element: L(() => import('../features/hadith/HadithBook')) },
  { path: 'hadith/:book/:section', element: L(() => import('../features/hadith/HadithSection')) },
  { path: 'sunnah', element: L(() => import('../features/hadith/Sunnah')) },
  { path: 'names', element: L(() => import('../features/extras/Names')) },

  { path: 'more', element: L(() => import('../features/extras/More')) },
  { path: 'zakat', element: L(() => import('../features/extras/Zakat')) },
  { path: 'ramadan', element: L(() => import('../features/extras/Ramadan')) },
  { path: 'khatm', element: L(() => import('../features/extras/Khatm')) },
  { path: 'prophets', element: L(() => import('../features/extras/Prophets')) },
  { path: 'kids', element: L(() => import('../features/extras/KidsZone')) },
  { path: 'deeds', element: L(() => import('../features/extras/DeedTracker')) },

  { path: 'progress', element: L(() => import('../features/progress/Progress')) },
  { path: 'family', element: L(() => import('../features/progress/Family')) },
  { path: 'family/:pid', element: L(() => import('../features/progress/ChildReport')) },
  { path: 'achievements', element: L(() => import('../features/progress/Achievements')) },
]
