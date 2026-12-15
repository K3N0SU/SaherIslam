import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { BookOpen, Check, ExternalLink, PartyPopper } from 'lucide-react'
import { Card, Modal, PageHeader, Pill, Ring, Spinner, cx } from '../../components/ui'
import { feedback, play } from '../../lib/sound'
import { track } from '../../lib/track'
import { today } from '../../lib/firebase/data'
import { useProfileState } from '../../lib/useProfileState'
import { hijri } from '../../lib/prayer/times'
import { FRIDAY, MONTHLY_FAST, SUNNAH_GROUPS, type SunnahGroup, type SunnahItem, type SunnahRef } from '../../data/sunnah'
import { getHadith, sectionOf } from './api'
import { HadithCard } from './HadithCard'

function HadithModal({ r, onClose }: { r: SunnahRef | null; onClose: () => void }) {
  const q = useQuery({
    queryKey: ['hadith-one', r?.book, r?.n],
    enabled: !!r,
    queryFn: async () => {
      const [eng, ara] = await Promise.all([getHadith('eng', r!.book, r!.n), getHadith('ara', r!.book, r!.n).catch(() => null)])
      return { eng, ara }
    },
    staleTime: 864e5,
  })
  const sec = r ? sectionOf(r.book, r.n) : null
  return (
    <Modal open={!!r} onClose={onClose} title={r?.label} wide>
      {q.isLoading ? <Spinner label="Fetching hadith" /> : q.data?.eng && r ? (
        <>
          <HadithCard book={r.book} eng={q.data.eng} ara={q.data.ara} compact />
          {sec != null && (
            <Link to={`/hadith/${r.book}/${sec}?h=${r.n}`} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand">
              Open in the collection <ExternalLink size={14} />
            </Link>
          )}
        </>
      ) : <p className="py-6 text-center text-sm text-muted">Could not load this hadith. Check your connection.</p>}
    </Modal>
  )
}

export default function Sunnah() {
  const date = today()
  const now = new Date()
  const dow = now.getDay()
  const h = hijri(now)
  const [done, setDone] = useProfileState<string[]>('sunnah-' + date, [])
  const [open, setOpen] = useState<SunnahRef | null>(null)

  const isFriday = dow === 5
  const groups: SunnahGroup[] = [
    ...(isFriday ? [FRIDAY] : []),
    ...SUNNAH_GROUPS.map((g) =>
      g.id === 'fasting'
        ? { ...g, items: [...(g.days?.includes(dow) ? g.items : []), ...(h.day >= 13 && h.day <= 15 ? [MONTHLY_FAST] : [])] }
        : g,
    ).filter((g) => g.items.length),
  ]
  const all = groups.flatMap((g) => g.items)
  const count = all.filter((i) => done.includes(i.id)).length
  const pct = all.length ? count / all.length : 0

  const toggle = (it: SunnahItem) => {
    const on = !done.includes(it.id)
    setDone((p) => (on ? [...p, it.id] : p.filter((x) => x !== it.id)))
    if (!on) { play('tap'); return }
    if (count + 1 === all.length) {
      feedback('complete', [20, 50, 20, 50, 40])
      void track({ type: 'hadith', xp: 25, label: 'All sunnahs of the day' })
    } else {
      feedback('correct', 12)
      void track({ type: 'hadith', xp: 3, label: `Sunnah: ${it.title}` }, { celebrate: true })
    }
  }

  return (
    <div className="pb-10">
      <PageHeader title="Daily Sunnah" subtitle="Small habits from the Prophet’s ﷺ day, with their sources" back="/hadith" />

      <Card className="mb-5 flex items-center gap-4 bg-gradient-to-br from-brand-soft to-surface">
        <Ring value={pct} size={76} stroke={8}>{count}/{all.length}</Ring>
        <div className="min-w-0 flex-1">
          <div className="text-lg font-extrabold">{pct >= 1 ? 'MashaAllah, all done!' : pct >= 0.5 ? 'Great going!' : 'Revive a sunnah today'}</div>
          <p className="text-sm text-muted">{now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })} · {h.day} {h.monthName.en}</p>
          {pct >= 1 && <Pill tone="gold" className="mt-1"><PartyPopper size={12} /> +25 XP bonus earned</Pill>}
        </div>
      </Card>

      {isFriday && (
        <div className="mb-5 overflow-hidden rounded-3xl bg-gradient-to-br from-amber-400 to-amber-600 p-5 text-black shadow-lg">
          <div className="text-sm font-bold uppercase tracking-wide opacity-75">Jumu‘ah Mubarak</div>
          <div className="text-xl font-extrabold">It’s Friday, the best day of the week</div>
          <p className="mt-1 text-sm opacity-80">Friday has its own sunnahs, listed first below. Don’t miss the hour of response.</p>
        </div>
      )}

      {groups.map((g) => {
        const gd = g.items.filter((i) => done.includes(i.id)).length
        return (
          <section key={g.id} className="mb-6">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold"><span>{g.emoji}</span>{g.title}</h2>
              <Pill tone={gd === g.items.length ? 'brand' : 'muted'}>{gd}/{g.items.length}</Pill>
            </div>
            <div className={cx('space-y-2', g.id === 'friday' && 'rounded-2xl ring-2 ring-gold/50 p-1')}>
              {g.items.map((it) => {
                const on = done.includes(it.id)
                return (
                  <div key={it.id} className={cx('flex items-start gap-3 rounded-2xl border p-3 transition', on ? 'border-brand/40 bg-brand-soft/60' : 'border-line bg-surface')}>
                    <button
                      onClick={() => toggle(it)}
                      aria-label={on ? 'Mark not done' : 'Mark done'}
                      className={cx('mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border-2 text-lg transition active:scale-90', on ? 'animate-pop border-brand bg-brand text-brand-ink' : 'border-line bg-surface-2')}
                    >
                      {on ? <Check size={18} strokeWidth={3} /> : it.emoji}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className={cx('font-semibold leading-snug', on && 'text-brand')}>{it.title}</div>
                      <p className="text-sm text-muted">{it.desc}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <button onClick={() => { play('flip'); setOpen(it.ref) }} className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-xs font-semibold text-ink hover:bg-line">
                          <BookOpen size={12} /> {it.ref.label}
                        </button>
                        {it.link && <Link to={it.link.to} onClick={() => play('tap')} className="text-xs font-semibold text-brand hover:underline">{it.link.label} →</Link>}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}

      <p className="text-center text-xs text-muted">References use the hadith-api numbering; tap any reference to read the full narration with its grading.</p>
      <HadithModal r={open} onClose={() => setOpen(null)} />
    </div>
  )
}
