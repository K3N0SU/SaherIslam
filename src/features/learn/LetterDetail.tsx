import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { AlertTriangle, Check, ChevronLeft, ChevronRight, Ear, Mic, Play, Snail, Volume2 } from 'lucide-react'
import { GROUPS, LETTERS, MINIMAL_PAIRS, SIFAT, formsOf, letterById, pointById, type Letter, type MinimalPair, type Sifah } from '../../data/letters'
import { Button, Card, Empty, PageHeader, Pill, Section, cx } from '../../components/ui'
import { useProfileState } from '../../lib/useProfileState'
import { feedback, play } from '../../lib/sound'
import { track } from '../../lib/track'
import { toast } from '../../components/toast'
import { MouthDiagram } from './MouthDiagram'
import { QuranWord, playRef, refKey, soft, useVerse, wordAt } from './shared'

export default function LetterDetail() {
  const { id = '' } = useParams()
  const l = letterById(id)
  const nav = useNavigate()
  const [learned, setLearned] = useProfileState<string[]>('lettersLearned', [])
  if (!l) return <Empty icon="🔤" title="Letter not found" action={<Link className="font-semibold text-brand" to="/learn/letters">All letters</Link>} />
  const i = LETTERS.indexOf(l)
  const prev = LETTERS[i - 1]
  const next = LETTERS[i + 1]
  const g = GROUPS[l.group]
  const pt = pointById(l.point)
  const done = learned.includes(l.id)
  const pairs = MINIMAL_PAIRS.filter((p) => p.a === l.id || p.b === l.id)

  const markLearned = () => {
    if (done) return
    setLearned((s) => [...new Set([...s, l.id])])
    feedback('complete', [20, 40, 20])
    void track({ type: 'lesson', xp: 10, minutes: 3, label: `Letter ${l.name}` })
    toast(`${l.name} learned! ${learned.length + 1}/${LETTERS.length}`, 'ok')
  }

  return (
    <div className="pb-8">
      <PageHeader
        title={l.name}
        subtitle={`${g.name} · ${pt.name}`}
        back="/learn/letters"
        right={
          <div className="flex gap-1">
            <button disabled={!prev} onClick={() => prev && nav(`/learn/letters/${prev.id}`)} className="rounded-xl p-2 hover:bg-surface-2 disabled:opacity-30" aria-label="Previous letter"><ChevronLeft /></button>
            <button disabled={!next} onClick={() => next && nav(`/learn/letters/${next.id}`)} className="rounded-xl p-2 hover:bg-surface-2 disabled:opacity-30" aria-label="Next letter"><ChevronRight /></button>
          </div>
        }
      />

      <div className="relative mb-5 overflow-hidden rounded-3xl border border-line p-5" style={{ background: `linear-gradient(135deg, ${soft(g.color, 22)}, ${soft(g.color, 4)})` }}>
        <div className="flex items-center gap-5">
          <button
            onClick={() => { play('tap'); void playRef(l.examples[0], 1, l.name) }}
            className="arabic grid h-32 w-32 shrink-0 animate-pop place-items-center rounded-3xl bg-surface text-[88px] leading-none shadow-lg transition active:scale-95"
            style={{ color: g.color }}
            aria-label={`Hear ${l.name} in a word`}
          >
            {l.char}
          </button>
          <div className="min-w-0">
            <div className="arabic text-2xl" dir="rtl">{l.nameAr}</div>
            <div className="mt-1 text-lg font-bold">/{l.translit}/</div>
            <div className="text-sm text-muted">{l.sound}</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="rounded-full px-2.5 py-0.5 text-xs font-bold text-white" style={{ background: g.color }}>{g.emoji} {g.arabic}</span>
              <Pill tone={l.weight === 'heavy' ? 'gold' : l.weight === 'light' ? 'brand' : 'muted'}>
                {l.weight === 'heavy' ? '▲ Heavy' : l.weight === 'light' ? 'Light' : 'Heavy or light'}
              </Pill>
            </div>
          </div>
        </div>
        {l.nameAudio && (
          <button onClick={() => { play('tap'); void playRef(l.nameAudio!, 1, l.nameAudio!.note) }} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-surface/80 px-3 py-2 text-xs font-semibold backdrop-blur">
            <Volume2 size={14} className="text-brand" /> Hear the qari say its name: {l.nameAudio.note} ({l.nameAudio.ch}:{l.nameAudio.v})
          </button>
        )}
      </div>

      <Section title="Listen in the Quran">
        <div className="space-y-2">
          {l.examples.map((r, k) => <QuranWord key={k} r={r} big={k === 0} />)}
        </div>
        <p className="mt-2 text-xs text-muted">Word-by-word recitation from Quran.com. Use 🐌 to hear it at 0.6× speed.</p>
      </Section>

      <Section title="Where it comes from">
        <Card className="grid gap-4 sm:grid-cols-[1fr_1.1fr]">
          <MouthDiagram active={[l.point]} highlightJawf={l.point === 'jawf'} className="mx-auto max-w-[300px]" />
          <div>
            <div className="text-xs font-bold uppercase tracking-wide" style={{ color: g.color }}>Makhraj {pt.n} of 17</div>
            <div className="mt-0.5 text-lg font-bold">{pt.name}</div>
            <div className="arabic text-lg text-muted" dir="rtl">{pt.arabic}</div>
            <p className="mt-2 text-sm">{pt.desc}</p>
            <p className="mt-2 text-sm text-muted">{g.desc}</p>
            <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-muted">
              Same point:
              {pt.letters.split('').map((c) => {
                const o = LETTERS.find((x) => x.char === c && x.point === pt.id) ?? LETTERS.find((x) => x.char === c)
                return o ? <Link key={c} to={`/learn/letters/${o.id}`} className={cx('arabic rounded-lg px-2 py-0.5 text-lg', o.id === l.id ? 'bg-brand text-brand-ink' : 'bg-surface-2 text-ink')}>{c}</Link> : null
              })}
            </div>
            <Link to="/learn/makharij" className="mt-3 inline-block text-xs font-semibold text-brand">Explore the full makharij map →</Link>
          </div>
        </Card>
      </Section>

      <Section title="How to pronounce it">
        <ol className="space-y-2">
          {l.technique.map((s, k) => (
            <li key={k} className="flex gap-3 rounded-2xl border border-line bg-surface p-3">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold text-white" style={{ background: g.color }}>{k + 1}</span>
              <span className="text-sm leading-relaxed">{s}</span>
            </li>
          ))}
        </ol>
        {l.weightNote && (
          <Card className="mt-3 border-gold/40 bg-gold-soft/40 text-sm"><span className="font-bold">Heavy or light? </span>{l.weightNote}</Card>
        )}
        <p className="mt-2 text-xs text-muted">Articulation points and attributes follow al-Muqaddimah al-Jazariyyah (Ibn al-Jazarī).</p>
      </Section>

      <Section title="Attributes (ṣifāt)">
        <SifatChips sifat={l.sifat} />
      </Section>

      {l.mistakes.length > 0 && (
        <Section title="Common mistakes">
          <div className="space-y-2">
            {l.mistakes.map((m, k) => (
              <div key={k} className="flex gap-3 rounded-2xl border border-line bg-surface p-3">
                <AlertTriangle size={18} className="mt-0.5 shrink-0 text-gold" />
                <div className="text-sm"><span className="font-semibold">{m.lang}: </span>{m.text}</div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {pairs.length > 0 && (
        <Section title="Train your ear">
          <div className="space-y-3">{pairs.map((p) => <PairDrill key={p.a + p.b} pair={p} />)}</div>
        </Section>
      )}

      {l.similar.length > 0 && (
        <Section title="Don't confuse with">
          <div className="flex flex-wrap gap-2">
            {l.similar.map((sid) => {
              const s = letterById(sid)!
              return (
                <Link key={sid} to={`/learn/letters/${sid}`} className="flex items-center gap-2 rounded-2xl border border-line bg-surface px-3 py-2 hover:bg-surface-2">
                  <span className="arabic text-3xl" style={{ color: GROUPS[s.group].color }}>{s.char}</span>
                  <span className="text-xs"><span className="block font-semibold">{s.name}</span><span className="text-muted">{GROUPS[s.group].name}</span></span>
                </Link>
              )
            })}
          </div>
        </Section>
      )}

      <Section title="Letter forms">
        <FormsInWord l={l} />
      </Section>

      <div className="sticky bottom-20 z-10 mt-6 grid grid-cols-2 gap-2 rounded-2xl border border-line bg-surface/90 p-2 shadow-lg backdrop-blur md:bottom-4">
        <Button variant="outline" onClick={() => nav(`/recite/${l.examples[0].ch}?from=${l.examples[0].v}`)}><Mic size={18} /> Practice saying it</Button>
        <Button variant={done ? 'secondary' : 'primary'} onClick={markLearned}>{done ? <><Check size={18} /> Learned</> : 'I\'ve got it ✓'}</Button>
      </div>
    </div>
  )
}

export function SifatChips({ sifat }: { sifat: Sifah[] }) {
  const [open, setOpen] = useState<Sifah | null>(null)
  const info = open ? SIFAT[open] : null
  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {sifat.map((s) => {
          const x = SIFAT[s]
          return (
            <button
              key={s}
              title={x.meaning}
              onClick={() => { play('tap'); setOpen(open === s ? null : s) }}
              className={cx('rounded-full border px-3 py-1 text-xs font-semibold transition', open === s ? 'border-brand bg-brand text-brand-ink' : x.strong ? 'border-gold/40 bg-gold-soft text-gold' : 'border-line bg-surface-2 text-ink')}
            >
              {x.name.split(' (')[0]} <span className="arabic">{x.arabic}</span>
            </button>
          )
        })}
      </div>
      {info && (
        <Card className="mt-2 animate-pop text-sm">
          <div className="font-bold">{info.name} <span className="arabic text-muted">{info.arabic}</span></div>
          <p className="mt-1">{info.meaning}</p>
          <div className="mt-2 text-xs text-muted">
            Letters: <span className="arabic text-base text-ink" dir="rtl">{info.letters.split('').join(' ')}</span>
            {info.mnemonic && <> · Memory phrase: <span className="arabic text-base text-ink">{info.mnemonic}</span></>}
          </div>
          <div className="mt-1 text-xs text-muted">{info.strong ? 'A strong attribute' : 'A weak attribute'}{info.opposite && ` · opposite of ${SIFAT[info.opposite].name.split(' (')[0]}`}</div>
        </Card>
      )}
      <p className="mt-2 text-xs text-muted">Gold chips are strong attributes. Tap any chip for its meaning.</p>
    </div>
  )
}

function PairDrill({ pair }: { pair: MinimalPair }) {
  const a = letterById(pair.a)!
  const b = letterById(pair.b)!
  const [target, setTarget] = useState<Letter | null>(null)
  const [answer, setAnswer] = useState<string | null>(null)
  const [score, setScore] = useState({ ok: 0, n: 0 })
  const ask = async (rate = 1) => {
    const t = target && !answer ? target : Math.random() < 0.5 ? a : b
    setTarget(t)
    setAnswer(null)
    await playRef(t.examples[0], rate, 'Which letter?')
  }
  const choose = (x: Letter) => {
    if (!target || answer) return
    setAnswer(x.id)
    const ok = x.id === target.id
    feedback(ok ? 'correct' : 'wrong', ok ? 12 : [30, 40, 30])
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), n: s.n + 1 }))
    if (ok && (score.ok + 1) % 5 === 0) void track({ type: 'quiz', xp: 5, minutes: 1, label: `Listening ${a.name}/${b.name}` })
  }
  return (
    <Card>
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold"><Ear size={18} className="text-brand" /> Listen and choose: <span className="arabic text-xl">{a.char}</span> or <span className="arabic text-xl">{b.char}</span>?</div>
        {score.n > 0 && <Pill tone="muted">{score.ok}/{score.n}</Pill>}
      </div>
      <div className="flex items-center gap-2">
        <Button size="sm" onClick={() => void ask(1)}><Play size={14} /> {target && !answer ? 'Replay' : 'Play a word'}</Button>
        {target && !answer && <Button size="sm" variant="secondary" onClick={() => void ask(0.6)}><Snail size={14} /> Slow</Button>}
        <div className="ml-auto flex gap-2">
          {[a, b].map((x) => (
            <button
              key={x.id}
              disabled={!target || !!answer}
              onClick={() => choose(x)}
              className={cx('arabic h-14 w-14 rounded-2xl border-2 text-3xl transition disabled:opacity-60',
                answer && target?.id === x.id ? 'border-ok bg-ok/15 opacity-100' : answer === x.id ? 'border-danger bg-danger/10' : 'border-line bg-surface hover:bg-surface-2')}
            >{x.char}</button>
          ))}
        </div>
      </div>
      {answer && target && (
        <div className="mt-3 animate-pop text-sm">
          <span className={answer === target.id ? 'font-bold text-ok' : 'font-bold text-danger'}>{answer === target.id ? 'Correct!' : `It was ${target.name}.`}</span>{' '}
          <span className="text-muted">{pair.tip}</span>
        </div>
      )}
    </Card>
  )
}

