import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { BookOpen, ChevronDown, Crown, Search } from 'lucide-react'
import { Input, PageHeader, Pill, Spinner, cx } from '../../components/ui'
import { play } from '../../lib/sound'
import { track } from '../../lib/track'
import { getVerse, stripHtml } from '../../lib/quran/api'
import { useSettings } from '../../stores/settings'
import { useProfileState } from '../../lib/useProfileState'
import { PROPHETS, type Prophet } from '../../data/prophets'

const refLink = (r: string) => { const [c, v] = r.split(':'); return `/quran/${c}?verse=${v}` }

function VersePreview({ k }: { k: string }) {
  const tid = useSettings((s) => s.translationId)
  const q = useQuery({ queryKey: ['verse', k, tid], queryFn: () => getVerse(k, tid), staleTime: 864e5 })
  if (q.isLoading) return <Spinner />
  if (!q.data) return null
  return (
    <div className="rounded-xl bg-surface-2 p-3">
      <p dir="rtl" className="quran text-2xl leading-[2.2]">{q.data.text_uthmani}</p>
      {q.data.translations?.[0] && <p className="mt-2 text-sm text-muted">{stripHtml(q.data.translations[0].text)}</p>}
      <p className="mt-1 text-xs font-semibold text-brand">Quran {k}</p>
    </div>
  )
}

function ProphetCard({ p, open, onToggle, read }: { p: Prophet; open: boolean; onToggle: () => void; read: boolean }) {
  return (
    <li className="relative pl-12">
      <span className={cx('absolute left-0 top-3 z-[1] grid h-9 w-9 place-items-center rounded-full border-2 text-lg shadow-sm', p.n === 25 ? 'border-gold bg-gold-soft' : read ? 'border-brand bg-brand-soft' : 'border-line bg-surface')}>{p.emoji}</span>
      <div className={cx('rounded-2xl border bg-surface transition', open ? 'border-brand/50 shadow-md' : 'border-line')}>
        <button onClick={onToggle} className="flex w-full items-center gap-3 p-3 text-left">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-muted">{p.n}</span>
              <span className="font-bold">{p.en}</span>
              {p.alt && <span className="text-xs text-muted">({p.alt})</span>}
              {p.ulul && <Pill tone="gold"><Crown size={11} /> Ulul ‘Azm</Pill>}
            </div>
            {p.people && <div className="text-xs text-muted">Sent to {p.people}</div>}
          </div>
          <span className="arabic text-xl text-brand">{p.ar}</span>
          <ChevronDown size={18} className={cx('shrink-0 text-muted transition', open && 'rotate-180')} />
        </button>
        {open && (
          <div className="animate-pop space-y-3 border-t border-line p-3">
            <p className="text-[15px] leading-relaxed">{p.summary}</p>
            <VersePreview k={p.refs[0]} />
            <div>
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Read in the Quran</div>
              <div className="flex flex-wrap gap-2">
                {p.refs.map((r) => (
                  <Link key={r} to={refLink(r)} onClick={() => play('tap')} className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-3 py-1 text-sm font-semibold text-brand">
                    <BookOpen size={13} /> {r}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </li>
  )
}

export default function Prophets() {
  const [open, setOpen] = useState<number | null>(null)
  const [q, setQ] = useState('')
  const [read, setRead] = useProfileState<number[]>('prophetsRead', [])
  const s = q.trim().toLowerCase()
  const list = s ? PROPHETS.filter((p) => `${p.en} ${p.alt ?? ''} ${p.ar}`.toLowerCase().includes(s)) : PROPHETS

  const toggle = (n: number) => {
    const next = open === n ? null : n
    setOpen(next)
    play(next ? 'flip' : 'tap')
    if (next && !read.includes(n)) {
      setRead((r) => [...r, n])
      void track({ type: 'lesson', xp: 5, label: `Prophet ${PROPHETS[n - 1].en}` }, { celebrate: false })
      if (read.length + 1 === PROPHETS.length) { play('complete'); void track({ type: 'lesson', xp: 50, label: 'Learned about all 25 prophets' }) }
    }
  }

  return (
    <div className="pb-10">
      <PageHeader title="Prophets of the Quran" subtitle="The 25 prophets named in the Quran, peace be upon them all" />
      <div className="mb-4 flex items-center gap-3 rounded-2xl bg-gradient-to-br from-brand-soft to-surface p-4">
        <div className="text-3xl">📖</div>
        <div className="flex-1 text-sm">
          <b>{read.length} of 25</b> explored. Allah says He sent messengers to every nation, some whose stories He told and some He did not (Quran <Link to={refLink('40:78')} className="font-semibold text-brand">40:78</Link>).
        </div>
      </div>
      <div className="relative mb-4">
        <Search className="pointer-events-none absolute left-3 top-3 text-muted" size={18} />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name (English or Arabic)" className="pl-10" />
      </div>
      <ol className="relative space-y-3 before:absolute before:bottom-4 before:left-[17px] before:top-4 before:w-0.5 before:bg-line">
        {list.map((p) => <ProphetCard key={p.n} p={p} open={open === p.n} read={read.includes(p.n)} onToggle={() => toggle(p.n)} />)}
      </ol>
      <p className="mt-6 text-xs text-muted">Ulul ‘Azm (“those of firm resolve”, see 46:35 and 33:7) are, in the common scholarly view, Nuh, Ibrahim, Musa, ‘Isa and Muhammad ﷺ.</p>
    </div>
  )
}
