import type { ReactNode } from 'react'
import { Link } from 'react-router'
import {
  Award, BarChart3, BookOpen, BookOpenText, Brain, CalendarDays, Clock, Compass, Gem, Hand, HandCoins, HandHeart, Heart, Languages,
  ListChecks, Mic, Moon, ScrollText, Settings, Sparkles, Star, Target, Trophy, Type, Users, Baby, Landmark,
} from 'lucide-react'
import { PageHeader, Tile } from '../../components/ui'
import { InstallButton } from '../../components/InstallApp'
import { useActiveProfile } from '../../stores/auth'
import { levelFromXp, titleFor } from '../../lib/xp'
import { play } from '../../lib/sound'

type Color = 'brand' | 'gold' | 'blue' | 'purple' | 'rose' | 'teal'
interface T { to: string; icon: ReactNode; title: string; desc: string; color: Color }
const S = 22

const GROUPS: { title: string; tiles: T[] }[] = [
  {
    title: 'Quran',
    tiles: [
      { to: '/quran', icon: <BookOpen size={S} />, title: 'Read Quran', desc: 'Mushaf, tajweed, tafsir', color: 'brand' },
      { to: '/hifz', icon: <Brain size={S} />, title: 'Memorize', desc: 'Hifz with review', color: 'purple' },
      { to: '/recite', icon: <Mic size={S} />, title: 'Recite', desc: 'AI recitation tutor', color: 'rose' },
      { to: '/khatm', icon: <Target size={S} />, title: 'Khatm planner', desc: 'Finish the Quran', color: 'teal' },
    ],
  },
  {
    title: 'Learn',
    tiles: [
      { to: '/learn', icon: <BookOpenText size={S} />, title: 'Courses', desc: 'Step-by-step lessons', color: 'brand' },
      { to: '/learn/letters', icon: <Type size={S} />, title: 'Arabic letters', desc: 'Sounds and shapes', color: 'gold' },
      { to: '/learn/tajweed', icon: <Sparkles size={S} />, title: 'Tajweed rules', desc: 'Recite beautifully', color: 'purple' },
      { to: '/learn/vocab', icon: <Languages size={S} />, title: 'Quran vocabulary', desc: 'Words that recur', color: 'blue' },
      { to: '/learn/quiz', icon: <Trophy size={S} />, title: 'Quiz arena', desc: 'Test yourself', color: 'rose' },
      { to: '/prophets', icon: <ScrollText size={S} />, title: 'Prophets', desc: 'The 25 in the Quran', color: 'teal' },
    ],
  },
  {
    title: 'Salah',
    tiles: [
      { to: '/pray', icon: <Hand size={S} />, title: 'Learn to pray', desc: 'Wudu and salah guide', color: 'brand' },
      { to: '/prayer-times', icon: <Clock size={S} />, title: 'Prayer times', desc: 'And reminders', color: 'blue' },
      { to: '/qibla', icon: <Compass size={S} />, title: 'Qibla', desc: 'Find the direction', color: 'gold' },
      { to: '/calendar', icon: <CalendarDays size={S} />, title: 'Hijri calendar', desc: 'Islamic dates', color: 'teal' },
    ],
  },
  {
    title: 'Dhikr & Sunnah',
    tiles: [
      { to: '/duas', icon: <HandHeart size={S} />, title: 'Duas', desc: 'Hisn al-Muslim', color: 'brand' },
      { to: '/tasbih', icon: <Gem size={S} />, title: 'Tasbih', desc: 'Digital counter', color: 'purple' },
      { to: '/hadith', icon: <ScrollText size={S} />, title: 'Hadith', desc: 'The major collections', color: 'gold' },
      { to: '/sunnah', icon: <Star size={S} />, title: 'Daily sunnah', desc: 'Habits checklist', color: 'teal' },
      { to: '/names', icon: <Sparkles size={S} />, title: '99 Names', desc: 'Asma al-Husna', color: 'rose' },
    ],
  },
  {
    title: 'Worship tools',
    tiles: [
      { to: '/ramadan', icon: <Moon size={S} />, title: 'Ramadan', desc: 'Fasts, taraweeh, khatm', color: 'purple' },
      { to: '/zakat', icon: <HandCoins size={S} />, title: 'Zakat', desc: 'Calculator', color: 'gold' },
      { to: '/deeds', icon: <ListChecks size={S} />, title: 'Good deeds', desc: 'Habits and streaks', color: 'brand' },
    ],
  },
  {
    title: 'You & family',
    tiles: [
      { to: '/kids', icon: <Baby size={S} />, title: 'Kids zone', desc: 'Fun for little ones', color: 'rose' },
      { to: '/progress', icon: <BarChart3 size={S} />, title: 'Progress', desc: 'Your stats', color: 'blue' },
      { to: '/achievements', icon: <Award size={S} />, title: 'Achievements', desc: 'Badges earned', color: 'gold' },
      { to: '/family', icon: <Users size={S} />, title: 'Family', desc: 'Profiles and reports', color: 'teal' },
      { to: '/settings', icon: <Settings size={S} />, title: 'Settings', desc: 'Theme, audio, account', color: 'purple' },
    ],
  },
]

export default function More() {
  const p = useActiveProfile()
  const lv = levelFromXp(p?.xp ?? 0)
  return (
    <div className="pb-8">
      <PageHeader title="Explore" subtitle="Everything in Saher Islam" />

      <Link to="/progress" onClick={() => play('tap')} className="mb-6 flex items-center gap-3 rounded-2xl bg-gradient-to-br from-brand to-teal-700 p-4 text-white shadow-md">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/20 text-2xl">{p?.avatar ?? <Landmark />}</div>
        <div className="min-w-0 flex-1">
          <div className="font-bold">{p ? p.name : 'Welcome'}</div>
          <div className="text-sm text-white/80">Level {lv.level} · {titleFor(lv.level)}</div>
        </div>
        <div className="text-right text-sm">
          <div className="flex items-center justify-end gap-1 font-bold"><Heart size={14} className="fill-white" /> {p?.streak ?? 0} day streak</div>
          <div className="text-white/80">{p?.xp ?? 0} XP</div>
        </div>
      </Link>

      {GROUPS.map((g) => (
        <section key={g.title} className="mb-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-muted">{g.title}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {g.tiles.map((t) => <Tile key={t.to} {...t} />)}
          </div>
        </section>
      ))}
      <InstallButton className="w-full" />
    </div>
  )
}
