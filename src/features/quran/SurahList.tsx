import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { BookMarked, BookOpen, Brain, ChevronRight, Search as SearchIcon, X } from 'lucide-react'
import { JUZ_START, TOTAL_PAGES, parseKey, toArabicNum, type Chapter } from '../../lib/quran/api'
import { useProfileState } from '../../lib/useProfileState'
import { Card, PageHeader, Segmented, Spinner, Tile, cx } from '../../components/ui'
import { play } from '../../lib/sound'
import { Flourish, Star8, placeLabel, useChapters, type LastRead } from './parts'

type Tab = 'surah' | 'juz' | 'page'

export default function SurahList() {
  const [tab, setTab] = useState<Tab>('surah')
  const [q, setQ] = useState('')
  const chapters = useChapters()
  const [lastRead] = useProfileState<LastRead | null>('lastRead', null)
  const list = chapters.data ?? []
  const byId = useMemo(() => new Map(list.map((c) => [c.id, c])), [list])

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return list
    const n = Number(s)
    return list.filter(
      (c) =>
        (n && c.id === n) ||
        c.name_simple.toLowerCase().includes(s) ||
        c.name_complex.toLowerCase().includes(s) ||
        c.translated_name.name.toLowerCase().includes(s) ||
        c.name_arabic.includes(q.trim()) ||
        (s.replace(/[^a-z]/g, '').length > 1 && c.name_simple.toLowerCase().replace(/[^a-z]/g, '').includes(s.replace(/[^a-z]/g, ''))),
    )
  }, [list, q])

  const lastCh = lastRead ? byId.get(lastRead.chapter) : undefined

  return (
    <div>
      <PageHeader title="The Noble Quran" subtitle="Read, listen, reflect and memorise" />

      {lastRead && (
        <Link
          to={lastRead.page && !lastRead.verse ? `/quran/page/${lastRead.page}` : `/quran/${lastRead.chapter}?verse=${lastRead.verse}`}
          onClick={() => play('tap')}
          className="group relative mb-4 block overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 to-emerald-950 p-5 text-white shadow-lg transition hover:-translate-y-0.5"
        >
          <div className="geo absolute inset-0 opacity-70" />
          <div className="absolute -left-6 -top-10 h-40 w-40 rounded-full bg-amber-400/20 blur-2xl" />
          <div className="relative flex items-center gap-4">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/10 ring-1 ring-amber-300/40">
              <BookOpen className="text-amber-300" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold uppercase tracking-widest text-amber-200/90">Continue reading</div>
              <div className="truncate text-lg font-bold">{lastCh ? `${lastCh.name_simple}` : lastRead.name ?? `Surah ${lastRead.chapter}`}</div>
              <div className="text-sm text-white/70">
                Ayah {lastRead.verse}{lastRead.page ? ` · Page ${lastRead.page}` : ''}
              </div>
            </div>
            {lastCh && <div className="arabic hidden text-3xl text-amber-200 sm:block">{lastCh.name_arabic}</div>}
            <ChevronRight className="shrink-0 text-amber-200 transition group-hover:translate-x-1" />
          </div>
        </Link>
      )}

      <div className="mb-5 grid grid-cols-3 gap-3">
        <Tile to="/quran/search" icon={<SearchIcon size={20} />} title="Search" desc="Find any ayah" color="blue" />
        <Tile to="/quran/bookmarks" icon={<BookMarked size={20} />} title="Bookmarks" desc="Saved & notes" color="gold" />
        <Tile to="/hifz" icon={<Brain size={20} />} title="Hifz" desc="Memorise" color="brand" />
      </div>

      <div className="sticky top-0 z-10 -mx-4 mb-3 bg-bg/85 px-4 pb-2 pt-1 backdrop-blur">
        <Segmented<Tab>
          value={tab}
          onChange={setTab}
          options={[
            { value: 'surah', label: 'Surah' },
            { value: 'juz', label: 'Juz' },
            { value: 'page', label: 'Page' },
          ]}
        />
        {tab === 'surah' && (
          <div className="relative mt-2">
            <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search surah by name, meaning or number"
              className="h-11 w-full rounded-xl border border-line bg-surface pl-9 pr-9 text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            {q && (
              <button onClick={() => setQ('')} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted hover:bg-surface-2" aria-label="Clear">
                <X size={16} />
              </button>
            )}
          </div>
        )}
      </div>

      {chapters.isLoading && <Spinner label="Loading surahs…" />}
      {chapters.isError && <Card className="text-center text-sm text-danger">Could not load the surah list. Check your connection.</Card>}

      {tab === 'surah' && (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => <SurahRow key={c.id} c={c} active={lastRead?.chapter === c.id} />)}
          {chapters.data && !filtered.length && <div className="col-span-full py-10 text-center text-sm text-muted">No surah matches “{q}”.</div>}
        </div>
      )}
      {tab === 'juz' && chapters.data && <JuzList byId={byId} />}
      {tab === 'page' && chapters.data && <PageGrid chapters={list} current={lastRead?.page} />}
    </div>
  )
}

