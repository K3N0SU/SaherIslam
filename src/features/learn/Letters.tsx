import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Check, Shuffle, Volume2 } from 'lucide-react'
import { CONFUSABLE, GROUPS, HARAKAT, LETTERS, MUQATTAAT, formsOf, type Letter, type MakhrajGroup } from '../../data/letters'
import { Card, PageHeader, Pill, Progress, Section, Segmented, cx } from '../../components/ui'
import { useProfileState } from '../../lib/useProfileState'
import { feedback, play } from '../../lib/sound'
import { track } from '../../lib/track'
import { playRef, pick, shuffle, soft } from './shared'

type Tab = 'alphabet' | 'forms' | 'harakat'
type Weight = 'all' | 'heavy' | 'light'

export default function Letters() {
  const [tab, setTab] = useState<Tab>('alphabet')
  const [learned] = useProfileState<string[]>('lettersLearned', [])
  return (
    <div>
      <PageHeader title="Arabic letters" subtitle="How every letter is made, with real recitation audio" back="/learn" />
      <Card className="mb-4 flex items-center gap-3">
        <div className="text-3xl">🔤</div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold">{learned.length} of {LETTERS.length} letters learned</div>
          <Progress value={learned.length / LETTERS.length} className="mt-1.5" />
        </div>
        <Link to="/learn/makharij" className="rounded-xl bg-brand-soft px-3 py-2 text-xs font-bold text-brand">Makharij map</Link>
      </Card>
      <Segmented value={tab} onChange={setTab} className="mb-4" options={[{ value: 'alphabet', label: 'Alphabet' }, { value: 'forms', label: 'Forms' }, { value: 'harakat', label: 'Harakat' }]} />
      {tab === 'alphabet' && <Alphabet learned={learned} />}
      {tab === 'forms' && <Forms />}
      {tab === 'harakat' && <Harakat />}
    </div>
  )
}

function Alphabet({ learned }: { learned: string[] }) {
  const [group, setGroup] = useState<MakhrajGroup | 'all'>('all')
  const [weight, setWeight] = useState<Weight>('all')
  const [confused, setConfused] = useState(false)
  const list = LETTERS.filter((l) =>
    (group === 'all' || l.group === group) &&
    (weight === 'all' || (weight === 'heavy' ? l.weight !== 'light' : l.weight !== 'heavy')) &&
    (!confused || CONFUSABLE.includes(l.id)),
  )
  return (
    <>
      <div className="no-scrollbar -mx-1 mb-2 flex gap-1.5 overflow-x-auto px-1 pb-1">
        <Chip on={group === 'all'} onClick={() => setGroup('all')}>All</Chip>
        {(Object.keys(GROUPS) as MakhrajGroup[]).map((g) => (
          <Chip key={g} on={group === g} color={GROUPS[g].color} onClick={() => setGroup(g)}>{GROUPS[g].emoji} {GROUPS[g].name}</Chip>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap gap-1.5">
        <Chip on={weight === 'all'} onClick={() => setWeight('all')}>Any weight</Chip>
        <Chip on={weight === 'heavy'} onClick={() => setWeight('heavy')}>Heavy (tafkhīm)</Chip>
        <Chip on={weight === 'light'} onClick={() => setWeight('light')}>Light (tarqīq)</Chip>
        <Chip on={confused} onClick={() => setConfused(!confused)}>⚠️ Commonly confused</Chip>
      </div>
      <div dir="rtl" className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-7">
        {list.map((l) => <LetterTile key={l.id} l={l} done={learned.includes(l.id)} />)}
      </div>
      {list.length === 0 && <p className="py-8 text-center text-sm text-muted">No letters match these filters.</p>}
      <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted">
        {(Object.keys(GROUPS) as MakhrajGroup[]).map((g) => (
          <span key={g} className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full" style={{ background: GROUPS[g].color }} />{GROUPS[g].name}</span>
        ))}
        <span className="inline-flex items-center gap-1"><span className="font-bold">▲</span> heavy</span>
      </div>

      <Section title="Letters spoken by name" className="mt-8">
        <p className="mb-3 text-sm text-muted">Some surahs open with disjoined letters (al-ḥurūf al-muqaṭṭaʿah). The qari reads them by their NAMES, so these are perfect for hearing how each letter's name sounds. Tap to listen.</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {MUQATTAAT.map((m) => (
            <button
              key={`${m.ref.ch}`}
              onClick={() => { play('tap'); void playRef(m.ref, 1, m.names) }}
              className="flex items-center gap-2 rounded-2xl border border-line bg-surface p-3 text-left transition hover:-translate-y-0.5 hover:shadow-md active:scale-[.98]"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand"><Volume2 size={16} /></span>
              <span className="min-w-0">
                <span className="arabic block text-xl leading-tight" dir="rtl">{m.letters}</span>
                <span className="block truncate text-xs text-muted">{m.names} · {m.ref.ch}:{m.ref.v}</span>
              </span>
            </button>
          ))}
        </div>
      </Section>
    </>
  )
}

