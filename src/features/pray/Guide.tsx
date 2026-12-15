import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, ChevronLeft, ChevronRight, Pause, Play, Repeat, Volume2 } from 'lucide-react'
import { MADHABS, PRAYERS, guideById, prayAlong, type Dhikr, type Madhab, type Step } from '../../data/salah'
import { getChapterVerses } from '../../lib/quran/api'
import { pause, playChapter, playClip, stop, usePlayer } from '../../lib/audio/player'
import { AyahText } from '../../components/AyahText'
import { Button, Card, Empty, PageHeader, Pill, Progress, Segmented, Toggle, cx } from '../../components/ui'
import { useProfileState } from '../../lib/useProfileState'
import { useActiveProfile } from '../../stores/auth'
import { feedback, play } from '../../lib/sound'
import { track } from '../../lib/track'
import { toast } from '../../components/toast'
import { Figure } from './Figure'
import { getHisnChapter, hisnCore, takbirFrom, useHisn } from './hisn'

type MadhabSel = 'all' | Madhab

export default function Guide() {
  const { guide = '' } = useParams()
  const g = guideById(guide)
  const [sp, setSp] = useSearchParams()
  const profileKid = useActiveProfile()?.ageBand === 'kid'
  const [kids, setKids] = useState(profileKid)
  const [madhab, setMadhab] = useProfileState<MadhabSel>('madhabNotes', 'all')
  const [done, setDone] = useProfileState<string[]>('guidesDone', [])
  const mode = g?.prayAlong && sp.get('mode') === 'along' ? 'along' : 'steps'
  if (!g) return <Empty icon="🤲" title="Guide not found" action={<Link to="/pray" className="font-semibold text-brand">All guides</Link>} />

  const complete = () => {
    if (!done.includes(g.id)) {
      setDone([...done, g.id])
      void track({ type: 'lesson', xp: 15, minutes: 5, label: g.title })
    }
    feedback('complete', [20, 40, 20])
    toast(`${g.title}: done! May Allah accept it from you.`, 'ok')
  }

  return (
    <div className="pb-8">
      <PageHeader title={<span>{g.emoji} {g.title}</span>} subtitle={g.desc} back="/pray" />
      {g.prayAlong && (
        <Segmented value={mode} onChange={(v) => setSp(v === 'along' ? { mode: 'along' } : {})} className="mb-4"
          options={[{ value: 'steps', label: '📖 Step by step' }, { value: 'along', label: '▶️ Pray along' }]} />
      )}
      <Card className="mb-4">
        <Toggle checked={kids} onChange={setKids} label="Kids mode" desc="Simpler words and bigger pictures" />
        <div className="mt-2">
          <div className="mb-1 text-xs font-semibold text-muted">Madhab notes</div>
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
            {[{ id: 'all' as const, name: 'All four' }, ...MADHABS].map((m) => (
              <button key={m.id} onClick={() => { play('tap'); setMadhab(m.id) }} className={cx('shrink-0 rounded-full border px-3 py-1 text-xs font-semibold', madhab === m.id ? 'border-transparent bg-brand text-brand-ink' : 'border-line bg-surface text-muted')}>{m.name}</button>
            ))}
          </div>
        </div>
      </Card>

      {mode === 'along' ? <PrayAlong kids={kids} madhab={madhab} /> : (
        <>
          <p className="mb-4 text-sm text-muted">{g.intro}</p>
          <div className="space-y-3">
            {g.steps.map((s, i) => <StepCard key={s.id} s={s} n={i + 1} kids={kids} madhab={madhab} />)}
          </div>
          {g.sources && <p className="mt-4 text-xs text-muted">Sources: {g.sources}</p>}
          <Button size="lg" className="mt-5 w-full" variant={done.includes(g.id) ? 'secondary' : 'primary'} onClick={complete}>
            <Check size={18} /> {done.includes(g.id) ? 'Completed: review again' : 'I\'ve learned this'}
          </Button>
        </>
      )}
    </div>
  )
}

function StepCard({ s, n, kids, madhab }: { s: Step; n: number; kids: boolean; madhab: MadhabSel }) {
  return (
    <Card className="p-3">
      <div className="flex gap-3">
        <div className="relative">
          <Figure posture={s.posture} highlight={s.highlight} size={kids ? 96 : 76} />
          <span className="absolute -left-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-brand text-xs font-bold text-brand-ink">{n}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 className={cx('font-bold leading-tight', kids && 'text-lg')}>{s.title}</h3>
            {s.times && <Pill tone="gold"><Repeat size={11} /> ×{s.times}</Pill>}
          </div>
          <p className={cx('mt-1', kids ? 'text-base' : 'text-sm')}>{kids ? s.kids : s.text}</p>
        </div>
      </div>
      {s.dhikr && <div className="mt-3 space-y-2">{s.dhikr.map((d, i) => <DhikrView key={i} d={d} kids={kids} />)}</div>}
      <MadhabNotes s={s} madhab={madhab} />
    </Card>
  )
}

