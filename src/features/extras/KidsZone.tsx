import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { Lock, Star } from 'lucide-react'
import { PageHeader, Progress, Section, Spinner, cx } from '../../components/ui'
import { feedback, play } from '../../lib/sound'
import { getChapters } from '../../lib/quran/api'
import { useActiveProfile } from '../../stores/auth'
import { levelFromXp } from '../../lib/xp'
import { useProfileState } from '../../lib/useProfileState'

const BIG = [
  { to: '/learn/letters', emoji: '🔤', title: 'Learn letters', sub: 'Alif, Ba, Ta…', grad: 'from-sky-400 to-blue-600' },
  { to: '#surahs', emoji: '📖', title: 'Short surahs', sub: 'Memorize Juz ‘Amma', grad: 'from-emerald-400 to-teal-600' },
  { to: '#duas', emoji: '🤲', title: 'My duas', sub: 'For every day', grad: 'from-amber-400 to-orange-500' },
  { to: '/prophets', emoji: '🐋', title: 'Prophet stories', sub: 'Nuh, Yunus, Musa…', grad: 'from-violet-400 to-purple-600' },
  { to: '/tasbih', emoji: '📿', title: 'Tasbih', sub: 'Count your dhikr', grad: 'from-rose-400 to-pink-600' },
  { to: '/learn/quiz', emoji: '🏆', title: 'Quiz game', sub: 'Win stars!', grad: 'from-lime-400 to-green-600' },
]

const KID_DUAS = [
  { id: 1, emoji: '🌞', title: 'Waking up' },
  { id: 6, emoji: '🚽', title: 'Going to the toilet' },
  { id: 7, emoji: '🧼', title: 'Leaving the toilet' },
  { id: 10, emoji: '🚪', title: 'Leaving home' },
  { id: 11, emoji: '🏠', title: 'Coming home' },
  { id: 69, emoji: '🍎', title: 'Before eating' },
  { id: 70, emoji: '😋', title: 'After eating' },
  { id: 28, emoji: '😴', title: 'Going to sleep' },
]

const STICKERS = ['⭐', '🌙', '🕌', '📖', '🌷', '🐪', '🌴', '🦋', '🐢', '🌈', '🍉', '🦁', '🐳', '🎈', '🌻', '🐝', '🚀', '🏆', '💎', '👑', '🦄', '🌟', '🕋', '🎉']
const XP_PER_STICKER = 40

const CARD_TINT = ['bg-sky-500/10', 'bg-emerald-500/10', 'bg-amber-500/10', 'bg-violet-500/10', 'bg-rose-500/10', 'bg-teal-500/10']