function SurahRow({ c, active }: { c: Chapter; active?: boolean }) {
  return (
    <Link
      to={`/quran/${c.id}`}
      onClick={() => play('tap')}
      className={cx(
        'group flex items-center gap-3 rounded-2xl border bg-surface p-3 transition hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-md',
        active ? 'border-gold/60' : 'border-line',
      )}
    >
      <Star8 size={42} className="text-ink transition group-hover:rotate-45">{c.id}</Star8>
      <div className="min-w-0 flex-1">
        <div className="truncate font-semibold">{c.name_simple}</div>
        <div className="truncate text-xs text-muted">
          {c.translated_name.name} · <span className={c.revelation_place === 'makkah' ? 'text-gold' : 'text-brand'}>{placeLabel(c)}</span> · {c.verses_count} ayahs
        </div>
      </div>
      <div className="arabic text-right text-xl leading-none text-brand">{c.name_arabic}</div>
    </Link>
  )
}

function JuzList({ byId }: { byId: Map<number, Chapter> }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {JUZ_START.map((k, i) => {
        const { chapter, verse } = parseKey(k)
        const c = byId.get(chapter)
        const end = JUZ_START[i + 1] ? parseKey(JUZ_START[i + 1]) : null
        const endCh = end ? byId.get(end.verse === 1 ? end.chapter - 1 : end.chapter) : byId.get(114)
        return (
          <Link
            key={k}
            to={`/quran/${chapter}?verse=${verse}`}
            onClick={() => play('tap')}
            className="group flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 transition hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-md"
          >
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald-500/15 to-amber-500/15">
              <span className="arabic text-xl leading-none text-gold">{toArabicNum(i + 1)}</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold">Juz {i + 1}</div>
              <div className="truncate text-xs text-muted">
                {c?.name_simple} {k}{endCh && endCh.id !== chapter ? ` → ${endCh.name_simple}` : ''}
              </div>
            </div>
            <ChevronRight size={18} className="text-muted transition group-hover:translate-x-0.5" />
          </Link>
        )
      })}
    </div>
  )
}

function PageGrid({ chapters, current }: { chapters: Chapter[]; current?: number }) {
  const nav = useNavigate()
  const [p, setP] = useState('')
  const starts = useMemo(() => {
    const m = new Map<number, Chapter[]>()
    chapters.forEach((c) => m.set(c.pages[0], [...(m.get(c.pages[0]) ?? []), c]))
    return m
  }, [chapters])
  const go = (n: number) => { if (n >= 1 && n <= TOTAL_PAGES) { play('tap'); nav(`/quran/page/${n}`) } }
  return (
    <div>
      <Card className="mb-3 flex items-center gap-2">
        <input
          type="number"
          min={1}
          max={TOTAL_PAGES}
          value={p}
          onChange={(e) => setP(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && go(Number(p))}
          placeholder={`Go to page (1–${TOTAL_PAGES})`}
          className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 outline-none focus:border-brand"
        />
        <button onClick={() => go(Number(p))} className="h-11 rounded-xl bg-brand px-4 font-semibold text-brand-ink">Open</button>
      </Card>
      <Flourish className="mb-3" />
      <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-8 lg:grid-cols-12">
        {Array.from({ length: TOTAL_PAGES }, (_, i) => i + 1).map((n) => {
          const s = starts.get(n)
          return (
            <Link
              key={n}
              to={`/quran/page/${n}`}
              title={s ? s.map((c) => c.name_simple).join(', ') : `Page ${n}`}
              className={cx(
                'relative flex h-12 flex-col items-center justify-center rounded-lg border text-sm tabular-nums transition hover:border-gold/60 hover:bg-gold-soft',
                current === n ? 'border-gold bg-gold-soft font-bold' : s ? 'border-brand/30 bg-brand-soft/60' : 'border-line bg-surface',
              )}
            >
              {n}
              {s && <span className="max-w-full truncate px-1 text-[9px] leading-none text-brand">{s[0].name_simple}</span>}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
