import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { CheckCircle2, Loader2, Mic, Search, ShieldCheck, Sparkles } from 'lucide-react'
import { Card, Input, PageHeader, Pill, Progress, Section, Spinner } from '../../components/ui'
import { getChapters } from '../../lib/quran/api'
import { loadModel, useSpeech } from '../../lib/speech/client'
import { LEVELS } from '../../lib/speech/analyze'
import { useActiveProfile } from '../../stores/auth'

const STARTERS = [1, 112, 113, 114, 108, 103, 110, 111, 105, 106, 107, 109, 97, 95, 94, 93, 67, 36, 18]

export function ReadyLine() {
  const sp = useSpeech()
  useEffect(() => { loadModel() }, [])
  if (sp.status === 'ready')
    return <div className="mb-2 flex items-center gap-2 text-sm font-medium text-ok"><CheckCircle2 size={16} /> Ready. Your voice is checked privately on this device.</div>
  if (sp.status === 'error')
    return (
      <div className="mb-2 flex items-center gap-2 text-sm text-danger">
        Couldn't get the recitation checker ready. Check your connection.
        <button className="font-semibold underline" onClick={loadModel}>Try again</button>
      </div>
    )
  return (
    <div className="mb-2">
      <div className="mb-1 flex items-center gap-2 text-sm text-muted"><Loader2 size={14} className="animate-spin text-brand" /> Getting ready… {Math.round(sp.progress * 100)}% (first time only)</div>
      <Progress value={sp.progress} className="h-1.5" />
    </div>
  )
}

export default function ReciteHome() {
  const { data: chapters } = useQuery({ queryKey: ['chapters'], queryFn: getChapters })
  const profile = useActiveProfile()
  const [q, setQ] = useState('')
  const list = useMemo(() => {
    if (!chapters) return []
    const s = q.trim().toLowerCase()
    if (!s) return STARTERS.map((id) => chapters.find((c) => c.id === id)!).filter(Boolean)
    return chapters.filter((c) => `${c.id} ${c.name_simple} ${c.translated_name.name} ${c.name_arabic}`.toLowerCase().includes(s))
  }, [chapters, q])
  const level = profile?.strictness ?? 'beginner'

  return (
    <div>
      <PageHeader title="AI Recitation Tutor" subtitle="Recite into your microphone. The tutor listens, follows along and points out mistakes with tajweed tips." />
      <div className="pattern-bg mb-5 overflow-hidden rounded-3xl bg-brand p-5 text-brand-ink">
        <div className="flex flex-wrap items-center gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-2xl bg-white/15"><Mic size={32} /></div>
          <div className="min-w-0 flex-1">
            <div className="text-lg font-bold">How it works</div>
            <ol className="mt-1 list-decimal pl-5 text-sm opacity-90">
              <li>Listen to a world-class qari recite the ayah.</li>
              <li>Tap the mic and recite it yourself.</li>
              <li>See each word marked green, yellow or red, with tips for every mistake.</li>
            </ol>
          </div>
        </div>
      </div>

      <ReadyLine />
      <p className="mb-5 flex items-center gap-1.5 text-sm text-muted">
        <ShieldCheck size={16} className="text-gold" /> {LEVELS[level].label}
        <Link to="/family" className="ml-1 font-semibold text-brand">Change</Link>
      </p>

      <Section title="Choose what to recite">
        <div className="relative mb-3">
          <Search size={18} className="absolute left-3 top-3 text-muted" />
          <Input placeholder="Search surah by name or number…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-10" />
        </div>
        {!chapters ? <Spinner /> : (
          <div className="grid gap-2 sm:grid-cols-2">
            {list.map((c) => (
              <Link key={c.id} to={`/recite/${c.id}`}>
                <Card className="flex items-center gap-3 py-3 transition hover:-translate-y-0.5 hover:shadow-md">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-sm font-bold text-brand">{c.id}</div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">{c.name_simple}</div>
                    <div className="text-xs text-muted">{c.translated_name.name} · {c.verses_count} ayahs</div>
                  </div>
                  <div className="quran text-2xl">{c.name_arabic}</div>
                </Card>
              </Link>
            ))}
          </div>
        )}
        {!q && <p className="mt-3 flex items-center gap-1 text-xs text-muted"><Sparkles size={12} /> Suggested short surahs shown. Search to recite any of the 114 surahs.</p>}
      </Section>
      <Pill tone="muted">The tutor's tajweed feedback is guidance. Recite to a qualified teacher for ijazah-level correction.</Pill>
    </div>
  )
}
