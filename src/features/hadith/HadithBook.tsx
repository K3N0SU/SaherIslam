import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ChevronRight, Hash, Search } from 'lucide-react'
import { Button, Empty, Input, PageHeader, Pill } from '../../components/ui'
import { play } from '../../lib/sound'
import { useProfileState } from '../../lib/useProfileState'
import { bookInfo, bookMeta, sectionOf } from './api'

export default function HadithBook() {
  const { book = '' } = useParams()
  const nav = useNavigate()
  const info = bookInfo(book)
  const meta = bookMeta(book)
  const [q, setQ] = useState('')
  const [lastRead] = useProfileState<Record<string, number>>('hadithLastSection', {})

  const list = useMemo(() => {
    if (!meta) return []
    const s = q.trim().toLowerCase()
    if (!s) return meta.sections
    const n = Number(s)
    return meta.sections.filter(([id, title, a, z]) => title.toLowerCase().includes(s) || String(id) === s || (n > 0 && n >= a && n <= z))
  }, [meta, q])

  if (!meta || !info) return <Empty icon="📚" title="Collection not found" action={<Link to="/hadith" className="text-brand underline">Back to Hadith</Link>} />

  const num = Number(q.trim())
  const jump = num > 0 ? sectionOf(book, num) : null
  const resume = lastRead[book]

  return (
    <div className="pb-8">
      <PageHeader title={info.name} subtitle={`${info.author} · ${meta.count.toLocaleString()} hadith`} back="/hadith" />
      <div className="arabic mb-3 text-center text-2xl text-brand">{info.arabic}</div>
      <p className="mb-4 text-sm text-muted">{info.desc}</p>

      {resume != null && meta.sections.some(([id]) => id === resume) && (
        <Link to={`/hadith/${book}/${resume}`} onClick={() => play('tap')} className="mb-4 flex items-center justify-between rounded-2xl bg-brand-soft p-3 text-brand">
          <span className="text-sm font-semibold">Continue: {meta.sections.find(([id]) => id === resume)?.[1]}</span>
          <ChevronRight size={18} />
        </Link>
      )}

      <div className="relative mb-2">
        <Search className="pointer-events-none absolute left-3 top-3 text-muted" size={18} />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chapters or type a hadith number" className="pl-10" />
      </div>
      {jump != null && (
        <Button variant="secondary" size="sm" className="mb-3" onClick={() => nav(`/hadith/${book}/${jump}?h=${num}`)}>
          <Hash size={14} /> Go to hadith {num}
        </Button>
      )}

      {list.length === 0 ? (
        <Empty icon="🔎" title="No chapters match" desc="Try another word, or a hadith number." />
      ) : (
        <ol className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          {list.map(([id, title, a, z]) => (
            <li key={id}>
              <Link to={`/hadith/${book}/${id}`} onClick={() => play('tap')} className="flex items-center gap-3 px-4 py-3 transition hover:bg-surface-2">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-sm font-bold text-brand">{id}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold leading-snug">{title}</span>
                  <span className="text-xs text-muted">Hadith {a}{z !== a ? `–${z}` : ''}</span>
                </span>
                <Pill tone="muted">{Math.max(1, Math.floor(z - a + 1))}</Pill>
                <ChevronRight size={18} className="text-muted" />
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