function LetterTile({ l, done }: { l: Letter; done: boolean }) {
  const g = GROUPS[l.group]
  return (
    <Link
      to={`/learn/letters/${l.id}`}
      onClick={() => play('tap')}
      className="group relative flex aspect-square flex-col items-center justify-center rounded-2xl border-2 transition hover:-translate-y-0.5 hover:shadow-md active:scale-95"
      style={{ borderColor: soft(g.color, 45), background: soft(g.color, 10) }}
    >
      <span className="arabic text-4xl leading-none transition group-hover:scale-110" style={{ color: g.color }}>{l.char}</span>
      <span className="mt-1 text-[11px] font-semibold text-muted" dir="ltr">{l.name}</span>
      {l.weight === 'heavy' && <span className="absolute left-1.5 top-1 text-[10px] font-bold" style={{ color: g.color }}>▲</span>}
      {done && <span className="absolute right-1 top-1 grid h-4 w-4 place-items-center rounded-full bg-ok text-white"><Check size={11} strokeWidth={3} /></span>}
    </Link>
  )
}

function Chip({ on, onClick, children, color }: { on: boolean; onClick: () => void; children: ReactNode; color?: string }) {
  return (
    <button
      onClick={() => { play('tap'); onClick() }}
      className={cx('shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition', on ? 'border-transparent bg-brand text-brand-ink' : 'border-line bg-surface text-muted hover:text-ink')}
      style={on && color ? { background: color, color: '#fff' } : undefined}
    >
      {children}
    </button>
  )
}

function Forms() {
  const [quiz, setQuiz] = useState(false)
  return (
    <>
      <Card className="mb-4 text-sm text-muted">
        Arabic is joined-up writing: most letters change shape depending on where they sit in a word. Six letters (<span className="arabic text-ink">ا د ذ ر ز و</span>) never join to the letter AFTER them, so a word "breaks" after them.
      </Card>
      <div className="mb-3 flex justify-end">
        <button onClick={() => { play('start'); setQuiz(!quiz) }} className="rounded-xl bg-gold-soft px-3 py-2 text-xs font-bold text-gold">{quiz ? 'Show table' : '🎯 Quick quiz'}</button>
      </div>
      {quiz ? <FormsQuiz /> : (
        <div className="overflow-hidden rounded-2xl border border-line">
          <div className="grid grid-cols-5 bg-surface-2 px-2 py-2 text-center text-[11px] font-bold uppercase tracking-wide text-muted">
            <span>Name</span><span>End</span><span>Middle</span><span>Start</span><span>Alone</span>
          </div>
          {LETTERS.map((l, i) => {
            const f = formsOf(l)
            return (
              <Link key={l.id} to={`/learn/letters/${l.id}`} className={cx('grid grid-cols-5 items-center px-2 py-1.5 text-center hover:bg-surface-2', i % 2 === 1 && 'bg-surface')}>
                <span className="text-xs font-semibold">{l.name}{!l.connects && <span className="ml-0.5 text-gold">•</span>}</span>
                {[f.final, f.medial, f.initial, f.isolated].map((x, j) => <span key={j} className="arabic text-2xl" style={{ color: GROUPS[l.group].color }}>{x}</span>)}
              </Link>
            )
          })}
        </div>
      )}
      <p className="mt-2 text-xs text-muted"><span className="text-gold">•</span> does not join to the next letter.</p>
    </>
  )
}

function FormsQuiz() {
  const make = () => {
    const l = pick(LETTERS.filter((x) => x.id !== 'hamzah'))
    const kind = pick(['initial', 'medial', 'final'] as const)
    const opts = shuffle([l, ...shuffle(LETTERS.filter((x) => x.id !== l.id && x.id !== 'hamzah')).slice(0, 3)])
    return { l, kind, opts }
  }
  const [q, setQ] = useState(make)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState({ ok: 0, n: 0 })
  const choose = (id: string) => {
    if (picked) return
    setPicked(id)
    const ok = id === q.l.id
    feedback(ok ? 'correct' : 'wrong', ok ? 12 : [30, 40, 30])
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), n: s.n + 1 }))
    if (score.n + 1 === 10) void track({ type: 'quiz', xp: 5 + score.ok, minutes: 2, label: 'Letter forms quiz' })
    setTimeout(() => { setQ(make()); setPicked(null) }, ok ? 700 : 1400)
  }
  return (
    <Card className="text-center">
      <div className="mb-1 text-xs font-semibold text-muted">Score {score.ok}/{score.n} · which letter is this ({q.kind} form)?</div>
      <div className="arabic my-4 animate-pop text-7xl" key={q.l.id + q.kind}>{formsOf(q.l)[q.kind]}</div>
      <div className="grid grid-cols-2 gap-2">
        {q.opts.map((o) => (
          <button
            key={o.id}
            onClick={() => choose(o.id)}
            className={cx('rounded-xl border-2 p-3 font-semibold transition',
              picked && o.id === q.l.id ? 'border-ok bg-ok/15' : picked === o.id ? 'border-danger bg-danger/10' : 'border-line hover:bg-surface-2')}
          >
            <span className="arabic mr-2 text-xl">{o.char}</span>{o.name}
          </button>
        ))}
      </div>
    </Card>
  )
}

