import { useState } from 'react'
import { Link } from 'react-router'
import { GROUPS, LETTERS, POINTS, SIFAT, type MakhrajGroup, type PointId, type Sifah } from '../../data/letters'
import { Card, PageHeader, Section, Segmented, cx } from '../../components/ui'
import { play } from '../../lib/sound'
import { MouthDiagram } from './MouthDiagram'
import { playRef, soft } from './shared'

const PAIRS: [Sifah, Sifah, Sifah?][] = [['hams', 'jahr'], ['shiddah', 'tawassut', 'rikhwah'], ['istila', 'istifal'], ['itbaq', 'infitah'], ['idhlaq', 'ismat']]
const SINGLES: Sifah[] = ['safir', 'qalqalah', 'leen', 'inhiraf', 'takrir', 'tafashshi', 'istitalah', 'ghunnah']

export default function Makharij() {
  const [sel, setSel] = useState<PointId>('halq-adna')
  const [tab, setTab] = useState<'map' | 'sifat'>('map')
  const p = POINTS.find((x) => x.id === sel)!
  const g = GROUPS[p.group]
  const letters = LETTERS.filter((l) => l.point === sel || (sel === 'jawf' && ['waw', 'ya'].includes(l.id)) || (sel === 'khayshum' && ['noon', 'meem'].includes(l.id)))
  const select = (id: PointId) => { play('tap'); setSel(id) }

  return (
    <div className="pb-6">
      <PageHeader title="Makharij map" subtitle="17 articulation points in 5 areas (al-Jazariyyah)" back="/learn" />
      <Segmented value={tab} onChange={setTab} className="mb-4" options={[{ value: 'map', label: '🗺️ Points' }, { value: 'sifat', label: '✨ Attributes' }]} />

      {tab === 'map' ? (
        <>
          <div className="grid gap-4 md:grid-cols-[1.1fr_1fr]">
            <Card className="p-2">
              <MouthDiagram selected={sel} onSelect={select} showLabels className="mx-auto max-w-[460px]" />
              <p className="px-2 pb-1 text-center text-xs text-muted">Tap a point on the diagram</p>
            </Card>
            <div>
              <Card className="animate-pop" key={sel}>
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-full text-sm font-bold text-white" style={{ background: g.color }}>{p.n}</span>
                  <div className="min-w-0">
                    <div className="font-bold leading-tight">{p.name}</div>
                    <div className="arabic text-sm text-muted" dir="rtl">{p.arabic}</div>
                  </div>
                </div>
                <p className="mt-3 text-sm">{p.desc}</p>
                <div className="mt-3 space-y-2">
                  {letters.map((l) => (
                    <div key={l.id} className="flex items-center gap-3 rounded-xl p-2" style={{ background: soft(g.color, 10) }}>
                      <button onClick={() => { play('tap'); void playRef(l.examples[0], 1, l.name) }} className="arabic grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-surface text-3xl shadow-sm" style={{ color: g.color }} aria-label={`Hear ${l.name}`}>{l.char}</button>
                      <div className="min-w-0 flex-1 text-sm">
                        <div className="font-semibold">{l.name} <span className="font-normal text-muted">/{l.translit}/</span></div>
                        <div className="line-clamp-2 text-xs text-muted">{(sel === 'jawf' ? l.technique.find((t) => /madd/i.test(t)) : sel === 'khayshum' ? l.technique.find((t) => /nose|nasal/i.test(t)) : null) ?? l.technique[0]}</div>
                      </div>
                      <Link to={`/learn/letters/${l.id}`} className="shrink-0 text-xs font-bold text-brand">Learn →</Link>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>

          <Section title="The five areas" className="mt-6">
            <div className="space-y-2">
              {(Object.keys(GROUPS) as MakhrajGroup[]).map((k) => {
                const G = GROUPS[k]
                const pts = POINTS.filter((x) => x.group === k)
                return (
                  <Card key={k} className="p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{G.emoji}</span>
                      <div className="font-bold" style={{ color: G.color }}>{G.name}</div>
                      <span className="arabic text-muted">{G.arabic}</span>
                      <span className="ml-auto text-xs text-muted">{pts.length} point{pts.length > 1 && 's'}</span>
                    </div>
                    <p className="mt-1 text-sm text-muted">{G.desc}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {pts.map((x) => (
                        <button key={x.id} onClick={() => { select(x.id); scrollTo({ top: 0, behavior: 'smooth' }) }} className={cx('rounded-xl border px-2.5 py-1 text-xs font-semibold', sel === x.id ? 'border-transparent text-white' : 'border-line bg-surface-2')} style={sel === x.id ? { background: G.color } : undefined}>
                          {x.n}. <span className="arabic text-base">{x.letters.split('').join(' ')}</span>
                        </button>
                      ))}
                    </div>
                  </Card>
                )
              })}
            </div>
          </Section>
          <Card className="mt-2 text-sm text-muted">
            <b className="text-ink">Tip from the teachers:</b> to find a letter's exact point, put a hamzah with a vowel before it and give it a sukoon: <span className="arabic text-ink">أَبْ، أَتْ، أَغْ</span>. Where the sound stops is its makhraj.
          </Card>
        </>
      ) : <SifatExplainer />}
    </div>
  )
}

function SifatExplainer() {
  const [open, setOpen] = useState<Sifah>('hams')
  const s = SIFAT[open]
  return (
    <>
      <Card className="mb-4 text-sm">
        A makhraj tells you <b>where</b> a letter is made; its <b>ṣifāt</b> (attributes) tell you <b>how</b>: whether breath flows, whether the sound is blocked, whether the tongue rises. Two letters from the same point (like <span className="arabic">ت</span> and <span className="arabic">ط</span>) differ only by their attributes. Every letter takes one side of each of the 5 pairs, plus any single attributes it has.
      </Card>
      <Section title="Five pairs of opposites">
        <div className="space-y-2">
          {PAIRS.map((pair) => (
            <div key={pair[0]} className="flex gap-1.5">
              {pair.filter(Boolean).map((id) => <SChip key={id} id={id!} on={open === id} onClick={() => setOpen(id!)} />)}
            </div>
          ))}
        </div>
      </Section>
      <Section title="Single attributes">
        <div className="flex flex-wrap gap-1.5">{SINGLES.map((id) => <SChip key={id} id={id} on={open === id} onClick={() => setOpen(id)} />)}</div>
      </Section>
      <Card className="animate-pop" key={open}>
        <div className="text-lg font-bold">{s.name}</div>
        <div className="arabic text-xl text-muted" dir="rtl">{s.arabic}</div>
        <p className="mt-2 text-sm">{s.meaning}</p>
        {s.mnemonic && <div className="mt-2 text-sm">Memory phrase: <span className="arabic text-xl">{s.mnemonic}</span></div>}
        <div dir="rtl" className="mt-3 flex flex-wrap gap-1.5">
          {s.letters.split('').map((c) => {
            const l = LETTERS.find((x) => x.char === c) ?? (c === 'أ' ? LETTERS.find((x) => x.id === 'hamzah') : undefined)
            return l ? (
              <Link key={c} to={`/learn/letters/${l.id}`} className="arabic grid h-11 w-11 place-items-center rounded-xl text-2xl" style={{ background: soft(GROUPS[l.group].color, 14), color: GROUPS[l.group].color }}>{c}</Link>
            ) : null
          })}
        </div>
        <div className="mt-3 text-xs text-muted">{s.strong ? 'Strong attribute' : 'Weak attribute'} · Source: al-Muqaddimah al-Jazariyyah</div>
      </Card>
    </>
  )
}

function SChip({ id, on, onClick }: { id: Sifah; on: boolean; onClick: () => void }) {
  const s = SIFAT[id]
  return (
    <button onClick={() => { play('tap'); onClick() }} className={cx('flex-1 rounded-xl border px-2 py-2 text-xs font-semibold transition', on ? 'border-brand bg-brand text-brand-ink' : 'border-line bg-surface hover:bg-surface-2')}>
      {s.name.split(' (')[0]}<span className="arabic block text-sm opacity-80">{s.arabic}</span>
    </button>
  )
}
