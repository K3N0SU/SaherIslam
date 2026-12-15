import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, Ear, EyeOff, Eye, Headphones, Loader2, Mic, RotateCcw, Square, Star, Volume2 } from 'lucide-react'
import { Button, Card, PageHeader, Pill, Progress, Segmented, Spinner, cx } from '../../components/ui'
import { AyahText, type WordState } from '../../components/AyahText'
import { toast } from '../../components/toast'
import { getChapterAudio, getChapterVerses, getChapters, stripHtml, wordAudioByKey, type Verse } from '../../lib/quran/api'
import { parseTajweed } from '../../lib/quran/tajweed'
import { playClip, playVerse, stop as stopPlayer } from '../../lib/audio/player'
import { loadModel, startRecording, transcribe, useSpeech, type Recorder } from '../../lib/speech/client'
import { alignWords, type ExpectedWord, type HypWord } from '../../lib/speech/align'
import { analyze, LEVELS, type Report, type WordMeta } from '../../lib/speech/analyze'
import { hasHarakat } from '../../lib/speech/normalize'
import { useActiveProfile } from '../../stores/auth'
import { ReadyLine } from './ReciteHome'
import { useSettings } from '../../stores/settings'
import { feedback, play } from '../../lib/sound'
import { track } from '../../lib/track'
import type { Strictness } from '../../lib/firebase/data'

const API = 'https://api.quran.com/api/v4'
const TEACHER_RECITER = 12

async function imlaeiWords(ch: number) {
  const r = await fetch(`${API}/verses/by_chapter/${ch}?words=true&word_fields=text_imlaei&per_page=300&fields=text_imlaei`)
  const j = (await r.json()) as { verses: { verse_key: string; words: { position: number; char_type_name: string; text_imlaei: string }[] }[] }
  const m = new Map<string, string>()
  for (const v of j.verses) for (const w of v.words) if (w.char_type_name === 'word') m.set(`${v.verse_key}:${w.position}`, w.text_imlaei)
  return m
}

interface Attempt { verseKey: string; report: Report; url: string; heard: string }