const HAMZA_SEATS = 'ءأإؤئٔ'
function FormsInWord({ l }: { l: Letter }) {
  const f = formsOf(l)
  const r = l.examples[0]
  const q = useVerse(refKey(r))
  const w = wordAt(q.data, r.pos)
  const g = GROUPS[l.group]
  const isTarget = (ch: string) => (l.id === 'hamzah' ? HAMZA_SEATS.includes(ch) : l.id === 'alif' ? ch === 'ا' || ch === 'ٰ' : ch === l.char)
  return (
    <Card>
      <div dir="rtl" className="grid grid-cols-4 gap-2 text-center">
        {([['Alone', f.isolated], ['Start', f.initial], ['Middle', f.medial], ['End', f.final]] as const).map(([k, v]) => (
          <div key={k} className="rounded-xl bg-surface-2 py-2">
            <div className="arabic text-4xl leading-[1.6]" style={{ color: g.color }}>{v}</div>
            <div className="text-[11px] font-semibold text-muted" dir="ltr">{k}</div>
          </div>
        ))}
      </div>
      {!l.connects && <p className="mt-2 text-xs text-muted">{l.name} never joins to the letter after it, so its start form looks like its alone form.</p>}
      {w && (
        <div className="mt-3 text-center">
          <div className="text-xs text-muted">Spot {l.name} in {r.ch}:{r.v}</div>
          <div className="quran text-4xl leading-[2]">
            {[...w.text_uthmani].map((ch, k) => <span key={k} style={isTarget(ch) ? { color: g.color } : undefined}>{ch}</span>)}
          </div>
        </div>
      )}
    </Card>
  )
}
