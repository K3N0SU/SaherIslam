import { useEffect, useMemo, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams, useSearchParams } from 'react-router'
import { CheckCircle2, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { Button, Empty, Input, PageHeader, Segmented, Spinner } from '../../components/ui'
import { feedback } from '../../lib/sound'
import { track } from '../../lib/track'
import { useProfileState } from '../../lib/useProfileState'
import { bookInfo, bookMeta, getSection, gradeTone, type Hadith } from './api'
import { HadithCard } from './HadithCard'

const PAGE = 15
type GradeFilter = 'all' | 'sahih' | 'hasan' | 'daif'

export default function HadithSection() {
  const { book = '', section = '' } = useParams()
  const [sp] = useSearchParams()
  const target = Number(sp.get('h')) || null
  const info = bookInfo(book)
  const meta = bookMeta(book)
  const secIdx = meta?.sections.findIndex(([id]) => String(id) === section) ?? -1
  const sec = meta && secIdx >= 0 ? meta.sections[secIdx] : null
  const [q, setQ] = useState('')
  const [grade, setGrade] = useState<GradeFilter>('all')
  const [limit, setLimit] = useState(PAGE)
  const [done, setDone] = useState(false)
  const [, setLast] = useProfileState<Record<string, number>>('hadithLastSection', {})
  const scrolled = useRef(false)

  const data = useQuery({
    queryKey: ['hadith-section', book, section],
    queryFn: async () => {
      const [eng, ara] = await Promise.all([getSection('eng', book, section), getSection('ara', book, section).catch(() => null)])
      const araMap = new Map<number, Hadith>((ara?.hadiths ?? []).map((h) => [h.hadithnumber, h]))
      return eng.hadiths.filter((h) => h.text?.trim()).map((h) => ({ eng: h, ara: araMap.get(h.hadithnumber) ?? null }))
    },
    staleTime: 36e5,
    enabled: !!sec,
  })

  useEffect(() => {
    if (sec) setLast((p) => ({ ...p, [book]: sec[0] }))
    setLimit(PAGE); setDone(false); scrolled.current = false
  }, [book, section])

  const items = useMemo(() => {
    let list = data.data ?? []
    const s = q.trim().toLowerCase()
    if (s) list = list.filter((x) => x.eng.text.toLowerCase().includes(s) || String(x.eng.hadithnumber) === s || x.ara?.text.includes(q.trim()))
    if (grade !== 'all' && !info?.sahihCollection) list = list.filter((x) => x.eng.grades.some((g) => gradeTone(g.grade) === grade))
    return list
  }, [data.data, q, grade, info])

  useEffect(() => {
    if (!target || !data.data || scrolled.current) return
    const i = items.findIndex((x) => x.eng.hadithnumber === target)
    if (i < 0) return
    if (i >= limit) { setLimit(i + PAGE); return }
    scrolled.current = true
    requestAnimationFrame(() => document.getElementById(`h-${target}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
  }, [target, data.data, items, limit])

  if (!info || !meta || !sec) return <Empty icon="📚" title="Section not found" action={<Link to="/hadith" className="text-brand underline">Back to Hadith</Link>} />

  const prev = meta.sections[secIdx - 1]
  const next = meta.sections[secIdx + 1]
  const shown = items.slice(0, limit)

  const markRead = () => {
    setDone(true)
    feedback('complete', [15, 40, 15])
    void track({ type: 'hadith', count: shown.length, xp: Math.min(30, 3 + shown.length), minutes: Math.ceil(shown.length / 3), label: `${info.short}: ${sec[1]}` })
  }

  return (
    <div className="pb-10">
      <PageHeader title={sec[1]} subtitle={`${info.name} · Book ${sec[0]} · Hadith ${sec[2]}–${sec[3]}`} back={`/hadith/${book}`} />

      <div className="sticky top-0 z-10 -mx-1 mb-4 space-y-2 bg-bg/90 px-1 py-2 backdrop-blur">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 text-muted" size={18} />
          <Input value={q} onChange={(e) => { setQ(e.target.value); setLimit(PAGE) }} placeholder="Search in this section (English, Arabic or number)" className="pl-10" />
        </div>
        {!info.sahihCollection && (
          <Segmented<GradeFilter> value={grade} onChange={(v) => { setGrade(v); setLimit(PAGE) }}
            options={[{ value: 'all', label: 'All' }, { value: 'sahih', label: 'Sahih' }, { value: 'hasan', label: 'Hasan' }, { value: 'daif', label: "Da'if" }]} />
        )}
      </div>

      {data.isLoading ? <Spinner label="Loading hadith" /> : data.isError ? (
        <Empty icon="⚠️" title="Could not load this section" desc="Check your connection and try again." action={<Button size="sm" onClick={() => data.refetch()}>Retry</Button>} />
      ) : items.length === 0 ? (
        <Empty icon="🔎" title="Nothing matches" desc="Try a different word or grade filter." />
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-muted">{items.length} hadith{items.length === 1 ? '' : 's'}{q || grade !== 'all' ? ' match' : ''}</p>
          {shown.map(({ eng, ara }) => (
            <div key={eng.hadithnumber} id={`h-${eng.hadithnumber}`} className="scroll-mt-32">
              <HadithCard book={book} eng={eng} ara={ara} highlight={eng.hadithnumber === target} />
            </div>
          ))}
          {limit < items.length && (
            <Button variant="outline" className="w-full" onClick={() => setLimit((l) => l + PAGE)}>Show more ({items.length - limit} left)</Button>
          )}
          <Button variant={done ? 'secondary' : 'primary'} className="w-full" disabled={done} onClick={markRead}>
            <CheckCircle2 size={18} /> {done ? 'Marked as read' : `I read these ${shown.length}`}
          </Button>
        </div>
      )}

      <div className="mt-6 flex gap-2">
        {prev && <Link to={`/hadith/${book}/${prev[0]}`} className="flex flex-1 items-center gap-1 rounded-2xl border border-line bg-surface p-3 text-sm hover:bg-surface-2"><ChevronLeft size={16} /> <span className="line-clamp-1">{prev[1]}</span></Link>}
        {next && <Link to={`/hadith/${book}/${next[0]}`} className="flex flex-1 items-center justify-end gap-1 rounded-2xl border border-line bg-surface p-3 text-right text-sm hover:bg-surface-2"><span className="line-clamp-1">{next[1]}</span> <ChevronRight size={16} /></Link>}
      </div>
    </div>
  )
}