export default function Tutor() {
  const ch = Number(useParams().chapter)
  const [sp] = useSearchParams()
  const profile = useActiveProfile()
  const translationId = useSettings((s) => s.translationId)
  const speech = useSpeech()
  const [level, setLevel] = useState<Strictness>(profile?.strictness ?? 'beginner')
  useEffect(() => { if (profile?.strictness) setLevel(profile.strictness) }, [profile?.strictness])

  const { data: chapters } = useQuery({ queryKey: ['chapters'], queryFn: getChapters })
  const chapter = chapters?.find((c) => c.id === ch)
  const { data: verses } = useQuery({ queryKey: ['verses', ch, translationId], queryFn: () => getChapterVerses(ch, translationId) })
  const { data: imlaei } = useQuery({ queryKey: ['imlaei', ch], queryFn: () => imlaeiWords(ch) })
  const { data: timing } = useQuery({ queryKey: ['audio', TEACHER_RECITER, ch], queryFn: () => getChapterAudio(TEACHER_RECITER, ch) })

  const from = Math.max(1, Number(sp.get('from') ?? 1))
  const to = Math.min(chapter?.verses_count ?? 999, Number(sp.get('to') ?? chapter?.verses_count ?? 999))
  const range = useMemo(() => (verses ?? []).filter((v) => v.verse_number >= from && v.verse_number <= to), [verses, from, to])
  const [idx, setIdx] = useState(0)
  const verse: Verse | undefined = range[idx]
  const [hideText, setHideText] = useState(false)
  const [phase, setPhase] = useState<'idle' | 'recording' | 'thinking' | 'done'>('idle')
  const [attempts, setAttempts] = useState<Record<string, Attempt>>({})
  const [lvl, setLvl] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const recRef = useRef<Recorder | null>(null)
  const startRef = useRef(Date.now())
  const tracked = useRef(false)

  useEffect(() => { loadModel() }, [])
  useEffect(() => () => recRef.current?.cancel(), [])

  const meta = useMemo(() => {
    const m: Record<string, WordMeta> = {}
    for (const v of verses ?? []) {
      const tw = v.tajweed ? parseTajweed(v.tajweed) : []
      const words = v.words.filter((w) => w.char_type_name === 'word')
      words.forEach((w, i) => {
        const rules = [...new Set((tw[i] ?? []).map((s) => s.rule).filter(Boolean))] as WordMeta['rules']
        m[`${v.verse_key}:${w.position}`] = { rules }
      })
    }
    for (const t of timing?.verse_timings ?? []) for (const s of t.segments) {
      const k = `${t.verse_key}:${s.word}`
      if (m[k]) m[k].qariMs = s.to - s.from
    }
    return m
  }, [verses, timing])

  const attempt = verse ? attempts[verse.verse_key] : undefined
  const states = useMemo(() => {
    const map = new Map<number, WordState>()
    attempt?.report.verdicts.forEach((v) => {
      const pos = Number(v.key.split(':')[2])
      map.set(pos, v.state === 'ok' ? 'ok' : v.state === 'warn' ? 'warn' : 'err')
    })
    return map
  }, [attempt])

  const record = async () => {
    if (!verse) return
    stopPlayer()
    if (speech.status !== 'ready') loadModel()
    try {
      recRef.current = await startRecording()
      feedback('start', 20)
      setPhase('recording')
      const t = setInterval(() => {
        if (!recRef.current) return clearInterval(t)
        setLvl(recRef.current.level())
        setElapsed(recRef.current.elapsed())
      }, 80)
    } catch {
      toast('Microphone access is needed. Allow it in your browser or phone settings.', 'error')
    }
  }

  const finish = async () => {
    const rec = recRef.current
    recRef.current = null
    if (!rec || !verse) return
    play('stop')
    setPhase('thinking')
    try {
      const { pcm, url } = await rec.stop()
      if (pcm.length < 16000 * 0.4) { setPhase('idle'); return toast("I couldn't hear anything. Try again a little louder.", 'error') }
      const audioSec = pcm.length / 16000
      const res = await transcribe(pcm, true)
      const heard: HypWord[] = res.chunks.length
        ? res.chunks.map((c) => ({ text: c.text.trim(), start: c.timestamp[0], end: c.timestamp[1] ?? undefined })).filter((w) => w.text)
        : res.text.split(/\s+/).filter(Boolean).map((text) => ({ text }))
      const expected: ExpectedWord[] = verse.words.filter((w) => w.char_type_name === 'word').map((w) => {
        const key = `${verse.verse_key}:${w.position}`
        const im = imlaei?.get(key)
        return { key, text: w.text_uthmani, forms: im ? [w.text_uthmani, im] : [w.text_uthmani] }
      })
      const report = analyze(alignWords(expected, heard), level, meta, { hypHasHarakat: hasHarakat(res.text), audioSec })
      setAttempts((a) => ({ ...a, [verse.verse_key]: { verseKey: verse.verse_key, report, url, heard: res.text } }))
      setPhase('done')
      if (report.stars === 3) feedback('complete', [20, 40, 20])
      else if (report.stars >= 1) feedback('correct')
      else feedback('wrong', [30, 30, 30])
    } catch (e) {
      setPhase('idle')
      toast(`Could not analyse: ${(e as Error).message}`, 'error')
    }
  }

  const go = (d: number) => { setIdx((i) => Math.max(0, Math.min(range.length - 1, i + d))); setPhase('idle') }

  const all = Object.values(attempts)
  const sessionAcc = all.length ? all.reduce((s, a) => s + a.report.accuracy, 0) / all.length : 0
  const allDone = range.length > 0 && range.every((v) => attempts[v.verse_key])

  useEffect(() => {
    if (!allDone || tracked.current) return
    tracked.current = true
    const ruleErrors: Record<string, number> = {}
    all.forEach((a) => Object.entries(a.report.ruleErrors).forEach(([k, v]) => (ruleErrors[k] = (ruleErrors[k] ?? 0) + v)))
    const stars = all.reduce((s, a) => s + a.report.stars, 0)
    void track({ type: 'recite', ayahs: all.length, accuracy: sessionAcc, ruleErrors, xp: 5 * all.length + stars * 3, minutes: Math.max(1, Math.round((Date.now() - startRef.current) / 60000)), label: `${chapter?.name_simple ?? ch} ${from}-${to}` })
    play('levelup')
  }, [allDone])

  if (!verses || !chapter) return <Spinner label="Loading surah…" />
  if (!verse) return <p>No ayahs in range.</p>

  return (
    <div>
      <PageHeader back="/recite" title={<span>{chapter.name_simple} <span className="quran font-normal">{chapter.name_arabic}</span></span>}
        subtitle={`Ayah ${verse.verse_number} of ${chapter.verses_count}${range.length < chapter.verses_count ? ` · practising ${from}–${to}` : ''}`}
        right={<Pill tone="gold"><Star size={12} /> {all.reduce((s, a) => s + a.report.stars, 0)}</Pill>} />

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Segmented<Strictness> value={level} onChange={setLevel} className="flex-1"
          options={[{ value: 'kids', label: 'Kids' }, { value: 'beginner', label: 'Beginner' }, { value: 'intermediate', label: 'Inter.' }, { value: 'advanced', label: 'Advanced' }]} />
        <Button size="sm" variant="outline" onClick={() => setHideText(!hideText)}>{hideText ? <Eye size={14} /> : <EyeOff size={14} />} {hideText ? 'Show text' : 'From memory'}</Button>
      </div>
      <p className="mb-3 text-xs text-muted">{LEVELS[level].label}</p>
      <Progress value={(idx + (attempt ? 1 : 0)) / range.length} className="mb-4" />

      {speech.status !== 'ready' && <div className="mb-4"><ReadyLine /></div>}

      <Card className="relative mb-4 overflow-hidden p-6">
        <div className={cx('transition', hideText && !attempt && 'blur-xl select-none')}>
          <AyahText verse={verse} wordState={(p) => states.get(p)} tajweed={!attempt}
            onWord={(w) => playClip(wordAudioByKey(ch, verse.verse_number, w.position), w.text_uthmani)} />
        </div>
        {hideText && !attempt && <div className="absolute inset-0 grid place-items-center text-sm font-semibold text-muted">Recite from memory 🧠</div>}
        {verse.translations?.[0] && !hideText && <p className="mt-3 text-sm text-muted">{stripHtml(verse.translations[0].text)}</p>}
      </Card>

      <div className="mb-5 flex items-center justify-center gap-4">
        <Button variant="outline" size="icon" onClick={() => go(-1)} disabled={idx === 0} aria-label="Previous ayah"><ChevronLeft /></Button>
        <Button variant="secondary" onClick={() => playVerse(verse.verse_key, chapter.name_simple)}><Headphones size={18} /> Listen</Button>
        {phase === 'recording' ? (
          <button onClick={finish} className="recording relative grid h-20 w-20 place-items-center rounded-full bg-danger text-white shadow-lg" aria-label="Stop recording">
            <span className="absolute inset-0 rounded-full bg-danger/40" style={{ transform: `scale(${1 + lvl * 0.6})`, transition: 'transform 80ms' }} />
            <Square className="relative" size={28} fill="currentColor" />
          </button>
        ) : phase === 'thinking' ? (
          <div className="grid h-20 w-20 place-items-center rounded-full bg-brand-soft text-brand"><Loader2 className="animate-spin" size={30} /></div>
        ) : (
          <button onClick={record} className="grid h-20 w-20 place-items-center rounded-full bg-brand text-brand-ink shadow-lg transition hover:scale-105 active:scale-95" aria-label="Record">
            <Mic size={32} />
          </button>
        )}
        <Button variant="outline" size="icon" onClick={() => go(1)} disabled={idx >= range.length - 1} aria-label="Next ayah"><ChevronRight /></Button>
      </div>
      <p className="mb-5 text-center text-xs text-muted">
        {phase === 'recording' ? `Recording… ${(elapsed / 1000).toFixed(1)}s. Tap to stop when you finish the ayah.` : phase === 'thinking' ? 'Listening to your recitation…' : 'Tap the mic, recite the ayah, then tap again.'}
      </p>

      {attempt && phase !== 'recording' && <Feedback a={attempt} ch={ch} onRetry={record} onNext={idx < range.length - 1 ? () => go(1) : undefined} />}

      {allDone && (
        <Card className="animate-pop mt-5 border-gold bg-gold-soft text-center">
          <div className="text-4xl">🏆</div>
          <div className="mt-1 text-lg font-extrabold">Session complete!</div>
          <div className="text-sm text-muted">{all.length} ayahs · {Math.round(sessionAcc * 100)}% accuracy · {all.reduce((s, a) => s + a.report.stars, 0)} stars</div>
          <div className="mt-3 flex justify-center gap-2">
            <Button onClick={() => { setAttempts({}); setIdx(0); tracked.current = false; startRef.current = Date.now() }}><RotateCcw size={16} /> Again</Button>
            <Link to={`/hifz/practice/${ch}?from=${from}&to=${to}`}><Button variant="outline">Memorize it</Button></Link>
          </div>
        </Card>
      )}
    </div>
  )
}

