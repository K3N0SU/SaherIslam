import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { BookMarked, Heart, ScrollText, Sparkles, Sun } from 'lucide-react'
import { Card, Empty, PageHeader, Pill, Section, Spinner, cx } from '../../components/ui'
import { play } from '../../lib/sound'
import { BOOKS, bookInfo, bookMeta, dayIndex, getHadith } from './api'
import { HadithCard, useFavHadith } from './HadithCard'

const TONE: Record<string, string> = {
  brand: 'from-emerald-500/20 via-emerald-500/5',
  gold: 'from-amber-500/25 via-amber-500/5',
  blue: 'from-sky-500/20 via-sky-500/5',
  purple: 'from-violet-500/20 via-violet-500/5',
  rose: 'from-rose-500/20 via-rose-500/5',
  teal: 'from-teal-500/20 via-teal-500/5',
}

function hadithOfDay(d = new Date()) {
  const i = dayIndex(d)
  const book = i % 2 === 0 ? 'nawawi' : 'qudsi'
  const total = bookMeta(book)?.count ?? 40
  return { book, n: (Math.floor(i / 2) % total) + 1 }
}

function HadithOfDay() {
  const { book, n } = hadithOfDay()
  const q = useQuery({
    queryKey: ['hadith-day', book, n],
    queryFn: async () => {
      const [eng, ara] = await Promise.all([getHadith('eng', book, n), getHadith('ara', book, n).catch(() => null)])
      return { eng, ara }
    },
    staleTime: 864e5,
  })
  return (
    <section className="mb-6">
      <div className="relative mb-3 overflow-hidden rounded-3xl bg-gradient-to-br from-brand to-teal-700 p-5 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-10 right-16 h-24 w-24 rounded-full bg-white/10" />
        <div className="flex items-center gap-2 text-sm font-semibold text-white/85"><Sun size={16} /> Hadith of the day</div>
        <div className="mt-1 text-xl font-extrabold">{bookInfo(book)?.name} · #{n}</div>
        <div className="arabic mt-1 text-lg text-white/80">{bookInfo(book)?.arabic}</div>
      </div>
      {q.isLoading ? <Spinner label="Loading today's hadith" /> : q.data?.eng ? (
        <HadithCard book={book} eng={q.data.eng} ara={q.data.ara} showLink />
      ) : (
        <Empty icon="📜" title="Could not load today's hadith" desc="Check your connection and try again." />
      )}
    </section>
  )
}

function Favourites() {
  const { favs } = useFavHadith()
  if (!favs.length)
    return <Empty icon={<Heart className="text-rose-500" />} title="No favourites yet" desc="Tap the heart on any hadith to keep it here." />
  return (
    <div className="flex flex-wrap gap-2">
      {favs.slice(0, 30).map((k) => {
        const [b, n] = k.split(':')
        return <FavChip key={k} book={b} n={Number(n)} />
      })}
    </div>
  )
}

function FavChip({ book, n }: { book: string; n: number }) {
  const meta = bookMeta(book)
  const sec = meta?.sections.find(([, , a, z]) => n >= a && n <= z)?.[0]
  return (
    <Link
      to={sec != null ? `/hadith/${book}/${sec}?h=${n}` : `/hadith/${book}`}
      onClick={() => play('tap')}
      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-medium hover:bg-surface-2"
    >
      <Heart size={14} className="fill-rose-500 text-rose-500" /> {bookInfo(book)?.short ?? book} {n}
    </Link>
  )
}

export default function HadithHome() {
  return (
    <div className="pb-8">
      <PageHeader
        title="Hadith"
        subtitle="Sayings and practice of the Prophet ﷺ from the major collections"
        right={<Link to="/sunnah" className="mt-1 inline-flex items-center gap-1 rounded-xl bg-gold-soft px-3 py-2 text-sm font-semibold text-gold"><Sparkles size={16} /> Sunnah</Link>}
      />

      <HadithOfDay />

      <Section title="Collections" action={<Pill tone="muted"><ScrollText size={12} /> {BOOKS.length} books</Pill>}>
        <div className="grid gap-3 sm:grid-cols-2">
          {BOOKS.filter((b) => bookMeta(b.id)).map((b) => (
            <Link key={b.id} to={`/hadith/${b.id}`} onClick={() => play('tap')}
              className={cx('group relative overflow-hidden rounded-2xl border border-line bg-gradient-to-br to-transparent p-4 transition hover:-translate-y-0.5 hover:shadow-md', TONE[b.color])}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold leading-tight">{b.name}</div>
                  <div className="text-xs text-muted">{b.author}</div>
                </div>
                <div className="arabic shrink-0 text-lg text-ink/80">{b.arabic}</div>
              </div>
              <p className="mt-2 text-sm text-muted">{b.desc}</p>
              <div className="mt-3 flex gap-2 text-xs font-semibold">
                <Pill tone="brand"><BookMarked size={12} /> {bookMeta(b.id)!.count.toLocaleString()} hadith</Pill>
                <Pill tone="muted">{bookMeta(b.id)!.sections.length} {bookMeta(b.id)!.sections.length === 1 ? 'section' : 'books'}</Pill>
              </div>
            </Link>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">Riyad as-Salihin is not yet available from the hadith source this app uses.</p>
      </Section>

      <Section title={<span className="flex items-center gap-2"><Heart size={18} className="text-rose-500" /> Favourites</span>}>
        <Card className="bg-surface-2/40"><Favourites /></Card>
      </Section>
    </div>
  )
}
