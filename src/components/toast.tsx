import { create } from 'zustand'
import { CheckCircle2, Info, Sparkles, XCircle } from 'lucide-react'
import { play } from '../lib/sound'

type Kind = 'info' | 'ok' | 'error' | 'xp'
interface T { id: number; msg: string; kind: Kind }
const useToasts = create<{ items: T[] }>(() => ({ items: [] }))
let n = 0

export function toast(msg: string, kind: Kind = 'info') {
  const id = ++n
  useToasts.setState((s) => ({ items: [...s.items, { id, msg, kind }] }))
  if (kind === 'xp') play('correct')
  setTimeout(() => useToasts.setState((s) => ({ items: s.items.filter((x) => x.id !== id) })), kind === 'error' ? 5000 : 2800)
}

const icon = { info: Info, ok: CheckCircle2, error: XCircle, xp: Sparkles }

export function Toaster() {
  const items = useToasts((s) => s.items)
  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[100] flex flex-col items-center gap-2 px-4">
      {items.map((t) => {
        const I = icon[t.kind]
        return (
          <div
            key={t.id}
            className={`animate-pop pointer-events-auto flex max-w-md items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium shadow-lg ${
              t.kind === 'error' ? 'bg-danger text-white' : t.kind === 'xp' ? 'bg-gold text-black' : 'bg-ink text-bg'
            }`}
          >
            <I size={18} /> {t.msg}
          </div>
        )
      })}
    </div>
  )
}
