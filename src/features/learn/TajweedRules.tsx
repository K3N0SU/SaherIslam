import { useState } from 'react'
import { Link } from 'react-router'
import { ChevronDown, Palette } from 'lucide-react'
import { RULE_GROUPS, TAJWEED_RULES, type RuleExample, type RuleGroup, type TajweedRuleDoc } from '../../data/coursesTajweed'
import { RULES } from '../../lib/quran/tajweed'
import { AyahText } from '../../components/AyahText'
import { Card, PageHeader, Pill, cx } from '../../components/ui'
import { play } from '../../lib/sound'
import { useProfileState } from '../../lib/useProfileState'
import { track } from '../../lib/track'
import { Shimmer, TajweedFocus, VersePlay, useVerse } from './shared'

export default function TajweedRules() {
  const [group, setGroup] = useState<RuleGroup | 'all'>('all')
  const [open, setOpen] = useState<string | null>('izhar')
  const [seen, setSeen] = useProfileState<string[]>('tajweedRulesSeen', [])
  const list = TAJWEED_RULES.filter((r) => group === 'all' || r.group === group)
  const toggle = (id: string) => {
    play('flip')
    setOpen(open === id ? null : id)
    if (!seen.includes(id)) {
      const next = [...seen, id]
      setSeen(next)
      if (next.length % 5 === 0) void track({ type: 'lesson', xp: 5, minutes: 3, label: 'Tajweed rules' })
    }
  }
  return (
    <div className="pb-6">
      <PageHeader title="Tajweed rules" subtitle={`Riwāyat Ḥafṣ ʿan ʿĀṣim · ${seen.length}/${TAJWEED_RULES.length} studied`} back="/learn" />

      <Card className="mb-4">
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold"><Palette size={16} className="text-brand" /> Colour legend</div>
        <div className="flex flex-wrap gap-x-3 gap-y-1.5">
          {RULES.map((r) => (
            <span key={r.key} className="inline-flex items-center gap-1.5 text-xs"><span className="h-3 w-3 rounded-full" style={{ background: r.color }} />{r.name}</span>
          ))}
        </div>
      </Card>

      <div className="no-scrollbar -mx-1 mb-4 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {[{ id: 'all' as const, name: 'All' }, ...RULE_GROUPS].map((g) => (
          <button key={g.id} onClick={() => { play('tap'); setGroup(g.id) }} className={cx('shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold', group === g.id ? 'border-transparent bg-brand text-brand-ink' : 'border-line bg-surface text-muted')}>{g.name}</button>
        ))}
      </div>

      {RULE_GROUPS.filter((g) => list.some((r) => r.group === g.id)).map((g) => (
        <section key={g.id} className="mb-6">
          <h2 className="text-lg font-bold">{g.name} <span className="arabic text-base font-normal text-muted">{g.arabic}</span></h2>
          <p className="mb-2 text-xs text-muted">{g.desc}</p>
          <div className="space-y-2">
            {list.filter((r) => r.group === g.id).map((r) => <RuleCard key={r.id} r={r} open={open === r.id} onToggle={() => toggle(r.id)} seen={seen.includes(r.id)} />)}
          </div>
        </section>
      ))}

      <Card className="text-center">
        <div className="font-semibold">Test yourself</div>
        <p className="mb-3 text-sm text-muted">Spot the rule in real ayahs in the Quiz Arena.</p>
        <Link to="/learn/quiz" className="inline-block rounded-xl bg-gold px-4 py-2 text-sm font-bold text-black">Play Quiz Arena</Link>
      </Card>
    </div>
  )
}

function RuleCard({ r, open, onToggle, seen }: { r: TajweedRuleDoc; open: boolean; onToggle: () => void; seen: boolean }) {
  const color = r.colorKey ? RULES.find((x) => x.key === r.colorKey)?.color : undefined
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface" style={color ? { borderLeft: `5px solid ${color}` } : undefined}>
      <button onClick={onToggle} className="flex w-full items-center gap-3 p-3 text-left">
        <div className="min-w-0 flex-1">
          <div className="font-semibold leading-tight">{r.name} {seen && <span className="text-xs text-ok">✓</span>}</div>
          <div className="arabic text-sm text-muted" dir="rtl">{r.arabic}</div>
        </div>
        {r.counts && <Pill tone="gold" className="hidden sm:inline-flex">{r.counts}</Pill>}
        <ChevronDown size={18} className={cx('shrink-0 text-muted transition', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="animate-pop border-t border-line p-3">
          <p className="text-sm">{r.definition}</p>
          {r.letters && (
            <div className="mt-2 rounded-xl bg-surface-2 p-2 text-sm"><span className="text-xs font-semibold text-muted">Letters: </span><span className="arabic text-lg" dir="rtl">{r.letters}</span></div>
          )}
          {r.counts && <div className="mt-2 text-sm"><span className="font-semibold">Length: </span>{r.counts}</div>}
          <div className="mt-3 text-xs font-bold uppercase tracking-wide text-muted">How to do it</div>
          <ul className="mt-1 space-y-1">
            {r.how.map((h, i) => <li key={i} className="flex gap-2 text-sm"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: color ?? 'var(--brand)' }} />{h}</li>)}
          </ul>
          <div className="mt-4 text-xs font-bold uppercase tracking-wide text-muted">Live examples</div>
          <div className="mt-1 space-y-2">{r.examples.map((e) => <LiveExample key={e.key} e={e} r={r} />)}</div>
        </div>
      )}
    </div>
  )
}

function LiveExample({ e, r }: { e: RuleExample; r: TajweedRuleDoc }) {
  const q = useVerse(e.key)
  const [full, setFull] = useState(false)
  return (
    <div className="rounded-xl border border-line bg-bg p-3">
      {q.isLoading ? <Shimmer className="h-12" /> : q.data ? (
        full ? <AyahText verse={q.data} tajweed size={28} wbw={false} /> : <TajweedFocus verse={q.data} classes={r.classes} words={e.words} size={28} dim />
      ) : <div className="text-sm text-danger">Could not load {e.key}.</div>}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <VersePlay verseKey={e.key} />
        <button onClick={() => { play('tap'); setFull(!full) }} className="rounded-xl px-2 py-1.5 text-xs font-semibold text-muted hover:bg-surface-2">{full ? 'Focus on rule' : 'All colours'}</button>
        <span className="min-w-0 flex-1 text-right text-xs text-muted" dir="auto">{e.note}</span>
      </div>
    </div>
  )
}
