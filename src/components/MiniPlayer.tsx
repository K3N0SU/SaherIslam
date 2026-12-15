import { useEffect, useState } from 'react'
import { Pause, Play, Repeat, SkipBack, SkipForward, X, Loader2 } from 'lucide-react'
import { pause, progress, resume, setLoop, setRate, skipVerse, stop, usePlayer } from '../lib/audio/player'
import { useSettings } from '../stores/settings'
import { RECITERS } from '../lib/quran/api'

const RATES = [0.5, 0.75, 1, 1.25, 1.5]

export function MiniPlayer() {
  const s = usePlayer()
  const rate = useSettings((x) => x.playbackRate)
  const [p, setP] = useState(0)
  useEffect(() => {
    if (!s.playing) return
    const i = setInterval(() => setP(progress()), 500)
    return () => clearInterval(i)
  }, [s.playing])
  if (s.mode !== 'chapter') return null
  const reciter = RECITERS.find((r) => r.id === s.reciterId)
  return (
    <div className="fixed inset-x-2 bottom-[68px] z-40 mx-auto max-w-xl rounded-2xl border border-line bg-surface/95 p-2 shadow-xl backdrop-blur lg:bottom-4 lg:left-[17rem]">
      <div className="mb-1.5 h-1 overflow-hidden rounded-full bg-surface-2"><div className="h-full bg-brand transition-all" style={{ width: `${p * 100}%` }} /></div>
      <div className="flex items-center gap-1">
        <div className="min-w-0 flex-1 px-2">
          <div className="truncate text-sm font-semibold">{s.title}{s.activeVerse && <span className="text-muted"> · {s.activeVerse}</span>}</div>
          <div className="truncate text-xs text-muted">{s.error ?? reciter?.name ?? ''}</div>
        </div>
        <button className="rounded-lg p-2 hover:bg-surface-2" onClick={() => skipVerse(-1)} aria-label="Previous ayah"><SkipBack size={18} /></button>
        <button className="grid h-10 w-10 place-items-center rounded-full bg-brand text-brand-ink" onClick={() => (s.playing ? pause() : resume())} aria-label="Play/pause">
          {s.loading ? <Loader2 className="animate-spin" size={18} /> : s.playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <button className="rounded-lg p-2 hover:bg-surface-2" onClick={() => skipVerse(1)} aria-label="Next ayah"><SkipForward size={18} /></button>
        <button className="rounded-lg px-1.5 py-2 text-xs font-bold hover:bg-surface-2" onClick={() => setRate(RATES[(RATES.indexOf(rate) + 1) % RATES.length] ?? 1)}>{rate}×</button>
        {s.range && (
          <button className={`rounded-lg p-2 ${s.loopRange ? 'text-brand' : 'text-muted'} hover:bg-surface-2`} onClick={() => setLoop(!s.loopRange)} aria-label="Loop"><Repeat size={18} /></button>
        )}
        <button className="rounded-lg p-2 text-muted hover:bg-surface-2" onClick={stop} aria-label="Close"><X size={18} /></button>
      </div>
    </div>
  )
}
