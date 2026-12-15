import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { Bookmark as BookmarkIcon, ExternalLink, Play, StickyNote, Trash2 } from 'lucide-react'
import { getVerse, stripHtml } from '../../lib/quran/api'
import { playVerse } from '../../lib/audio/player'
import { useProfileState } from '../../lib/useProfileState'
import { useSettings } from '../../stores/settings'
import { AyahText } from '../../components/AyahText'
import { Button, Empty, PageHeader, Segmented, cx } from '../../components/ui'
import { toast } from '../../components/toast'
import { play } from '../../lib/sound'
import { compareKeys } from '../../lib/srs/fsrs'
import { BOOKMARK_COLORS, colorOf, useChapters, type Bookmark, type BookmarkColor } from './parts'

type Sort = 'recent' | 'quran'

export default function Bookmarks() {
  const [bookmarks, setBookmarks, ready] = useProfileState<Bookmark[]>('bookmarks', [])
  const [filter, setFilter] = useState<BookmarkColor | 'all' | 'notes'>('all')
  const [sort, setSort] = useState<Sort>('recent')

  const list = useMemo(() => {
    let l = bookmarks.filter((b) => (filter === 'all' ? true : filter === 'notes' ? !!b.note.trim() : b.color === filter))
    l = [...l].sort((a, b) => (sort === 'recent' ? b.ts - a.ts : compareKeys(a.key, b.key)))
    return l
  }, [bookmarks, filter, sort])

  const update = (key: string, patch: Partial<Bookmark>) => setBookmarks((prev) => prev.map((b) => (b.key === key ? { ...b, ...patch } : b)))
  const remove = (key: string) => {
    setBookmarks((prev) => prev.filter((b) => b.key !== key))
    play('stop')
    toast(`Removed ${key}`)
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Bookmarks & notes" subtitle={`${bookmarks.length} saved ayah${bookmarks.length === 1 ? '' : 's'}`} back="/quran" />

      {bookmarks.length > 0 && (
        <div className="mb-4 space-y-2">
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
            {(['all', 'notes'] as const).map((f) => (
              <button key={f} onClick={() => { play('tap'); setFilter(f) }} className={cx('shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium capitalize transition', filter === f ? 'border-brand bg-brand text-brand-ink' : 'border-line bg-surface')}>
                {f === 'all' ? 'All' : 'With notes'}
              </button>
            ))}
            {BOOKMARK_COLORS.map((c) => (
              <button key={c.id} onClick={() => { play('tap'); setFilter(c.id) }} className={cx('flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition', filter === c.id ? 'border-ink bg-surface-2' : 'border-line bg-surface')}>
                <span className={cx('h-2.5 w-2.5 rounded-full', c.dot)} />{c.label}
              </button>
            ))}
          </div>
          <Segmented<Sort> value={sort} onChange={setSort} options={[{ value: 'recent', label: 'Recent' }, { value: 'quran', label: 'Quran order' }]} />
        </div>
      )}

      {ready && !bookmarks.length && (
        <Empty
          icon="🔖"
          title="No bookmarks yet"
          desc="Tap the bookmark button under any ayah in the reader to save it here and add your own reflections."
          action={<Link to="/quran" className="mt-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-brand-ink">Open the Quran</Link>}
        />
      )}
      {bookmarks.length > 0 && !list.length && <p className="py-8 text-center text-sm text-muted">Nothing in this filter.</p>}

      <div className="space-y-3">
        {list.map((b) => <BookmarkCard key={b.key} b={b} onChange={(p) => update(b.key, p)} onRemove={() => remove(b.key)} />)}
      </div>
    </div>
  )
}

function BookmarkCard({ b, onChange, onRemove }: { b: Bookmark; onChange: (p: Partial<Bookmark>) => void; onRemove: () => void }) {
  const tid = useSettings((s) => s.translationId)
  const chapters = useChapters()
  const q = useQuery({ queryKey: ['verse', b.key, tid], queryFn: () => getVerse(b.key, tid), staleTime: Infinity })
  const [editing, setEditing] = useState(false)
  const [note, setNote] = useState(b.note)
  const [c, v] = b.key.split(':').map(Number)
  const ch = chapters.data?.find((x) => x.id === c)
  const col = colorOf(b.color)

  return (
    <article className="relative overflow-hidden rounded-3xl border border-line bg-surface p-4">
      <span className={cx('absolute inset-y-0 left-0 w-1.5', col.dot)} />
      <div className="mb-2 flex items-center justify-between gap-2 pl-2">
        <div className="flex min-w-0 items-center gap-2">
          <BookmarkIcon size={18} className={cx('shrink-0 fill-current', col.cls)} />
          <div className="min-w-0">
            <div className="truncate font-semibold">{ch?.name_simple ?? `Surah ${c}`} <span className="text-muted">{b.key}</span></div>
            <div className="text-xs text-muted">Saved {new Date(b.ts).toLocaleDateString()}</div>
          </div>
        </div>
        <div className="flex shrink-0 items-center">
          <button onClick={() => { play('start'); void playVerse(b.key, `${ch?.name_simple ?? ''} ${b.key}`) }} className="rounded-lg p-2 text-muted hover:bg-surface-2" aria-label="Play"><Play size={16} /></button>
          <Link to={`/quran/${c}?verse=${v}`} className="rounded-lg p-2 text-muted hover:bg-surface-2" aria-label="Open in reader"><ExternalLink size={16} /></Link>
          <button onClick={onRemove} className="rounded-lg p-2 text-muted hover:bg-danger/10 hover:text-danger" aria-label="Remove bookmark"><Trash2 size={16} /></button>
        </div>
      </div>

      <div className="pl-2">
        {q.data ? (
          <>
            <AyahText verse={q.data} wbw={false} size={26} className="text-right" />
            {q.data.translations?.[0] && <p className="mt-1 text-sm leading-relaxed text-muted">{stripHtml(q.data.translations[0].text)}</p>}
          </>
        ) : (
          <div className="h-16 animate-pulse rounded-xl bg-surface-2" />
        )}

        <div className="mt-3 flex items-center gap-1.5">
          {BOOKMARK_COLORS.map((x) => (
            <button
              key={x.id}
              onClick={() => { play('tap'); onChange({ color: x.id }) }}
              className={cx('h-6 w-6 rounded-full ring-offset-2 ring-offset-surface transition', x.dot, b.color === x.id ? 'ring-2 ring-ink' : 'opacity-60 hover:opacity-100')}
              aria-label={`${x.label} colour`}
            />
          ))}
          <button onClick={() => { setNote(b.note); setEditing((e) => !e) }} className="ml-auto flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium text-brand hover:bg-brand-soft">
            <StickyNote size={15} /> {b.note ? 'Edit note' : 'Add note'}
          </button>
        </div>

        {editing ? (
          <div className="mt-2">
            <textarea
              autoFocus
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="Your reflection, a lesson, or why this ayah moves you…"
              className="w-full rounded-xl border border-line bg-surface-2/50 p-3 text-sm outline-none focus:border-brand"
            />
            <div className="mt-2 flex justify-end gap-2">
              <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
              <Button size="sm" onClick={() => { onChange({ note: note.trim() }); setEditing(false); toast('Note saved', 'ok') }}>Save</Button>
            </div>
          </div>
        ) : (
          b.note && <p className="mt-2 whitespace-pre-wrap rounded-xl bg-gold-soft/50 p-3 text-sm leading-relaxed">{b.note}</p>
        )}
      </div>
    </article>
  )
}
