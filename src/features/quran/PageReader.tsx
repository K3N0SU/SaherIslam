import { Fragment, useEffect, useMemo, useRef, useState, type TouchEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, List, Pause, Play, Settings2, Volume2, X } from 'lucide-react'
import { TOTAL_PAGES, getPageVerses, toArabicNum, wordAudio, type Verse, type Word } from '../../lib/quran/api'
import { pause, playChapter, playClip, usePlayer } from '../../lib/audio/player'
import { useSettings } from '../../stores/settings'
import { useProfileState } from '../../lib/useProfileState'
import { AyahText } from '../../components/AyahText'
import { Button, Card, Spinner, cx } from '../../components/ui'
import { play } from '../../lib/sound'
import { ReaderSettingsSheet } from './ReaderSettings'
import { Bismillah, OrnateFrame, useChapters, useReadingTracker, type LastRead } from './parts'

export default function PageReader() {
  const page = Math.min(TOTAL_PAGES, Math.max(1, Number(useParams().page) || 1))
  const nav = useNavigate()
  const qc = useQueryClient()
  const st = useSettings()
  const chapters = useChapters()
  const [, setLastRead] = useProfileState<LastRead | null>('lastRead', null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [sel, setSel] = useState<Word | null>(null)
  const [anim, setAnim] = useState<'next' | 'prev' | null>(null)
  const q = useQuery({ queryKey: ['pageVerses', page], queryFn: () => getPageVerses(page), staleTime: Infinity })
  const player = usePlayer()

  useReadingTracker(`Mushaf page ${page}`)

  useEffect(() => {
    for (const p of [page + 1, page - 1]) {
      if (p >= 1 && p <= TOTAL_PAGES) void qc.prefetchQuery({ queryKey: ['pageVerses', p], queryFn: () => getPageVerses(p), staleTime: Infinity })
    }
  }, [page, qc])

  const verses = q.data
  const first = verses?.[0]
  useEffect(() => {
    if (!first) return
    const [c, v] = first.verse_key.split(':').map(Number)
    const t = setTimeout(() => setLastRead({ chapter: c, verse: v, page, name: chapters.data?.find((x) => x.id === c)?.name_simple, ts: Date.now() }), 1500)
    return () => clearTimeout(t)
  }, [first, page, chapters.data, setLastRead])

  const go = (dir: 1 | -1) => {
    const p = page + dir
    if (p < 1 || p > TOTAL_PAGES) return
    play('flip')
    setSel(null)
    setAnim(dir === 1 ? 'next' : 'prev')
    nav(`/quran/page/${p}`, { replace: true })
  }

  const goRef = useRef(go)
  goRef.current = go
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input,select,textarea')) return
      if (e.key === 'ArrowLeft') goRef.current(1)
      if (e.key === 'ArrowRight') goRef.current(-1)
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [])

  const touch = useRef<{ x: number; y: number } | null>(null)
  const onTouchStart = (e: TouchEvent) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }
  const onTouchEnd = (e: TouchEvent) => {
    const t = touch.current
    touch.current = null
    if (!t) return
    const dx = e.changedTouches[0].clientX - t.x
    const dy = e.changedTouches[0].clientY - t.y
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx > 0 ? 1 : -1)
  }

  const byId = useMemo(() => new Map((chapters.data ?? []).map((c) => [c.id, c])), [chapters.data])
  const chs = useMemo(() => [...new Set((verses ?? []).map((v) => Number(v.verse_key.split(':')[0])))], [verses])
  const playingHere = player.mode === 'chapter' && !!verses?.some((v) => v.verse_key === player.activeVerse)

  const playPage = () => {
    if (!verses?.length) return
    if (playingHere && player.playing) { pause(); return }
    const c = chs[0]
    const inCh = verses.filter((v) => v.verse_key.startsWith(`${c}:`))
    play('start')
    void playChapter(c, { from: inCh[0].verse_number, to: inCh[inCh.length - 1].verse_number, title: `Page ${page} · ${byId.get(c)?.name_simple ?? ''}` })
  }

  const juz = first?.juz_number
  const hizb = first?.hizb_number

  return (
    <div className="mx-auto max-w-2xl" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <Link to="/quran" className="-ml-2 flex items-center gap-1 rounded-xl p-2 text-sm font-medium text-muted hover:bg-surface-2"><List size={18} /> Index</Link>
        <div className="flex items-center gap-2 text-xs font-semibold">
          {juz && <span className="rounded-full bg-brand-soft px-2.5 py-1 text-brand">Juz {juz}</span>}
          {hizb && <span className="rounded-full bg-gold-soft px-2.5 py-1 text-gold">Hizb {hizb}</span>}
        </div>
        <div className="flex items-center">
          <button onClick={playPage} className="rounded-xl p-2 text-muted hover:bg-surface-2" aria-label="Play page">{playingHere && player.playing ? <Pause size={20} /> : <Play size={20} />}</button>
          <button onClick={() => setSettingsOpen(true)} className="rounded-xl p-2 text-muted hover:bg-surface-2" aria-label="Settings"><Settings2 size={20} /></button>
        </div>
      </div>

      <OrnateFrame inner="bg-[color-mix(in_srgb,var(--gold)_5%,var(--surface))]">
        <div key={page} className={cx('px-5 pb-6 pt-8 sm:px-10', anim && 'animate-pop')}>
          <div className="mb-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-widest text-gold">
            <span>{chs.map((c) => byId.get(c)?.name_simple).filter(Boolean).join(' · ')}</span>
            <span>Juz {juz ?? '…'}</span>
          </div>

          {q.isLoading && <Spinner label="Opening the mushaf…" />}
          {q.isError && (
            <Card className="text-center">
              <p className="mb-2 text-sm text-danger">Could not load page {page}.</p>
              <Button variant="secondary" onClick={() => void q.refetch()}>Try again</Button>
            </Card>
          )}

          {verses && (
            <div className="quran text-justify [text-align-last:center]" dir="rtl" style={{ fontSize: st.arabicSize }}>
              {verses.map((v) => (
                <Fragment key={v.verse_key}>
                  {v.verse_number === 1 && <PageSurahBanner v={v} name={byId.get(Number(v.verse_key.split(':')[0]))?.name_arabic} />}
                  <AyahText
                    verse={v}
                    wbw={false}
                    className={cx('inline rounded-lg transition', player.activeVerse === v.verse_key && 'bg-gold-soft/70')}
                    size={st.arabicSize}
                    wordState={(pos) => (player.activeVerse === v.verse_key && player.activeWord === pos ? 'active' : sel && sel.id === v.words.find((w) => w.position === pos)?.id ? 'warn' : undefined)}
                    onWord={(w) => {
                      setSel(w)
                      const u = wordAudio(w)
                      if (u) void playClip(u, w.text_uthmani)
                    }}
                  />{' '}
                </Fragment>
              ))}
            </div>
          )}

          <div className="mt-6 flex items-center justify-center gap-3 text-gold">
            <span className="h-px w-10 bg-gold/50" />
            <span className="arabic text-lg">{toArabicNum(page)}</span>
            <span className="h-px w-10 bg-gold/50" />
          </div>
        </div>
      </OrnateFrame>

      {sel && (
        <div className="animate-pop fixed inset-x-3 bottom-24 z-30 mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-gold/40 bg-surface p-3 shadow-xl lg:bottom-8">
          <button onClick={() => { const u = wordAudio(sel); if (u) void playClip(u, sel.text_uthmani) }} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold text-black" aria-label="Play word"><Volume2 size={18} /></button>
          <div className="min-w-0 flex-1">
            <div className="text-sm italic text-muted">{sel.transliteration?.text}</div>
            <div className="font-semibold">{sel.translation?.text}</div>
          </div>
          <div className="quran text-3xl leading-none">{sel.text_uthmani}</div>
          <button onClick={() => setSel(null)} className="rounded-lg p-1 text-muted hover:bg-surface-2" aria-label="Close"><X size={16} /></button>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-2">
        <Button variant="outline" onClick={() => go(1)} disabled={page >= TOTAL_PAGES} aria-label="Next page"><ChevronLeft size={18} /> Next</Button>
        <form
          className="flex items-center gap-1 text-sm text-muted"
          onSubmit={(e) => {
            e.preventDefault()
            const n = Number(new FormData(e.currentTarget).get('p'))
            if (n >= 1 && n <= TOTAL_PAGES) { play('flip'); nav(`/quran/page/${n}`) }
          }}
        >
          <input key={page} name="p" defaultValue={page} type="number" min={1} max={TOTAL_PAGES} className="h-9 w-16 rounded-lg border border-line bg-surface text-center tabular-nums text-ink outline-none focus:border-brand" aria-label="Page number" />
          <span>/ {TOTAL_PAGES}</span>
        </form>
        <Button variant="outline" onClick={() => go(-1)} disabled={page <= 1} aria-label="Previous page">Prev <ChevronRight size={18} /></Button>
      </div>
      <p className="mt-2 text-center text-xs text-muted">Swipe right for the next page · ← → keys on desktop · tap a word to hear it</p>

      {first && (
        <div className="mt-3 text-center">
          <Link to={`/quran/${first.verse_key.split(':')[0]}?verse=${first.verse_number}`} className="text-sm font-medium text-brand hover:underline">Open in verse-by-verse reader with translation</Link>
        </div>
      )}

      <ReaderSettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  )
}

function PageSurahBanner({ v, name }: { v: Verse; name?: string }) {
  const ch = Number(v.verse_key.split(':')[0])
  return (
    <div className="my-3" dir="rtl">
      <div className="relative mx-auto rounded-2xl border border-gold/50 bg-gradient-to-r from-gold-soft via-surface to-gold-soft px-4 py-1 text-center">
        <span className="arabic text-[0.7em] font-bold text-ink">سورة {name ?? ch}</span>
      </div>
      {ch !== 1 && ch !== 9 && <div className="mt-1 text-[0.85em]"><Bismillah /></div>}
    </div>
  )
}