function Feedback({ a, ch, onRetry, onNext }: { a: Attempt; ch: number; onRetry: () => void; onNext?: () => void }) {
  const r = a.report
  const [c, v] = a.verseKey.split(':').map(Number)
  const msg = r.stars === 3 ? 'Masha’Allah! Beautiful recitation.' : r.stars === 2 ? 'Very good! A few things to polish.' : r.stars === 1 ? 'Good effort, let’s fix a few words.' : 'Let’s try again. Listen first, then recite slowly.'
  return (
    <div className="animate-pop grid gap-3">
      <Card className="flex items-center gap-4">
        <div className="flex gap-0.5 text-3xl">{[0, 1, 2].map((i) => <span key={i} className={i < r.stars ? '' : 'opacity-20 grayscale'}>⭐</span>)}</div>
        <div className="flex-1">
          <div className="font-bold">{msg}</div>
          <div className="text-sm text-muted">Accuracy {Math.round(r.accuracy * 100)}%</div>
        </div>
        <Button size="sm" variant="ghost" onClick={() => playClip(a.url, 'Your recitation')}><Ear size={16} /> You</Button>
      </Card>

      {r.mistakes.length > 0 && (
        <Card>
          <div className="mb-2 font-semibold">What to work on</div>
          <ul className="grid gap-2">
            {r.mistakes.map((m, i) => {
              const pos = m.wordKey ? Number(m.wordKey.split(':')[2]) : null
              return (
                <li key={i} className={cx('rounded-xl border p-3', m.severity === 'major' ? 'border-danger/30 bg-danger/5' : 'border-gold/30 bg-gold-soft/50')}>
                  <div className="flex items-start gap-2">
                    <div className="flex-1">
                      <div className="text-sm font-medium">
                        {m.message.split(/([؀-ۿ][؀-ۿݐ-ݿࢠ-ࣿ]*)/).map((p, j) =>
                          /[؀-ۿ]/.test(p) ? <bdi key={j} className="mx-0.5 font-[family-name:var(--font-quran)] text-xl">{p}</bdi> : <span key={j}>{p}</span>,
                        )}
                      </div>
                      {m.rule && <Pill tone="gold" className="mt-1">{m.rule}</Pill>}
                      {m.tip && <p className="mt-1 text-xs text-muted">💡 {m.tip}</p>}
                    </div>
                    {pos && <Button size="sm" variant="secondary" onClick={() => playClip(wordAudioByKey(c, v, pos), m.word ?? '', 0.85)}><Volume2 size={14} /> Correct</Button>}
                  </div>
                </li>
              )
            })}
          </ul>
        </Card>
      )}

      {r.checklist.length > 0 && (
        <Card>
          <div className="mb-1 font-semibold">Tajweed in this ayah: did you apply them?</div>
          <div className="flex flex-wrap gap-2">
            {r.checklist.map((x) => (
              <span key={x.rule} className="rounded-xl bg-surface-2 px-2.5 py-1 text-xs"><b>{x.rule}</b> <span className="quran text-base">{x.words.join(' ، ')}</span></span>
            ))}
          </div>
          <Link to="/learn/tajweed" className="mt-2 inline-block text-xs font-semibold text-brand">Learn these rules →</Link>
        </Card>
      )}

      <details className="text-xs text-muted"><summary className="cursor-pointer">What the tutor heard</summary><p className="quran mt-1 text-lg">{a.heard}</p></details>

      <div className="flex justify-center gap-2">
        <Button variant="outline" onClick={onRetry}><RotateCcw size={16} /> Try again</Button>
        {onNext && <Button onClick={onNext}>Next ayah <ChevronRight size={16} /></Button>}
        <Link to={`/quran/${ch}?verse=${v}`}><Button variant="ghost">Open in reader</Button></Link>
      </div>
    </div>
  )
}
