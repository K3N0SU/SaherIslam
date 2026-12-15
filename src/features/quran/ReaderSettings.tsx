import { useMemo, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Gauge, Languages, Mic2, Palette, Repeat, Type } from 'lucide-react'
import { RECITERS, getTranslations } from '../../lib/quran/api'
import { RULES } from '../../lib/quran/tajweed'
import { setRate, setRepeat } from '../../lib/audio/player'
import { useSettings } from '../../stores/settings'
import { Modal, Segmented, Select, Toggle, cx } from '../../components/ui'
import { Bismillah } from './parts'

const SPEEDS = ['0.5', '0.75', '1', '1.25', '1.5'] as const
const REPEATS = ['1', '2', '3', '5', '10'] as const

export function TajweedLegend({ compact }: { compact?: boolean }) {
  const cb = useSettings((s) => s.tajweedPalette === 'colorblind')
  return (
    <div className={cx('grid gap-1.5', compact ? 'grid-cols-2' : 'sm:grid-cols-2', cb && 'tj-cb')}>
      {RULES.map((r) => (
        <div key={r.key} className="flex items-start gap-2 rounded-xl bg-surface-2/60 p-2">
          <span className="mt-1 h-3 w-3 shrink-0 rounded-full ring-2 ring-surface" style={{ background: r.color }} />
          <div className="min-w-0">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold" style={{ color: r.color }}>{r.name}</span>
              <span className="arabic text-sm text-muted">{r.arabic}</span>
            </div>
            {!compact && <div className="text-xs leading-snug text-muted">{r.short}</div>}
          </div>
        </div>
      ))}
    </div>
  )
}

function Group({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="border-t border-line pt-4">
      <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted">{icon}{title}</div>
      {children}
    </div>
  )
}

export function ReaderSettingsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useSettings()
  const tr = useQuery({ queryKey: ['translations'], queryFn: getTranslations, staleTime: Infinity, enabled: open })
  const groups = useMemo(() => {
    const m = new Map<string, NonNullable<typeof tr.data>>()
    for (const t of tr.data ?? []) m.set(t.language_name, [...(m.get(t.language_name) ?? []), t])
    const langs = [...m.keys()].sort((a, b) => (a === 'english' ? -1 : b === 'english' ? 1 : a.localeCompare(b)))
    return langs.map((l) => [l, m.get(l)!] as const)
  }, [tr.data])

  return (
    <Modal open={open} onClose={onClose} title="Reading settings" wide>
      <div className="space-y-4">
        <div className="rounded-2xl border border-gold/30 bg-gold-soft/40 px-3 py-2">
          <Bismillah />
        </div>

        <Group icon={<Type size={14} />} title="Text">
          <label className="block py-1">
            <div className="mb-1 flex justify-between text-sm font-medium"><span>Arabic font size</span><span className="tabular-nums text-muted">{s.arabicSize}px</span></div>
            <input type="range" min={22} max={64} step={1} value={s.arabicSize} onChange={(e) => s.set({ arabicSize: Number(e.target.value) })} className="w-full accent-[var(--brand)]" />
          </label>
          <Toggle checked={s.wordByWord} onChange={(v) => s.set({ wordByWord: v })} label="Word by word" desc="Show meaning under each word" />
          <Toggle checked={s.showTransliteration} onChange={(v) => s.set({ showTransliteration: v })} label="Transliteration" desc="Latin-script reading line under each ayah" />
        </Group>

        <Group icon={<Palette size={14} />} title="Tajweed colours">
          <Toggle checked={s.tajweed} onChange={(v) => s.set({ tajweed: v })} label="Colour-coded tajweed" />
          {s.tajweed && (
            <>
              <Segmented
                className="my-2"
                value={s.tajweedPalette}
                onChange={(v) => s.set({ tajweedPalette: v })}
                options={[{ value: 'standard', label: 'Standard' }, { value: 'colorblind', label: 'Colour-blind safe' }]}
              />
              <TajweedLegend />
            </>
          )}
        </Group>

        <Group icon={<Languages size={14} />} title="Translation">
          <Toggle checked={s.showTranslation} onChange={(v) => s.set({ showTranslation: v })} label="Show translation" />
          {s.showTranslation && (
            <Select value={s.translationId} onChange={(e) => s.set({ translationId: Number(e.target.value) })}>
              {!tr.data && <option value={s.translationId}>Loading translations…</option>}
              {groups.map(([lang, list]) => (
                <optgroup key={lang} label={lang[0].toUpperCase() + lang.slice(1)}>
                  {list.map((t) => <option key={t.id} value={t.id}>{t.name}{t.author_name && t.author_name !== t.name ? ` — ${t.author_name}` : ''}</option>)}
                </optgroup>
              ))}
            </Select>
          )}
        </Group>

        <Group icon={<Mic2 size={14} />} title="Recitation">
          <Select value={s.reciterId} onChange={(e) => s.set({ reciterId: Number(e.target.value) })}>
            {RECITERS.map((r) => <option key={r.id} value={r.id}>{r.name} · {r.style}</option>)}
          </Select>
          <div className="mt-3 mb-1 flex items-center gap-2 text-sm font-medium"><Gauge size={14} /> Speed</div>
          <Segmented
            value={String(s.playbackRate) as (typeof SPEEDS)[number]}
            onChange={(v) => setRate(Number(v))}
            options={SPEEDS.map((x) => ({ value: x, label: `${x}×` }))}
          />
          <div className="mt-3 mb-1 flex items-center gap-2 text-sm font-medium"><Repeat size={14} /> Repeat each ayah</div>
          <Segmented
            value={String(s.repeatCount) as (typeof REPEATS)[number]}
            onChange={(v) => setRepeat(Number(v))}
            options={REPEATS.map((x) => ({ value: x, label: `${x}×` }))}
          />
        </Group>
      </div>
    </Modal>
  )
}
