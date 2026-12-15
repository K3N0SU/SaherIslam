import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight, CircleDot, Heart, Moon, Search, Sun, Sunrise, BedDouble, X } from 'lucide-react'
import { Button, Card, Empty, PageHeader, Section, Spinner, cx } from '../../components/ui'
import { DUA_SECTIONS, getHisnChapters, queryKeys, sectionOf, type DuaSectionKey } from '../../data/duas'
import { useProfileState } from '../../lib/useProfileState'
import { today } from '../../lib/firebase/data'
import { play } from '../../lib/sound'

const ADHKAR_CARDS = [
  { kind: 'morning', title: 'Morning adhkar', desc: 'After Fajr until sunrise', icon: Sunrise, bg: 'linear-gradient(135deg,#f6a35b,#f7d26b)' },
  { kind: 'evening', title: 'Evening adhkar', desc: 'After Asr until Maghrib', icon: Moon, bg: 'linear-gradient(135deg,#3b3f8f,#8a5fbf)' },
  { kind: 'sleep', title: 'Before sleep', desc: 'End the day with dhikr', icon: BedDouble, bg: 'linear-gradient(135deg,#14213d,#36508a)' },
  { kind: 'after-salah', title: 'After salah', desc: 'Following each prayer', icon: Sun, bg: 'linear-gradient(135deg,#0f6b46,#2fb37b)' },
] as const

export default function DuaHome() {
  const q = useQuery({ queryKey: queryKeys.chapters, queryFn: getHisnChapters, staleTime: 864e5 })
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState<DuaSectionKey | null>(null)
  const [favs] = useProfileState<string[]>('favDuas', [])
  const [done] = useProfileState<Record<string, boolean>>('adhkar-' + today(), {})

  const byId = useMemo(() => new Map((q.data ?? []).map((c) => [c.ID, c])), [q.data])
  const results = useMemo(() => {
    const s = search.trim().toLowerCase()
    if (!s || !q.data) return null
    return q.data.filter((c) => c.TITLE.toLowerCase().includes(s) || String(c.ID) === s)
  }, [search, q.data])

  const favChapters = useMemo(() => {
    const m = new Map<number, number>()
    for (const f of favs) { const ch = Number(f.split(':')[0]); m.set(ch, (m.get(ch) ?? 0) + 1) }
    return [...m.entries()].map(([id, n]) => ({ id, n, c: byId.get(id) })).filter((x) => x.c)
  }, [favs, byId])

  return (
    <div>
      <PageHeader title="Duas & Adhkar" subtitle="From Hisn al-Muslim (Fortress of the Muslim) by Sa'id al-Qahtani" />

      <div className="mb-6 grid grid-cols-2 gap-3">
        {ADHKAR_CARDS.map((a) => (
          <Link
            key={a.kind}
            to={`/adhkar/${a.kind}`}
            onClick={() => play('tap')}
            className="group relative overflow-hidden rounded-2xl p-4 text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg active:scale-[.98]"
            style={{ background: a.bg }}
          >
            <div className="geo pointer-events-none absolute inset-0" />
            <a.icon className="relative mb-6 opacity-90" size={26} />
            <div className="relative font-bold leading-tight">{a.title}</div>
            <div className="relative text-xs text-white/80">{a.desc}</div>
            {done[a.kind] && <span className="absolute right-3 top-3 rounded-full bg-white/25 px-2 py-0.5 text-[10px] font-bold backdrop-blur">Done today ✓</span>}
          </Link>
        ))}
      </div>

      <Link to="/tasbih" onClick={() => play('tap')}>
        <Card className="mb-6 flex items-center gap-4 pattern-bg">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand text-brand-ink"><CircleDot size={24} /></div>
          <div className="flex-1">
            <div className="font-bold">Digital tasbih</div>
            <div className="text-sm text-muted">Count SubhanAllah, Alhamdulillah, Allahu Akbar and more</div>
          </div>
          <ChevronRight className="text-muted" />
        </Card>
      </Link>

      <div className="relative mb-6">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search duas: travel, rain, anxiety, eating…"
          className="h-12 w-full rounded-2xl border border-line bg-surface pl-10 pr-10 text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
        {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" aria-label="Clear"><X size={18} /></button>}
      </div>

      {q.isLoading && <Spinner label="Loading duas…" />}
      {q.isError && <Empty icon="📡" title="Couldn't load duas" desc="Check your internet connection and try again." action={<Button onClick={() => void q.refetch()}>Retry</Button>} />}

      {results ? (
        <Section title={`${results.length} result${results.length === 1 ? '' : 's'}`}>
          {results.length ? <ChapterList items={results.map((c) => ({ id: c.ID, title: c.TITLE }))} /> : <Empty icon="🔍" title="No duas found" desc="Try a different word." />}
        </Section>
      ) : q.data && (
        <>
          {favChapters.length > 0 && (
            <Section title={<span className="flex items-center gap-2"><Heart size={18} className="fill-rose-500 text-rose-500" /> Favourites</span>}>
              <ChapterList items={favChapters.map((f) => ({ id: f.id, title: f.c!.TITLE, badge: `${f.n} ♥` }))} />
            </Section>
          )}
          <Section title="Browse by topic">
            <div className="space-y-3">
              {DUA_SECTIONS.map((sec) => {
                const items = q.data.filter((c) => sectionOf(c.ID) === sec.key)
                if (!items.length) return null
                const isOpen = open === sec.key
                return (
                  <div key={sec.key} className="overflow-hidden rounded-2xl border border-line bg-surface">
                    <button onClick={() => { play('flip'); setOpen(isOpen ? null : sec.key) }} className="flex w-full items-center gap-3 p-4 text-left hover:bg-surface-2">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-surface-2 text-2xl">{sec.emoji}</span>
                      <span className="flex-1">
                        <span className="block font-semibold">{sec.title}</span>
                        <span className="block text-xs text-muted">{items.length} chapters</span>
                      </span>
                      <ChevronRight className={cx('text-muted transition-transform', isOpen && 'rotate-90')} size={20} />
                    </button>
                    {isOpen && <div className="animate-pop border-t border-line"><ChapterList flush items={items.map((c) => ({ id: c.ID, title: c.TITLE }))} /></div>}
                  </div>
                )
              })}
            </div>
          </Section>
        </>
      )}
    </div>
  )
}

function ChapterList({ items, flush }: { items: { id: number; title: string; badge?: string }[]; flush?: boolean }) {
  return (
    <div className={cx('divide-y divide-line overflow-hidden', !flush && 'rounded-2xl border border-line bg-surface')}>
      {items.map((c) => (
        <Link key={c.id} to={`/duas/${c.id}`} onClick={() => play('tap')} className="flex items-center gap-3 px-4 py-3 transition hover:bg-surface-2">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-xs font-bold text-brand">{c.id}</span>
          <span className="flex-1 text-sm font-medium">{c.title}</span>
          {c.badge && <span className="text-xs font-semibold text-rose-500">{c.badge}</span>}
          <ChevronRight size={16} className="text-muted" />
        </Link>
      ))}
    </div>
  )
}
