import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import {
  BookOpen, Brain, Compass, GraduationCap, Hand, HeartHandshake, MapPin, Mic, Play, ScrollText, Sparkles, Star, Timer, Trophy,
} from 'lucide-react'
import { Card, Pill, Ring, Section, Tile, cx } from '../../components/ui'
import { AyahText } from '../../components/AyahText'
import { InstallBanner } from '../../components/InstallApp'
import { useActiveProfile, useAuth } from '../../stores/auth'
import { useSettings } from '../../stores/settings'
import { useProfileState } from '../../lib/useProfileState'
import { getChapters, getVerse, stripHtml } from '../../lib/quran/api'
import { playVerse } from '../../lib/audio/player'
import { PRAYER_LABEL, fmtCountdown, fmtHijri, fmtTime, hijri, nextPrayer } from '../../lib/prayer/times'
import { getDailyRange, today } from '../../lib/firebase/data'
import { levelFromXp, titleFor } from '../../lib/xp'

function seed(s: string) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return Math.abs(h) }

function greeting() {
  const h = new Date().getHours()
  return h < 5 ? 'Peaceful night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

export default function Home() {
  const { user } = useAuth()
  const profile = useActiveProfile()
  const loc = useSettings((s) => s.location)
  const translationId = useSettings((s) => s.translationId)
  const h = hijri()
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i) }, [])
  const np = loc ? nextPrayer(new Date(now)) : null

  const [lastRead] = useProfileState<{ chapter: number; verse: number; name?: string } | null>('lastRead', null)
  const [cards] = useProfileState<Record<string, { due: string | Date }>>('hifzCards', {})
  const due = Object.values(cards).filter((c) => new Date(c.due).getTime() <= now).length
  const memorized = Object.keys(cards).length

  const { data: todayStats } = useQuery({
    queryKey: ['today', user?.uid, profile?.id, today()],
    enabled: !!user && !!profile,
    queryFn: async () => (await getDailyRange(user!.uid, profile!.id, today()))[0] ?? null,
    staleTime: 30_000,
  })
  const minutes = Math.round(todayStats?.minutes ?? 0)
  const goal = profile?.dailyGoalMinutes ?? 15
  const lv = levelFromXp(profile?.xp ?? 0)

  const { data: chapters } = useQuery({ queryKey: ['chapters'], queryFn: getChapters })
  const dayKey = (() => {
    if (!chapters) return null
    let n = seed(today()) % 6236
    for (const c of chapters) { if (n < c.verses_count) return `${c.id}:${n + 1}`; n -= c.verses_count }
    return '1:1'
  })()
  const { data: dayVerse } = useQuery({ queryKey: ['verse', dayKey, translationId], enabled: !!dayKey, queryFn: () => getVerse(dayKey!, translationId) })
  const dayChapter = chapters?.find((c) => dayVerse && c.id === Number(dayVerse.verse_key.split(':')[0]))

  const { data: hadith } = useQuery({
    queryKey: ['hotd', today()],
    queryFn: async () => {
      const r = await fetch('https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/eng-nawawi.min.json')
      const j = (await r.json()) as { hadiths: { hadithnumber: number; text: string }[] }
      const list = j.hadiths.filter((x) => x.text?.trim())
      return list[seed('h' + today()) % list.length]
    },
  })

  const isKid = profile?.ageBand === 'kid'

  return (
    <div>
      <div className="pattern-bg relative mb-5 overflow-hidden rounded-3xl bg-brand text-brand-ink shadow-lg">
        <div className="geo absolute inset-0 opacity-70" />
        <div className="relative grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:p-7">
          <div>
            <div className="text-sm opacity-80">{fmtHijri(h)} · <span className="arabic">{h.monthName.ar}</span></div>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{greeting()}{profile ? `, ${profile.name}` : ''} 👋</h1>
            <p className="mt-1 text-sm opacity-85">
              {user ? (isKid ? "Ready for today's adventure? Let's learn something beautiful!" : `${titleFor(lv.level)} · Level ${lv.level}`) : 'Assalamu alaikum! Sign in to track your journey.'}
            </p>
            {np ? (
              <Link to="/prayer-times" className="mt-4 inline-flex items-center gap-3 rounded-2xl bg-black/15 px-4 py-3 backdrop-blur transition hover:bg-black/25">
                <Timer size={22} />
                <div>
                  <div className="text-xs opacity-80">Next prayer</div>
                  <div className="font-bold">{PRAYER_LABEL[np.name].en} <bdi className="arabic font-normal">{PRAYER_LABEL[np.name].ar}</bdi> · <bdi>{fmtTime(np.time)}</bdi></div>
                </div>
                <div className="ml-2 rounded-xl bg-white/20 px-2.5 py-1 font-mono text-sm font-bold">{fmtCountdown(np.time.getTime() - now)}</div>
              </Link>
            ) : (
              <Link to="/prayer-times" className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-black/15 px-4 py-3 text-sm font-semibold hover:bg-black/25"><MapPin size={18} /> Set your location for prayer times</Link>
            )}
          </div>
          {user && profile && (
            <div className="flex items-center gap-4 sm:flex-col sm:justify-center">
              <div className="rounded-full bg-white/90 p-1 text-ink">
                <Ring value={minutes / goal} size={92} stroke={9} tone="gold">
                  <div className="text-center leading-tight"><div className="text-xl font-extrabold">{minutes}</div><div className="text-[10px] text-muted">/ {goal} min</div></div>
                </Ring>
              </div>
              <div className="text-sm">
                <div className="font-bold">🔥 {profile.streak ?? 0} day streak</div>
                <div className="opacity-80">⭐ {profile.xp ?? 0} XP</div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <Link to={lastRead ? `/quran/${lastRead.chapter}?verse=${lastRead.verse}` : '/quran/1'}>
          <Card className="h-full transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand"><BookOpen size={20} /></div>
              <div className="min-w-0">
                <div className="text-xs text-muted">{lastRead ? 'Continue reading' : 'Start reading'}</div>
                <div className="truncate font-semibold">{lastRead ? `${lastRead.name ?? 'Surah ' + lastRead.chapter} · Ayah ${lastRead.verse}` : 'Al-Fatihah'}</div>
              </div>
            </div>
          </Card>
        </Link>
        <Link to={due ? '/hifz/review' : '/hifz'}>
          <Card className="h-full transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center gap-3">
              <div className={cx('grid h-11 w-11 place-items-center rounded-xl', due ? 'bg-gold-soft text-gold' : 'bg-brand-soft text-brand')}><Brain size={20} /></div>
              <div>
                <div className="text-xs text-muted">Memorization</div>
                <div className="font-semibold">{due ? `${due} ayahs due for review` : memorized ? `${memorized} ayahs memorized` : 'Start memorizing'}</div>
              </div>
            </div>
          </Card>
        </Link>
        <Link to="/recite">
          <Card className="h-full transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-rose-500/15 text-rose-500"><Mic size={20} /></div>
              <div>
                <div className="text-xs text-muted">AI Recitation Tutor</div>
                <div className="font-semibold">Recite & get tajweed feedback</div>
              </div>
            </div>
          </Card>
        </Link>
      </div>

      <InstallBanner />

      {isKid && (
        <Link to="/kids" className="mb-6 block rounded-3xl bg-gradient-to-r from-amber-400 via-pink-400 to-violet-500 p-5 text-white shadow-lg transition hover:scale-[1.01]">
          <div className="text-2xl font-black">🌈 Kids Zone</div>
          <div className="text-sm opacity-90">Letters, short surahs, duas and stickers! Tap to play & learn.</div>
        </Link>
      )}

      <Section title="Explore">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Tile to="/quran" icon={<BookOpen />} title="Quran" desc="Read with tajweed colours" />
          <Tile to="/hifz" icon={<Brain />} title="Memorize" desc="Hifz plans & reviews" color="purple" />
          <Tile to="/learn" icon={<GraduationCap />} title="Courses" desc="Beginner → Advanced" color="blue" />
          <Tile to="/learn/letters" icon={<Sparkles />} title="Letters & Makharij" desc="Pronounce every letter" color="gold" />
          <Tile to="/pray" icon={<Hand />} title="Learn to Pray" desc="Wudu & salah step by step" color="teal" />
          <Tile to="/duas" icon={<HeartHandshake />} title="Duas & Adhkar" desc="Hisn al-Muslim" color="rose" />
          <Tile to="/hadith" icon={<ScrollText />} title="Hadith & Sunnah" desc="Major collections" color="gold" />
          <Tile to="/qibla" icon={<Compass />} title="Qibla" desc="Find the direction" color="teal" />
          <Tile to="/names" icon={<Star />} title="99 Names" desc="Learn & quiz" color="purple" />
          <Tile to="/achievements" icon={<Trophy />} title="Achievements" desc="Badges & rewards" color="gold" />
        </div>
      </Section>

      {dayVerse && (
        <Section title="Ayah of the day" action={<Pill tone="gold">{dayChapter?.name_simple} {dayVerse.verse_key}</Pill>}>
          <Card>
            <AyahText verse={dayVerse} size={30} />
            {dayVerse.translations?.[0] && <p className="mt-3 text-sm leading-relaxed text-muted">{stripHtml(dayVerse.translations[0].text)}</p>}
            <div className="mt-3 flex gap-2">
              <button onClick={() => playVerse(dayVerse.verse_key, dayChapter?.name_simple)} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-soft px-3 py-1.5 text-sm font-semibold text-brand"><Play size={14} /> Listen</button>
              <Link to={`/quran/${dayVerse.verse_key.split(':')[0]}?verse=${dayVerse.verse_key.split(':')[1]}`} className="inline-flex items-center rounded-xl px-3 py-1.5 text-sm font-semibold text-muted hover:bg-surface-2">Open in reader →</Link>
            </div>
          </Card>
        </Section>
      )}

      {hadith && (
        <Section title="Hadith of the day" action={<Pill tone="muted">An-Nawawi's Forty #{hadith.hadithnumber}</Pill>}>
          <Card>
            <p className="line-clamp-6 text-sm leading-relaxed">{hadith.text}</p>
            <Link to="/hadith" className="mt-2 inline-block text-sm font-semibold text-brand">More hadith →</Link>
          </Card>
        </Section>
      )}
    </div>
  )
}