const VOWELS = HARAKAT.filter((h) => h.id !== 'sukun' && h.id !== 'shadda')
const base = (l: Letter) => (l.id === 'alif' ? 'ʾ' : l.translit.split(' ')[0])
const syllable = (l: Letter, sound: string) => `${base(l)}${sound}`

function Harakat() {
  const letters = useMemo(() => LETTERS.filter((l) => l.id !== 'alif'), [])
  const [sel, setSel] = useState<Letter>(letters[1])
  const [practice, setPractice] = useState(false)
  return (
    <>
      <div className="mb-4 grid gap-2 sm:grid-cols-2">
        {HARAKAT.map((h) => (
          <Card key={h.id} className="flex items-center gap-3 p-3">
            <div className="arabic grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-surface-2 text-4xl">{h.id === 'sukun' ? 'بْ' : h.id === 'shadda' ? 'بّ' : `ب${h.mark}`}</div>
            <div className="min-w-0">
              <div className="font-semibold">{h.name} <span className="text-sm text-brand">{h.sound && `"${h.sound}"`}</span></div>
              <div className="text-xs text-muted">{h.desc}</div>
            </div>
          </Card>
        ))}
      </div>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-bold">Syllable builder</h3>
        <button onClick={() => { play('start'); setPractice(!practice) }} className="rounded-xl bg-gold-soft px-3 py-2 text-xs font-bold text-gold">{practice ? 'Builder' : '🎯 Reading drill'}</button>
      </div>
      {practice ? <HarakatDrill letters={letters} /> : (
        <>
          <div dir="rtl" className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto pb-1">
            {letters.map((l) => (
              <button key={l.id} onClick={() => { play('tap'); setSel(l) }} className={cx('arabic h-11 w-11 shrink-0 rounded-xl border text-2xl transition', sel.id === l.id ? 'border-brand bg-brand text-brand-ink' : 'border-line bg-surface')}>{l.char}</button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {VOWELS.map((h) => (
              <Card key={h.id} className="p-3 text-center">
                <div className="arabic text-5xl leading-[1.6]">{sel.char}{h.mark}</div>
                <div className="text-sm font-bold text-brand">{syllable(sel, h.sound)}</div>
                <div className="text-[11px] text-muted">{h.name}</div>
              </Card>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted">Tip: open your {GROUPS[sel.group].name.toLowerCase()} for {sel.name}, then add the vowel. Hear {sel.name} in a real word on its <Link className="font-semibold text-brand" to={`/learn/letters/${sel.id}`}>letter page</Link>.</p>
        </>
      )}
    </>
  )
}

function HarakatDrill({ letters }: { letters: Letter[] }) {
  const make = () => {
    const l = pick(letters)
    const h = pick([...VOWELS])
    const right = syllable(l, h.sound)
    const wrong = new Set<string>()
    while (wrong.size < 3) {
      const alt = Math.random() < 0.5 ? syllable(l, pick([...VOWELS]).sound) : syllable(pick(letters), h.sound)
      if (alt !== right) wrong.add(alt)
    }
    return { text: `${l.char}${h.mark}`, right, opts: shuffle([right, ...wrong]) }
  }
  const [q, setQ] = useState(make)
  const [picked, setPicked] = useState<string | null>(null)
  const [streak, setStreak] = useState(0)
  const choose = (o: string) => {
    if (picked) return
    setPicked(o)
    const ok = o === q.right
    feedback(ok ? 'correct' : 'wrong', ok ? 12 : [30, 40, 30])
    setStreak((s) => (ok ? s + 1 : 0))
    if (ok && (streak + 1) % 10 === 0) { play('streak'); void track({ type: 'lesson', xp: 5, minutes: 2, label: 'Harakat drill' }) }
    setTimeout(() => { setQ(make()); setPicked(null) }, ok ? 600 : 1300)
  }
  return (
    <Card className="text-center">
      <div className="text-xs font-semibold text-muted">How do you read this? {streak > 1 && <Pill tone="gold">🔥 {streak}</Pill>}</div>
      <div key={q.text} className="arabic my-3 animate-pop text-8xl leading-[1.5]">{q.text}</div>
      <div className="grid grid-cols-2 gap-2">
        {q.opts.map((o) => (
          <button key={o} onClick={() => choose(o)} className={cx('rounded-xl border-2 p-3 text-lg font-bold transition',
            picked && o === q.right ? 'border-ok bg-ok/15' : picked === o ? 'border-danger bg-danger/10' : 'border-line hover:bg-surface-2')}>{o}</button>
        ))}
      </div>
      <button onClick={() => { setQ(make()); setPicked(null) }} className="mt-3 inline-flex items-center gap-1 text-xs text-muted"><Shuffle size={12} /> skip</button>
    </Card>
  )
}
