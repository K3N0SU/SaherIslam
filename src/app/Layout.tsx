import { Suspense, useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import {
  BookOpen, BookOpenCheck, Brain, CalendarDays, Compass, GraduationCap, Hand, HeartHandshake, Home, LayoutGrid,
  Mic, Moon, ScrollText, Settings, Sparkles, Star, Timer, TrendingUp, Users,
} from 'lucide-react'
import { Toaster } from '../components/toast'
import { MiniPlayer } from '../components/MiniPlayer'
import { Spinner, cx } from '../components/ui'
import { useActiveProfile, useAuth } from '../stores/auth'
import { firebaseReady } from '../lib/firebase/config'
import { play } from '../lib/sound'
import { startPrayerReminders } from '../lib/prayer/notify'
import { preloadModel } from '../lib/speech/client'
import { levelFromXp } from '../lib/xp'

const NAV = [
  { group: 'Main', items: [
    { to: '/', label: 'Home', icon: Home },
    { to: '/quran', label: 'Quran', icon: BookOpen },
    { to: '/hifz', label: 'Memorize', icon: Brain },
    { to: '/recite', label: 'Recitation Tutor', icon: Mic },
  ] },
  { group: 'Learn', items: [
    { to: '/learn', label: 'Courses', icon: GraduationCap },
    { to: '/learn/letters', label: 'Letters & Makharij', icon: Sparkles },
    { to: '/pray', label: 'Learn to Pray', icon: Hand },
  ] },
  { group: 'Worship', items: [
    { to: '/prayer-times', label: 'Prayer Times', icon: Timer },
    { to: '/qibla', label: 'Qibla', icon: Compass },
    { to: '/duas', label: 'Duas & Adhkar', icon: HeartHandshake },
    { to: '/hadith', label: 'Hadith & Sunnah', icon: ScrollText },
    { to: '/calendar', label: 'Hijri Calendar', icon: CalendarDays },
    { to: '/names', label: '99 Names', icon: Star },
  ] },
  { group: 'You', items: [
    { to: '/progress', label: 'Progress', icon: TrendingUp },
    { to: '/family', label: 'Family & Reports', icon: Users },
    { to: '/more', label: 'More', icon: LayoutGrid },
    { to: '/settings', label: 'Settings', icon: Settings },
  ] },
]

const TABS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/quran', label: 'Quran', icon: BookOpenCheck },
  { to: '/learn', label: 'Learn', icon: GraduationCap },
  { to: '/prayer-times', label: 'Prayer', icon: Moon },
  { to: '/more', label: 'More', icon: LayoutGrid },
]

export default function Layout() {
  const loc = useLocation()
  const { user } = useAuth()
  const profile = useActiveProfile()
  const immersive = /^\/(quran\/(\d+|page)|recite\/\d|hifz\/(practice|review))/.test(loc.pathname)

  useEffect(() => { window.scrollTo(0, 0) }, [loc.pathname])
  useEffect(() => startPrayerReminders(), [])
  useEffect(() => preloadModel(), [])

  return (
    <div className="flex min-h-dvh">
      <aside className="print:hidden sticky top-0 hidden h-dvh w-64 shrink-0 flex-col overflow-y-auto border-r border-line bg-surface px-3 py-4 lg:flex">
        <Link to="/" className="mb-5 flex items-center gap-2 px-2">
          <Logo />
          <div>
            <div className="text-lg font-extrabold leading-none">SaherIslam</div>
            <div className="arabic text-xs text-muted" dir="rtl">سَاهِر الإسلام</div>
          </div>
        </Link>
        {NAV.map((g) => (
          <div key={g.group} className="mb-3">
            <div className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-muted">{g.group}</div>
            {g.items.map((i) => (
              <NavLink key={i.to} to={i.to} end={i.to === '/' || i.to === '/learn'} onClick={() => play('tap')}
                className={({ isActive }) => cx('flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition', isActive ? 'bg-brand-soft text-brand' : 'text-ink/80 hover:bg-surface-2')}>
                <i.icon size={18} /> {i.label}
              </NavLink>
            ))}
          </div>
        ))}
        <div className="mt-auto">
          <ProfileChip />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {!immersive && (
          <header className="print:hidden sticky top-0 z-30 flex items-center justify-between border-b border-line bg-bg/85 px-4 py-2.5 backdrop-blur lg:hidden">
            <Link to="/" className="flex items-center gap-2"><Logo small /><span className="font-extrabold">SaherIslam</span></Link>
            <div className="flex items-center gap-2">
              {profile && <span className="rounded-full bg-gold-soft px-2 py-0.5 text-xs font-bold text-gold">🔥 {profile.streak ?? 0}</span>}
              <Link to={user ? '/profiles' : '/auth'} className="grid h-9 w-9 place-items-center rounded-full bg-brand-soft text-lg">{user ? profile?.avatar ?? '🌙' : '👤'}</Link>
            </div>
          </header>
        )}
        {!firebaseReady && (
          <div className="bg-gold-soft px-4 py-2 text-center text-xs text-gold">Accounts are offline: Firebase config missing (.env.local).</div>
        )}
        <main className={cx('mx-auto w-full flex-1 px-4 pb-36 pt-4 lg:pb-24 print:p-0 print:pb-0', immersive ? 'max-w-4xl' : 'max-w-5xl')}>
          <Suspense fallback={<Spinner />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      <div className="print:hidden"><MiniPlayer /></div>
      <nav className="print:hidden safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur lg:hidden">
        <div className="grid grid-cols-5">
          {TABS.map((t) => (
            <NavLink key={t.to} to={t.to} end={t.to === '/'} onClick={() => play('tap')}
              className={({ isActive }) => cx('flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold', isActive ? 'text-brand' : 'text-muted')}>
              <t.icon size={22} /> {t.label}
            </NavLink>
          ))}
        </div>
      </nav>
      <Toaster />
    </div>
  )
}

function ProfileChip() {
  const { user } = useAuth()
  const p = useActiveProfile()
  if (!user) return <Link to="/auth" className="block rounded-xl bg-brand px-3 py-2.5 text-center text-sm font-semibold text-brand-ink">Sign in to track progress</Link>
  const lv = levelFromXp(p?.xp ?? 0)
  return (
    <Link to="/profiles" className="flex items-center gap-3 rounded-xl border border-line p-2.5 hover:bg-surface-2">
      <div className="grid h-10 w-10 place-items-center rounded-full bg-brand-soft text-xl">{p?.avatar ?? '🌙'}</div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold">{p?.name ?? user.displayName ?? 'Me'}</div>
        <div className="text-xs text-muted">Level {lv.level} · 🔥 {p?.streak ?? 0}</div>
      </div>
    </Link>
  )
}

export function Logo({ small }: { small?: boolean }) {
  const s = small ? 28 : 38
  return (
    <svg width={s} height={s} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id="lg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#1a8f5f" /><stop offset="1" stopColor="#0b4d33" /></linearGradient>
      </defs>
      <path d="M32 2l8.8 9.2L53 9.8l-1.4 12.2L62 32l-10.4 10 1.4 12.2-12.2-1.4L32 62l-8.8-9.2L11 54.2l1.4-12.2L2 32l10.4-10L11 9.8l12.2 1.4z" fill="url(#lg)" />
      <path d="M38 19a14 14 0 1 0 0 26 11 11 0 1 1 0-26z" fill="#e8c15a" />
      <path d="M41 26l1.6 3.4 3.7.4-2.8 2.5.8 3.7-3.3-1.9-3.3 1.9.8-3.7-2.8-2.5 3.7-.4z" fill="#e8c15a" />
    </svg>
  )
}