function MadhabNotes({ s, madhab }: { s: Step; madhab: MadhabSel }) {
  if (!s.madhab) return null
  const rows = MADHABS.filter((m) => s.madhab![m.id] && (madhab === 'all' || madhab === m.id))
  if (!rows.length) return null
  return (
    <div className="mt-3 rounded-xl bg-surface-2 p-2.5">
      <div className="mb-1 text-[11px] font-bold uppercase tracking-wide text-muted">Madhab differences</div>
      {rows.map((m) => <div key={m.id} className="text-xs"><b>{m.name}:</b> {s.madhab![m.id]}</div>)}
    </div>
  )
}

export function DhikrView({ d, kids, compact }: { d: Dhikr; kids?: boolean; compact?: boolean }) {
  if ('hisn' in d) return <HisnView ch={d.hisn} ids={d.ids} kids={kids} compact={compact} />
  if ('quran' in d) return <QuranView ch={d.quran} from={d.from} to={d.to} compact={compact} />
  if ('takbir' in d) return <TakbirView />
  return (
    <div className="rounded-xl border border-line bg-bg p-3">
      <div className="font-semibold italic">{d.say}</div>
      <div className="text-sm text-muted">{d.meaning}</div>
    </div>
  )
}

function TakbirView() {
  const q = useHisn(16)
  const t = takbirFrom(q.data?.items)
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-bg p-3">
      <div className="arabic text-2xl" dir="rtl">{t ?? '…'}</div>
      <div className="min-w-0 flex-1 text-sm"><span className="italic">Allāhu akbar</span> <span className="text-muted">· Allah is the Greatest</span></div>
    </div>
  )
}

function HisnView({ ch, ids, kids, compact }: { ch: number; ids?: number[]; kids?: boolean; compact?: boolean }) {
  const q = useHisn(ch)
  const items = q.data?.items.filter((i) => (ids ? ids.includes(i.ID) : true)).slice(0, ids?.length ?? 1) ?? []
  const p = usePlayer()
  if (q.isLoading) return <div className="h-20 animate-pulse rounded-xl bg-surface-2" />
  if (q.isError) return <div className="rounded-xl bg-danger/10 p-3 text-sm text-danger">Could not load Ḥiṣn al-Muslim chapter {ch}.</div>
  return (
    <>
      {items.map((it) => {
        const on = p.playing && p.mode === 'clip' && p.title === `Ḥiṣn #${it.ID}`
        return (
          <div key={it.ID} className="rounded-xl border border-line bg-bg p-3">
            <div className="flex items-start gap-2">
              <div className={cx('arabic min-w-0 flex-1 leading-loose', compact ? 'text-xl' : kids ? 'text-3xl' : 'text-2xl')} dir="rtl">{hisnCore(it.ARABIC_TEXT)}</div>
              {it.AUDIO && (
                <button onClick={() => (on ? pause() : void playClip(it.AUDIO, `Ḥiṣn #${it.ID}`))} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand" aria-label="Play">
                  {on ? <Pause size={16} /> : <Volume2 size={16} />}
                </button>
              )}
            </div>
            {!compact && <div className="mt-1 text-sm italic text-muted">{hisnCore(it.LANGUAGE_ARABIC_TRANSLATED_TEXT)}</div>}
            <div className={cx('mt-1', compact ? 'text-xs' : 'text-sm')}>{hisnCore(it.TRANSLATED_TEXT)}</div>
            <div className="mt-1 text-[11px] text-muted">Ḥiṣn al-Muslim #{it.ID}{it.REPEAT > 1 && ` · repeat ×${it.REPEAT}`}</div>
          </div>
        )
      })}
    </>
  )
}

function QuranView({ ch, from, to, compact }: { ch: number; from?: number; to?: number; compact?: boolean }) {
  const q = useQuery({ queryKey: ['chapter-verses-plain', ch], queryFn: () => getChapterVerses(ch), staleTime: Infinity })
  const verses = (q.data ?? []).filter((v) => (!from || v.verse_number >= from) && (!to || v.verse_number <= to))
  if (q.isLoading) return <div className="h-24 animate-pulse rounded-xl bg-surface-2" />
  return (
    <div className="rounded-xl border border-line bg-bg p-3">
      <div className={cx('space-y-1', compact && 'max-h-40 overflow-y-auto')}>
        {verses.map((v) => <AyahText key={v.id} verse={v} size={compact ? 22 : 26} wbw={false} />)}
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-[11px] text-muted">Quran {ch}{from ? `:${from}${to && to !== from ? `–${to}` : ''}` : ''}</span>
        <Button size="sm" variant="secondary" onClick={() => void playChapter(ch, { from: from ?? 1, to: to ?? verses.length, title: `Surah ${ch}` })}><Play size={14} /> Listen</Button>
      </div>
    </div>
  )
}

