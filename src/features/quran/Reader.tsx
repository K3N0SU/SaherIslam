import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import {
  BookMarked, BookOpenText, Bookmark as BookmarkIcon, Brain, ChevronLeft, ChevronRight, Copy, Crosshair, ListMusic, Mic, Pause,
  Play, Repeat1, Settings2, Volume2, X,
} from 'lucide-react'
import { TAFSIRS, getChapterVerses, getTafsir, stripHtml, wordAudio, type Chapter, type Verse, type Word } from '../../lib/quran/api'
import { pause, playChapter, playClip, resume, usePlayer } from '../../lib/audio/player'
import { useSettings } from '../../stores/settings'
import { useProfileState } from '../../lib/useProfileState'
import { AyahText } from '../../components/AyahText'
import { Button, Card, Modal, Select, Spinner, Toggle, cx } from '../../components/ui'
import { toast } from '../../components/toast'
import { feedback, play } from '../../lib/sound'
import { ReaderSettingsSheet } from './ReaderSettings'
import {
  Bismillah, Flourish, Star8, SurahHeader, colorOf, copyText, sanitizeHtml, useChapters, useReadingTracker, type Bookmark, type LastRead,
} from './parts'

export default function Reader() {
  const ch = Number(useParams().chapter)
  const [sp] = useSearchParams()
  const targetVerse = Number(sp.get('verse')) || 0
  const st = useSettings()
  const chapters = useChapters()
  const chapter = chapters.data?.find((c) => c.id === ch)
  const verses = useQuery({
    queryKey: ['chapterVerses', ch, st.translationId],
    queryFn: () => getChapterVerses(ch, st.translationId),
    enabled: ch >= 1 && ch <= 114,
    staleTime: 1000 * 60 * 60,
  })
  const [bookmarks, setBookmarks] = useProfileState<Bookmark[]>('bookmarks', [])
  const [, setLastRead] = useProfileState<LastRead | null>('lastRead', null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [rangeOpen, setRangeOpen] = useState(false)
  const [tafsirKey, setTafsirKey] = useState<string | null>(null)
  const [follow, setFollow] = useState(true)
  const [flash, setFlash] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const player = usePlayer()
  const isThis = player.mode === 'chapter' && player.chapter === ch
  const activeKey = isThis ? player.activeVerse : null

  useReadingTracker(chapter ? `Surah ${chapter.name_simple}` : `Surah ${ch}`)

  const bmSet = useMemo(() => new Map(bookmarks.map((b) => [b.key, b])), [bookmarks])
  const toggleBookmark = useCallback(
    (key: string) => {
      setBookmarks((prev) => {
        if (prev.some((b) => b.key === key)) { toast('Bookmark removed'); return prev.filter((b) => b.key !== key) }
        feedback('correct', 15)
        toast('Bookmarked ✨', 'ok')
        return [{ key, note: '', color: 'gold', ts: Date.now() }, ...prev]
      })
    },
    [setBookmarks],
  )

  useEffect(() => {
    if (!verses.data || !targetVerse) return
    const key = `${ch}:${targetVerse}`
    const t = setTimeout(() => {
      document.getElementById(`v-${key}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      setFlash(key)
      setTimeout(() => setFlash(null), 2200)
    }, 120)
    return () => clearTimeout(t)
  }, [verses.data, targetVerse, ch])

  useEffect(() => {
    if (!follow || !activeKey || !player.playing) return
    const el = document.getElementById(`v-${activeKey}`)
    if (!el) return
    const r = el.getBoundingClientRect()
    if (r.top < 90 || r.bottom > innerHeight - 140) el.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [activeKey, follow, player.playing])

  const lastSaved = useRef('')
  useEffect(() => {
    const root = listRef.current
    if (!verses.data || !root || !chapter) return
    const visible = new Set<string>()
    let timer = 0
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)))
        clearTimeout(timer)
        timer = window.setTimeout(() => {
          const first = [...visible].map((id) => Number(id.split(':')[1])).sort((a, b) => a - b)[0]
          if (!first) return
          const key = `${ch}:${first}`
          if (key === lastSaved.current) return
          lastSaved.current = key
          const v = verses.data!.find((x) => x.verse_number === first)
          setLastRead({ chapter: ch, verse: first, page: v?.page_number, name: chapter.name_simple, ts: Date.now() })
        }, 2000)
      },
      { rootMargin: '-80px 0px -45% 0px' },
    )
    root.querySelectorAll('[data-verse]').forEach((n) => io.observe(n))
    return () => { io.disconnect(); clearTimeout(timer) }
  }, [verses.data, ch, chapter, setLastRead])

  if (!(ch >= 1 && ch <= 114)) return <Card className="text-center">That surah does not exist. <Link className="text-brand underline" to="/quran">Back to the list</Link></Card>

  const prev = chapters.data?.find((c) => c.id === ch - 1)
  const next = chapters.data?.find((c) => c.id === ch + 1)
  const title = chapter ? `${chapter.name_simple}` : `Surah ${ch}`

  const playAll = () => {
    if (isThis && player.playing) { pause(); return }
    if (isThis && player.activeVerse) { resume(); return }
    play('start')
    void playChapter(ch, { title, from: 1, to: chapter?.verses_count })
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-3 flex items-center justify-between gap-2">
        <Link to="/quran" className="-ml-2 flex items-center gap-1 rounded-xl p-2 text-sm font-medium text-muted hover:bg-surface-2"><ChevronLeft size={18} /> Surahs</Link>
        <div className="flex items-center gap-1">
          <Link to="/quran/bookmarks" className="rounded-xl p-2 text-muted hover:bg-surface-2" aria-label="Bookmarks"><BookMarked size={20} /></Link>
          <button onClick={() => setSettingsOpen(true)} className="rounded-xl p-2 text-muted hover:bg-surface-2" aria-label="Reading settings"><Settings2 size={20} /></button>
        </div>
      </div>

      {chapter ? (
        <SurahHeader chapter={chapter}>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button onClick={playAll} variant="primary" className="rounded-full px-5">
              {isThis && player.playing ? <Pause size={16} /> : <Play size={16} />}
              {isThis && player.playing ? 'Pause' : isThis && player.activeVerse ? 'Resume' : 'Play surah'}
            </Button>
            <Button onClick={() => setRangeOpen(true)} variant="outline" className="rounded-full"><ListMusic size={16} /> Range</Button>
            <Link to={`/quran/page/${chapter.pages[0]}`} className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold hover:bg-surface-2">
              <BookOpenText size={16} /> Mushaf
            </Link>
          </div>
        </SurahHeader>
      ) : (
        <div className="h-48 animate-pulse rounded-3xl bg-surface-2" />
      )}

      {ch !== 1 && ch !== 9 && (
        <div className="my-5"><Bismillah size={Math.round(st.arabicSize * 0.9)} /></div>
      )}
      {ch === 9 && <p className="my-5 text-center text-xs text-muted">Surah at-Tawbah begins without the basmalah.</p>}

      {isThis && (
        <div className="sticky top-2 z-20 mb-3 flex justify-end">
          <button
            onClick={() => { setFollow((f) => !f); play('tap') }}
            className={cx('flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-sm backdrop-blur transition', follow ? 'border-brand/40 bg-brand-soft/90 text-brand' : 'border-line bg-surface/90 text-muted')}
          >
            <Crosshair size={14} /> {follow ? 'Following recitation' : 'Follow recitation'}
          </button>
        </div>
      )}

      {verses.isLoading && <Spinner label="Loading ayahs…" />}
      {verses.isError && (
        <Card className="text-center">
          <p className="mb-3 text-sm text-danger">Could not load this surah.</p>
          <Button variant="secondary" onClick={() => void verses.refetch()}>Try again</Button>
        </Card>
      )}

      <div ref={listRef} className="space-y-3">
        {verses.data?.map((v) => (
          <VerseItem
            key={v.verse_key}
            v={v}
            chapter={chapter}
            active={activeKey === v.verse_key}
            activeWord={activeKey === v.verse_key ? player.activeWord : null}
            flash={flash === v.verse_key}
            bookmark={bmSet.get(v.verse_key)}
            onBookmark={toggleBookmark}
            onTafsir={setTafsirKey}
            showTranslation={st.showTranslation}
            showTranslit={st.showTransliteration}
          />
        ))}
      </div>

      {verses.data && (
        <div className="mt-8">
          <Flourish className="mb-4" />
          <div className="grid grid-cols-2 gap-3">
            {next ? (
              <Link to={`/quran/${next.id}`} onClick={() => play('flip')} className="group rounded-2xl border border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:border-gold/50">
                <div className="flex items-center gap-1 text-xs text-muted"><ChevronLeft size={14} /> Next</div>
                <div className="truncate font-semibold">{next.name_simple}</div>
                <div className="arabic text-right text-lg text-brand">{next.name_arabic}</div>
              </Link>
            ) : <div />}
            {prev ? (
              <Link to={`/quran/${prev.id}`} onClick={() => play('flip')} className="group rounded-2xl border border-line bg-surface p-4 text-right transition hover:-translate-y-0.5 hover:border-gold/50">
                <div className="flex items-center justify-end gap-1 text-xs text-muted">Previous <ChevronRight size={14} /></div>
                <div className="truncate font-semibold">{prev.name_simple}</div>
                <div className="arabic text-lg text-brand">{prev.name_arabic}</div>
              </Link>
            ) : <div />}
          </div>
        </div>
      )}

      <ReaderSettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      {chapter && <RangeModal open={rangeOpen} onClose={() => setRangeOpen(false)} chapter={chapter} />}
      <TafsirModal verseKey={tafsirKey} onClose={() => setTafsirKey(null)} />
    </div>
  )
}

const VerseItem = memo(function VerseItem({
  v, chapter, active, activeWord, flash, bookmark, onBookmark, onTafsir, showTranslation, showTranslit,
}: {
  v: Verse
  chapter?: Chapter
  active: boolean
  activeWord: number | null
  flash: boolean
  bookmark?: Bookmark
  onBookmark: (key: string) => void
  onTafsir: (key: string) => void
  showTranslation: boolean
  showTranslit: boolean
}) {
  const [sel, setSel] = useState<Word | null>(null)
  const ch = Number(v.verse_key.split(':')[0])
  const translation = v.translations?.[0]?.text ? stripHtml(v.translations[0].text) : ''
  const translit = showTranslit ? v.words.filter((w) => w.char_type_name === 'word').map((w) => w.transliteration?.text).filter(Boolean).join(' ') : ''
  const title = chapter ? `${chapter.name_simple} ${v.verse_key}` : v.verse_key

  const onWord = (w: Word) => {
    setSel(w)
    const url = wordAudio(w)
    if (url) void playClip(url, w.text_uthmani)
    else play('tap')
  }

  const actions: { icon: ReactNode; label: string; onClick?: () => void; to?: string; on?: boolean }[] = [
    { icon: <Play size={16} />, label: 'Play from here', onClick: () => { play('start'); void playChapter(ch, { from: v.verse_number, to: chapter?.verses_count, title: chapter?.name_simple }) } },
    { icon: <Repeat1 size={16} />, label: 'Repeat ayah', onClick: () => { play('start'); void playChapter(ch, { from: v.verse_number, to: v.verse_number, loop: true, title }); toast('Repeating this ayah — pause from the player') } },
    { icon: <BookmarkIcon size={16} className={bookmark ? cx('fill-current', colorOf(bookmark.color).cls) : ''} />, label: bookmark ? 'Bookmarked' : 'Bookmark', onClick: () => onBookmark(v.verse_key), on: !!bookmark },
    {
      icon: <Copy size={16} />, label: 'Copy', onClick: async () => {
        const ok = await copyText(`${v.text_uthmani}\n\n${translation}\n— Quran ${v.verse_key}${chapter ? ` (${chapter.name_simple})` : ''}`)
        toast(ok ? 'Copied to clipboard' : 'Could not copy', ok ? 'ok' : 'error')
      },
    },
    { icon: <BookOpenText size={16} />, label: 'Tafsir', onClick: () => { play('flip'); onTafsir(v.verse_key) } },
    { icon: <Brain size={16} />, label: 'Memorise', to: `/hifz/practice/${ch}?from=${v.verse_number}&to=${v.verse_number}` },
    { icon: <Mic size={16} />, label: 'Recite check', to: `/recite/${ch}?from=${v.verse_number}&to=${v.verse_number}` },
  ]

  return (
    <article
      id={`v-${v.verse_key}`}
      data-verse
      className={cx(
        'scroll-mt-24 rounded-3xl border bg-surface p-4 transition-all duration-300 sm:p-5',
        active ? 'border-gold/70 shadow-[0_0_0_4px_color-mix(in_srgb,var(--gold)_18%,transparent)]' : 'border-line',
        flash && 'border-brand shadow-[0_0_0_4px_color-mix(in_srgb,var(--brand)_22%,transparent)]',
      )}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Star8 size={34} className="text-ink">{v.verse_number}</Star8>
          <span className="text-xs font-medium text-muted">{v.verse_key} · Juz {v.juz_number} · p.{v.page_number}</span>
          {v.sajdah_number && <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[10px] font-bold text-gold">Sajdah ۩</span>}
        </div>
        {bookmark && <BookmarkIcon size={16} className={cx('fill-current', colorOf(bookmark.color).cls)} />}
      </div>

      <AyahText
        verse={v}
        className="py-1 text-right"
        wordState={(pos) => (activeWord === pos ? 'active' : sel?.position === pos ? 'warn' : undefined)}
        onWord={onWord}
      />

      {sel && (
        <div className="animate-pop mt-2 flex items-center gap-3 rounded-2xl border border-gold/40 bg-gold-soft/50 p-3">
          <button onClick={() => { const u = wordAudio(sel); if (u) void playClip(u, sel.text_uthmani) }} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold text-black" aria-label="Play word">
            <Volume2 size={18} />
          </button>
          <div className="min-w-0 flex-1">
            <div className="text-sm italic text-muted">{sel.transliteration?.text}</div>
            <div className="font-semibold">{sel.translation?.text}</div>
          </div>
          <div className="quran text-3xl leading-none">{sel.text_uthmani}</div>
          <button onClick={() => setSel(null)} className="rounded-lg p-1 text-muted hover:bg-surface-2" aria-label="Close word"><X size={16} /></button>
        </div>
      )}

      {translit && <p className="mt-2 text-sm italic leading-relaxed text-muted">{translit}</p>}
      {showTranslation && translation && <p className="mt-2 leading-relaxed text-ink/90">{translation}</p>}

      <div className="no-scrollbar -mx-1 mt-3 flex gap-1 overflow-x-auto border-t border-line pt-2">
        {actions.map((a) =>
          a.to ? (
            <Link key={a.label} to={a.to} onClick={() => play('tap')} title={a.label} className="flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium text-muted transition hover:bg-surface-2 hover:text-ink">
              {a.icon}<span className="hidden sm:inline">{a.label}</span>
            </Link>
          ) : (
            <button key={a.label} onClick={a.onClick} title={a.label} className={cx('flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium transition hover:bg-surface-2 hover:text-ink', a.on ? 'text-gold' : 'text-muted')}>
              {a.icon}<span className="hidden sm:inline">{a.label}</span>
            </button>
          ),
        )}
      </div>
    </article>
  )
})

function RangeModal({ open, onClose, chapter }: { open: boolean; onClose: () => void; chapter: Chapter }) {
  const [from, setFrom] = useState(1)
  const [to, setTo] = useState(Math.min(chapter.verses_count, 5))
  const [loop, setLoopOn] = useState(true)
  useEffect(() => { setFrom(1); setTo(Math.min(chapter.verses_count, 5)) }, [chapter.id, chapter.verses_count])
  const nums = Array.from({ length: chapter.verses_count }, (_, i) => i + 1)
  return (
    <Modal open={open} onClose={onClose} title="Play a range">
      <p className="mb-3 text-sm text-muted">Pick ayahs to listen to on repeat — perfect for memorising. Per-ayah repeat follows your reading settings.</p>
      <div className="grid grid-cols-2 gap-3">
        <Select label="From ayah" value={from} onChange={(e) => { const f = Number(e.target.value); setFrom(f); if (to < f) setTo(f) }}>
          {nums.map((n) => <option key={n} value={n}>{n}</option>)}
        </Select>
        <Select label="To ayah" value={to} onChange={(e) => setTo(Number(e.target.value))}>
          {nums.filter((n) => n >= from).map((n) => <option key={n} value={n}>{n}</option>)}
        </Select>
      </div>
      <div className="mt-2"><Toggle checked={loop} onChange={setLoopOn} label="Loop the range" desc="Start again from the first ayah when it ends" /></div>
      <Button
        className="mt-4 w-full"
        onClick={() => {
          play('start')
          void playChapter(chapter.id, { from, to, loop, title: `${chapter.name_simple} ${from}–${to}` })
          onClose()
        }}
      >
        <Play size={16} /> Play {chapter.name_simple} {from}–{to}
      </Button>
    </Modal>
  )
}

function TafsirModal({ verseKey, onClose }: { verseKey: string | null; onClose: () => void }) {
  const [id, setId] = useProfileState<number>('tafsirId', TAFSIRS[0].id)
  const q = useQuery({
    queryKey: ['tafsir', id, verseKey],
    queryFn: () => getTafsir(id, verseKey!),
    enabled: !!verseKey,
    staleTime: Infinity,
  })
  const arabic = TAFSIRS.find((t) => t.id === id)?.name.includes('Arabic')
  const html = useMemo(() => (q.data?.text ? sanitizeHtml(q.data.text) : ''), [q.data])
  return (
    <Modal open={!!verseKey} onClose={onClose} title={`Tafsir · ${verseKey ?? ''}`} wide>
      <Select value={id} onChange={(e) => setId(Number(e.target.value))}>
        {TAFSIRS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
      </Select>
      <div className="mt-4">
        {q.isLoading && <Spinner label="Loading tafsir…" />}
        {q.isError && <p className="text-sm text-danger">Could not load this tafsir. Try another one.</p>}
        {q.data && (
          <>
            <div
              className={cx('prose-tafsir space-y-3 leading-relaxed [&_h2]:mt-4 [&_h2]:font-bold [&_h2]:text-brand [&_p]:mb-3', arabic && 'arabic text-lg')}
              dangerouslySetInnerHTML={{ __html: html || '<p>No commentary for this ayah in this tafsir (it may be covered with a neighbouring ayah).</p>' }}
            />
            <p className="mt-4 border-t border-line pt-2 text-xs text-muted">Source: {q.data.resource_name || TAFSIRS.find((t) => t.id === id)?.name} via Quran.com</p>
          </>
        )}
      </div>
    </Modal>
  )
}
