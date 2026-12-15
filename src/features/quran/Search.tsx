import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useInfiniteQuery } from '@tanstack/react-query'
import { ArrowRight, Search as SearchIcon, X } from 'lucide-react'
import { searchQuran } from '../../lib/quran/api'
import { Button, Empty, PageHeader, Pill, Spinner } from '../../components/ui'
import { play } from '../../lib/sound'
import { useChapters, useDebounced } from './parts'

const SUGGESTIONS = ['mercy', 'patience', 'paradise', 'parents', 'prayer', 'Musa', 'light', 'forgive']

function highlight(html: string) {
  const esc = html
    .replace(/<sup[^>]*>.*?<\/sup>/g, '')
    .replace(/<(?!\/?em>)[^>]+>/g, '')
    .replace(/&(?!(amp|lt|gt|quot|#\d+);)/g, '&amp;')
    .replace(/<(?!\/?em>)/g, '&lt;')
  return esc.replace(/<em>/g, '<mark class="rounded bg-gold-soft px-0.5 text-ink">').replace(/<\/em>/g, '</mark>')
}

export default function Search() {
  const [q, setQ] = useState('')
  const dq = useDebounced(q.trim(), 400)
  const chapters = useChapters()
  const names = useMemo(() => new Map((chapters.data ?? []).map((c) => [c.id, c])), [chapters.data])
  const keyMatch = /^(\d{1,3})\s*[:.\s]\s*(\d{1,3})$/.exec(dq)
  const keyCh = keyMatch ? names.get(Number(keyMatch[1])) : undefined

  const res = useInfiniteQuery({
    queryKey: ['search', dq],
    queryFn: ({ pageParam }) => searchQuran(dq, pageParam),
    initialPageParam: 1,
    getNextPageParam: (last, all) => (all.length < last.total_pages ? all.length + 1 : undefined),
    enabled: dq.length >= 2 && !keyMatch,
    staleTime: 1000 * 60 * 10,
  })
  const hits = res.data?.pages.flatMap((p) => p.results) ?? []
  const total = res.data?.pages[0]?.total_results ?? 0

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Search the Quran" subtitle="Search in English or Arabic, or jump to an ayah like 2:255" back="/quran" />
      <div className="relative mb-4">
        <SearchIcon size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="e.g. patience, رحمة, 36:58"
          className="h-13 w-full rounded-2xl border border-line bg-surface pl-11 pr-11 text-base text-ink shadow-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15"
        />
        {q && (
          <button onClick={() => setQ('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:bg-surface-2" aria-label="Clear"><X size={16} /></button>
        )}
      </div>

      {!dq && (
        <div className="mb-6 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => { play('tap'); setQ(s) }} className="rounded-full border border-line bg-surface px-3 py-1.5 text-sm hover:border-gold/60 hover:bg-gold-soft">{s}</button>
          ))}
        </div>
      )}

      {keyMatch && (
        keyCh && Number(keyMatch[2]) >= 1 && Number(keyMatch[2]) <= keyCh.verses_count ? (
          <Link to={`/quran/${keyCh.id}?verse=${keyMatch[2]}`} className="flex items-center justify-between rounded-2xl border border-gold/50 bg-gold-soft/50 p-4 font-semibold transition hover:-translate-y-0.5">
            <span>Go to {keyCh.name_simple} {keyCh.id}:{keyMatch[2]}</span>
            <ArrowRight size={18} className="text-gold" />
          </Link>
        ) : (
          <p className="text-sm text-muted">There is no ayah {dq}.</p>
        )
      )}

      {res.isLoading && <Spinner label="Searching…" />}
      {res.isError && <p className="text-center text-sm text-danger">Search failed. Check your connection and try again.</p>}
      {res.data && !keyMatch && (
        <p className="mb-3 text-sm text-muted">{total.toLocaleString()} result{total === 1 ? '' : 's'} for “{dq}”</p>
      )}
      {res.data && !hits.length && !keyMatch && <Empty icon="🔍" title="No results" desc="Try a different word or spelling." />}

      <div className="space-y-3">
        {hits.map((h) => {
          const [c, v] = h.verse_key.split(':')
          const ch = names.get(Number(c))
          return (
            <Link
              key={h.verse_key}
              to={`/quran/${c}?verse=${v}`}
              onClick={() => play('tap')}
              className="block rounded-2xl border border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-md"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <Pill tone="gold">{h.verse_key}</Pill>
                <span className="truncate text-xs text-muted">{ch ? `${ch.name_simple} · ${ch.translated_name.name}` : ''}</span>
              </div>
              <p className="quran text-right text-2xl leading-loose">{h.text}</p>
              {h.translations?.slice(0, 1).map((t, i) => (
                <div key={i} className="mt-2 text-sm leading-relaxed text-ink/90">
                  <span dangerouslySetInnerHTML={{ __html: highlight(t.text) }} />
                  <span className="mt-1 block text-xs text-muted">— {t.name}</span>
                </div>
              ))}
            </Link>
          )
        })}
      </div>

      {res.hasNextPage && (
        <div className="mt-4 text-center">
          <Button variant="outline" loading={res.isFetchingNextPage} onClick={() => void res.fetchNextPage()}>Load more</Button>
        </div>
      )}
    </div>
  )
}