function PrayAlong({ kids, madhab }: { kids: boolean; madhab: MadhabSel }) {
  const [prayer, setPrayer] = useState<(typeof PRAYERS)[number]['id']>('fajr')
  const pr = PRAYERS.find((p) => p.id === prayer)!
  const seq = useMemo(() => prayAlong(pr.rakahs), [pr.rakahs])
  const [i, setI] = useState(0)
  const [running, setRunning] = useState(false)
  const [finished, setFinished] = useState(false)
  const token = useRef(0)
  const qc = useQueryClient()
  const s = seq[Math.min(i, seq.length - 1)]

  useEffect(() => { setI(0); setRunning(false); setFinished(false); stop() }, [prayer])
  useEffect(() => () => { token.current++; stop() }, [])

  useEffect(() => {
    if (!running) return
    const my = ++token.current
    const alive = () => token.current === my
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
    ;(async () => {
      play('reveal')
      await wait(600)
      const main = s.dhikr?.find((d) => !('takbir' in d) && !('say' in d))
      let played = false
      if (main && 'hisn' in main) {
        const ch = await qc.fetchQuery({ queryKey: ['hisn', main.hisn], queryFn: () => getHisnChapter(main.hisn), staleTime: Infinity }).catch(() => null)
        const item = ch?.items.find((x) => (main.ids ? main.ids[0] === x.ID : true))
        if (item?.AUDIO && alive()) { await playClip(item.AUDIO, `Ḥiṣn #${item.ID}`); played = true }
      } else if (main && 'quran' in main) {
        await playChapter(main.quran, { from: main.from ?? 1, to: main.to ?? (main.quran === 1 ? 7 : 4), title: `Surah ${main.quran}` })
        await wait(800)
        while (alive() && usePlayer.getState().playing) await wait(300)
        played = true
      }
      if (!alive()) return
      await wait(played ? 1500 : (s.seconds ?? 5) * 1000)
      if (!alive()) return
      if (i + 1 < seq.length) setI(i + 1)
      else { setRunning(false); setFinished(true); feedback('complete', [20, 40, 20]); void track({ type: 'prayer', xp: 10, minutes: 5, label: `Pray along: ${pr.name}` }) }
    })()
    return () => { token.current++ }
  }, [running, i])

  const go = (d: number) => { stop(); setI((x) => Math.max(0, Math.min(seq.length - 1, x + d))); play('tap') }

  return (
    <div>
      <Segmented value={prayer} onChange={setPrayer} className="mb-4" options={PRAYERS.map((p) => ({ value: p.id, label: p.name }))} />
      <Card className="mb-3 p-0">
        <div className="flex items-center justify-between border-b border-line px-4 py-2">
          <div className="text-sm font-bold">{pr.name} · {pr.rakahs} rakʿahs</div>
          <div className="flex gap-1">
            {Array.from({ length: pr.rakahs }, (_, k) => (
              <span key={k} className={cx('grid h-7 w-7 place-items-center rounded-full text-xs font-bold transition', k + 1 < s.rakah || finished ? 'bg-gold text-black' : k + 1 === s.rakah ? 'bg-brand text-brand-ink scale-110' : 'bg-surface-2 text-muted')}>{k + 1}</span>
            ))}
          </div>
        </div>
        <Progress value={finished ? 1 : i / seq.length} className="rounded-none" />
        {finished ? (
          <div className="animate-pop p-8 text-center">
            <div className="text-6xl">🤲</div>
            <div className="mt-2 text-xl font-extrabold">Prayer complete</div>
            <p className="text-sm text-muted">May Allah accept it from you.</p>
            <Button className="mt-4" onClick={() => { setI(0); setFinished(false) }}>Start again</Button>
          </div>
        ) : (
          <div className="p-4">
            <div className="text-center text-xs font-bold uppercase tracking-wider text-brand">Rakʿah {s.rakah} of {pr.rakahs} · step {i + 1}/{seq.length}</div>
            <div key={i} className="my-2 flex justify-center"><Figure posture={s.posture} size={kids ? 170 : 140} animate /></div>
            <h3 className="text-center text-xl font-extrabold">{s.title}</h3>
            <p className="mx-auto mt-1 max-w-md text-center text-sm text-muted">{kids ? s.kids : s.text}</p>
            {s.dhikr && <div className="mt-3 space-y-2">{s.dhikr.map((d, k) => <DhikrView key={k} d={d} kids={kids} compact />)}</div>}
            <MadhabNotes s={s} madhab={madhab} />
          </div>
        )}
      </Card>
      {!finished && (
        <div className="grid grid-cols-[auto_1fr_auto] gap-2">
          <Button variant="outline" size="lg" onClick={() => go(-1)} aria-label="Previous step"><ChevronLeft /></Button>
          <Button size="lg" variant={running ? 'secondary' : 'primary'} onClick={() => { if (running) { stop(); setRunning(false) } else { feedback('start', 15); setRunning(true) } }}>
            {running ? <><Pause size={18} /> Pause</> : <><Play size={18} /> {i === 0 ? 'Start' : 'Resume'}</>}
          </Button>
          <Button variant="outline" size="lg" onClick={() => go(1)} aria-label="Next step"><ChevronRight /></Button>
        </div>
      )}
      <p className="mt-3 text-center text-xs text-muted">Pray-along is a learning aid. In a real prayer, recite yourself at your own calm pace.</p>
    </div>
  )
}