export default function KidsZone() {
  const p = useActiveProfile()
  const xp = p?.xp ?? 0
  const lv = levelFromXp(xp)
  const unlocked = Math.min(STICKERS.length, Math.floor(xp / XP_PER_STICKER))
  const [seen, setSeen] = useProfileState<number>('kidsStickersSeen', 0)
  const [pop, setPop] = useState<number | null>(null)
  const chapters = useQuery({ queryKey: ['chapters'], queryFn: getChapters, staleTime: Infinity })
  const juzAmma = (chapters.data ?? []).filter((c) => c.id >= 78).sort((a, b) => b.id - a.id)
  const fresh = unlocked > seen

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <div className="pb-10">
      <PageHeader title={<span>Kids Zone <span className="inline-block animate-bounce">🎈</span></span>} subtitle={p ? `Assalamu ‘alaykum, ${p.name}!` : 'Learn, play and earn stars!'} />

      <div className="mb-5 flex items-center gap-4 rounded-3xl bg-gradient-to-r from-amber-300 via-yellow-300 to-orange-300 p-4 text-black shadow-lg">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-white/70 text-4xl">{p?.avatar ?? '🧒'}</div>
        <div className="flex-1">
          <div className="text-lg font-black">Level {lv.level}</div>
          <div className="mb-1 flex items-center gap-1 text-sm font-bold"><Star size={14} className="fill-black" /> {xp} stars collected</div>
          <div className="h-3 overflow-hidden rounded-full bg-white/60"><div className="h-full rounded-full bg-orange-500 transition-all" style={{ width: `${lv.progress * 100}%` }} /></div>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3">
        {BIG.map((b, i) => {
          const inner = (
            <>
              <span className="text-5xl drop-shadow transition group-hover:scale-110 group-active:scale-95">{b.emoji}</span>
              <span className="mt-2 text-lg font-black leading-tight">{b.title}</span>
              <span className="text-xs font-semibold opacity-90">{b.sub}</span>
            </>
          )
          const cls = cx('group flex min-h-36 flex-col items-center justify-center rounded-3xl bg-gradient-to-br p-4 text-center text-white shadow-lg transition hover:-translate-y-1 active:scale-95', b.grad, i % 2 ? 'rotate-1' : '-rotate-1')
          return b.to.startsWith('#')
            ? <button key={b.title} className={cls} onClick={() => { play('flip'); scrollTo(b.to.slice(1)) }}>{inner}</button>
            : <Link key={b.title} to={b.to} className={cls} onClick={() => play('tap')}>{inner}</Link>
        })}
      </div>

      <Section title={<span id="surahs" className="scroll-mt-4">📖 Short surahs to memorize</span>}>
        {chapters.isLoading ? <Spinner /> : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {juzAmma.map((c, i) => (
              <Link key={c.id} to={`/hifz/practice/${c.id}`} onClick={() => play('tap')}
                className={cx('flex items-center gap-2 rounded-2xl border border-line p-3 transition hover:-translate-y-0.5 active:scale-95', CARD_TINT[i % CARD_TINT.length])}>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface text-sm font-black">{c.id}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold leading-tight">{c.name_simple}</span>
                  <span className="text-xs text-muted">{c.verses_count} ayahs</span>
                </span>
                <span className="arabic text-base">{c.name_arabic}</span>
              </Link>
            ))}
          </div>
        )}
      </Section>

      <Section title={<span id="duas" className="scroll-mt-4">🤲 Duas for every day</span>}>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {KID_DUAS.map((d, i) => (
            <Link key={d.id} to={`/duas/${d.id}`} onClick={() => play('tap')}
              className={cx('flex flex-col items-center rounded-2xl border border-line p-4 text-center transition hover:-translate-y-0.5 active:scale-95', CARD_TINT[(i + 2) % CARD_TINT.length])}>
              <span className="text-4xl">{d.emoji}</span>
              <span className="mt-1 text-sm font-bold">{d.title}</span>
            </Link>
          ))}
        </div>
      </Section>

      <Section title="⭐ My sticker wall" action={<span className="text-sm font-bold text-gold">{unlocked}/{STICKERS.length}</span>}>
        <div className="rounded-3xl border-2 border-dashed border-gold/50 bg-gold-soft/40 p-4">
          {fresh && (
            <button onClick={() => { setSeen(unlocked); feedback('levelup', [20, 40, 20]) }} className="mb-3 w-full animate-pulse rounded-2xl bg-gold px-4 py-3 font-black text-black">
              🎁 You unlocked {unlocked - seen} new sticker{unlocked - seen > 1 ? 's' : ''}! Tap to open
            </button>
          )}
          <div className="grid grid-cols-6 gap-2">
            {STICKERS.map((s, i) => {
              const on = i < Math.min(unlocked, fresh ? seen : unlocked)
              return (
                <button key={i} onClick={() => { if (on) { setPop(i); feedback('correct', 10); setTimeout(() => setPop(null), 500) } else play('wrong') }}
                  className={cx('grid aspect-square place-items-center rounded-2xl text-3xl transition', on ? 'bg-surface shadow-sm' : 'bg-surface-2', pop === i && 'scale-125 rotate-12')}>
                  {on ? s : <Lock size={16} className="text-muted" />}
                </button>
              )
            })}
          </div>
          <p className="mt-3 text-center text-xs font-semibold text-muted">
            {unlocked < STICKERS.length ? `Earn ${XP_PER_STICKER - (xp % XP_PER_STICKER)} more stars for your next sticker!` : 'You collected every sticker. MashaAllah! 🎉'}
          </p>
          <Progress value={(xp % XP_PER_STICKER) / XP_PER_STICKER} tone="gold" className="mt-2" />
        </div>
      </Section>
    </div>
  )
}
