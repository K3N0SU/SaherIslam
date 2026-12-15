import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { BookOpenCheck, Brain, Check, Copy, Eye, Heart, Share2 } from 'lucide-react'
import { Card, cx } from '../../components/ui'
import { toast } from '../../components/toast'
import { feedback, play } from '../../lib/sound'
import { track } from '../../lib/track'
import { useProfileState } from '../../lib/useProfileState'
import { bookInfo, GRADE_CLASS, gradeTone, refLabel, sectionOf, type Hadith } from './api'

export const favKey = (book: string, n: number) => `${book}:${n}`

export function useFavHadith() {
  const [favs, setFavs] = useProfileState<string[]>('favHadith', [])
  const toggle = (k: string) => {
    const on = !favs.includes(k)
    setFavs((p) => (on ? [k, ...p.filter((x) => x !== k)] : p.filter((x) => x !== k)))
    feedback(on ? 'correct' : 'tap', on ? [10, 30, 10] : 8)
    toast(on ? 'Saved to favourites' : 'Removed from favourites', on ? 'ok' : 'info')
  }
  return { favs, toggle }
}

export function GradeBadges({ book, grades }: { book: string; grades: Hadith['grades'] }) {
  if (bookInfo(book)?.sahihCollection)
    return <span className={cx('rounded-full border px-2 py-0.5 text-[11px] font-semibold', GRADE_CLASS.sahih)}>Sahih (collection)</span>
  if (!grades?.length) return <span className={cx('rounded-full border px-2 py-0.5 text-[11px] font-semibold', GRADE_CLASS.other)}>No grading listed</span>
  return (
    <>
      {grades.map((g, i) => (
        <span key={i} title={g.name} className={cx('rounded-full border px-2 py-0.5 text-[11px] font-semibold', GRADE_CLASS[gradeTone(g.grade)])}>
          {g.grade} <span className="font-normal opacity-75">· {g.name}</span>
        </span>
      ))}
    </>
  )
}

function splitNarrator(t: string) {
  const m = t.match(/^(.{0,140}?(?:narrated|reported|said|authority of)[^:]{0,80}:)\s*(.*)$/is)
  return m ? { pre: m[1], body: m[2] } : { pre: '', body: t }
}

export function HadithCard({
  book, eng, ara, highlight, showLink, compact,
}: { book: string; eng: Hadith; ara?: Hadith | null; highlight?: boolean; showLink?: boolean; compact?: boolean }) {
  const { favs, toggle } = useFavHadith()
  const [memo, setMemo] = useState(false)
  const [revealed, setRevealed] = useState(0)
  const [copied, setCopied] = useState(false)
  const key = favKey(book, eng.hadithnumber)
  const fav = favs.includes(key)
  const ref = refLabel(book, eng)
  const { pre, body } = splitNarrator(eng.text)
  const words = (ara?.text ?? body).split(/\s+/).filter(Boolean)
  const memoTarget = ara?.text ? 'Arabic' : 'English'
  const section = sectionOf(book, eng.hadithnumber)

  const fullText = () => `${eng.text}\n\n${ara?.text ? ara.text + '\n\n' : ''}${ref}`
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(fullText())
      setCopied(true); play('correct'); setTimeout(() => setCopied(false), 1500)
    } catch { toast('Could not copy', 'error') }
  }
  const share = async () => {
    play('tap')
    if (navigator.share) {
      try { await navigator.share({ title: ref, text: fullText() }) } catch {}
    } else void copy()
  }
  const revealStep = () => {
    const step = Math.max(1, Math.ceil(words.length / 6))
    const next = Math.min(words.length, revealed + step)
    setRevealed(next)
    play('reveal')
    if (next >= words.length) {
      feedback('complete', [20, 40, 20])
      void track({ type: 'hadith', xp: 10, count: 1, label: `Memorized ${ref}` })
    }
  }

  return (
    <Card className={cx('relative overflow-hidden transition', highlight && 'ring-2 ring-gold')}>
      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        <span className="rounded-lg bg-brand-soft px-2 py-0.5 text-xs font-bold text-brand">#{eng.hadithnumber}</span>
        <GradeBadges book={book} grades={eng.grades} />
      </div>

      {memo ? (
        <div className="rounded-xl bg-surface-2 p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Memorize the {memoTarget} text: reveal piece by piece</p>
          <p className={cx('leading-loose', ara?.text ? 'arabic text-xl' : 'text-[15px]')} dir={ara?.text ? 'rtl' : 'ltr'}>
            {words.map((w, i) => (
              <span key={i} className={cx('mx-0.5 inline-block rounded transition', i < revealed ? 'text-ink' : 'select-none bg-line/70 text-transparent')}>{w}</span>
            ))}
          </p>
          <div className="mt-3 flex gap-2">
            {revealed < words.length ? (
              <button onClick={revealStep} className="flex-1 rounded-xl bg-brand px-3 py-2 text-sm font-semibold text-brand-ink active:scale-95">Reveal next</button>
            ) : (
              <span className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-ok/15 px-3 py-2 text-sm font-semibold text-ok"><Check size={16} /> Fully revealed</span>
            )}
            <button onClick={() => { setRevealed(0); play('flip') }} className="rounded-xl border border-line px-3 py-2 text-sm font-semibold">Hide all</button>
          </div>
        </div>
      ) : (
        <div className={cx('grid gap-4', ara?.text && !compact && 'md:grid-cols-2')}>
          <div className="text-[15px] leading-relaxed">
            {pre && <p className="mb-1 text-sm font-semibold text-brand">{pre}</p>}
            <p className={cx(compact && 'line-clamp-6')}>{body}</p>
          </div>
          {ara?.text && (
            <p dir="rtl" className={cx('arabic text-xl leading-[2.1] text-ink/90', compact && 'line-clamp-5')}>{ara.text}</p>
          )}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <span className="text-xs font-medium text-muted">{ref}</span>
        <div className="flex items-center gap-1">
          <IconBtn label={fav ? 'Unfavourite' : 'Favourite'} onClick={() => toggle(key)}>
            <Heart size={18} className={cx(fav && 'fill-rose-500 text-rose-500')} />
          </IconBtn>
          <IconBtn label="Copy" onClick={copy}>{copied ? <Check size={18} className="text-ok" /> : <Copy size={18} />}</IconBtn>
          <IconBtn label="Share" onClick={share}><Share2 size={18} /></IconBtn>
          <IconBtn label={memo ? 'Show text' : 'Memorize'} onClick={() => { setMemo((m) => !m); setRevealed(0); play('flip') }}>
            {memo ? <Eye size={18} /> : <Brain size={18} />}
          </IconBtn>
          {showLink && section != null && (
            <Link to={`/hadith/${book}/${section}?h=${eng.hadithnumber}`} onClick={() => play('tap')} className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-ink" aria-label="Open in book">
              <BookOpenCheck size={18} />
            </Link>
          )}
        </div>
      </div>
    </Card>
  )
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className="rounded-lg p-2 text-muted transition hover:bg-surface-2 hover:text-ink active:scale-90">
      {children}
    </button>
  )
}
