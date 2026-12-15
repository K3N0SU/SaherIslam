import { useCallback, useEffect, useRef, useState } from 'react'
import { RotateCcw, Trophy, Volume2, VolumeX } from 'lucide-react'
import { Button, Card, Modal, PageHeader, cx } from '../../components/ui'
import { useSettings } from '../../stores/settings'
import { useProfileState } from '../../lib/useProfileState'
import { track } from '../../lib/track'
import { haptic, play } from '../../lib/sound'

const PRESETS = [
  { key: 'subhanallah', label: 'SubhanAllah', meaning: 'Glory be to Allah', hue: ['#0f6b46', '#2fb37b'] },
  { key: 'alhamdulillah', label: 'Alhamdulillah', meaning: 'All praise is for Allah', hue: ['#1e4f8f', '#3b82c4'] },
  { key: 'allahuakbar', label: 'Allahu Akbar', meaning: 'Allah is the Greatest', hue: ['#7a3e9d', '#b06ad6'] },
  { key: 'tahlil', label: 'La ilaha illa Allah', meaning: 'There is no god but Allah', hue: ['#8a5a0b', '#d49a2a'] },
  { key: 'istighfar', label: 'Astaghfirullah', meaning: "I seek Allah's forgiveness", hue: ['#0e5e6f', '#2aa3b8'] },
  { key: 'salawat', label: "Allahumma salli 'ala Muhammad", meaning: 'O Allah, send blessings upon Muhammad ﷺ', hue: ['#8f2d4a', '#d0577a'] },
] as const
type PresetKey = (typeof PRESETS)[number]['key']
const TARGETS = [33, 99, 100] as const
const BEADS = 33

export default function Tasbih() {
  const sounds = useSettings((s) => s.sounds)
  const setSettings = useSettings((s) => s.set)
  const [presetKey, setPresetKey] = useState<PresetKey>('subhanallah')
  const [target, setTarget] = useState<number>(33)
  const [count, setCount] = useState(0)
  const [sets, setSets] = useState(0)
  const [celebrate, setCelebrate] = useState(false)
  const [customOpen, setCustomOpen] = useState(false)
  const [customVal, setCustomVal] = useState('500')
  const [total, setTotal] = useProfileState<number>('tasbihTotal', 0)
  const [ripple, setRipple] = useState(0)

  const pending = useRef(0)
  const flushTimer = useRef<number | null>(null)
  const flush = useCallback(() => {
    if (flushTimer.current) { clearTimeout(flushTimer.current); flushTimer.current = null }
    const n = pending.current
    if (!n) return
    pending.current = 0
    setTotal((t) => t + n)
  }, [setTotal])
  useEffect(() => () => flush(), [flush])

  const preset = PRESETS.find((p) => p.key === presetKey)!

  const countRef = useRef(0)
  countRef.current = count
  const tap = useCallback(() => {
    setCelebrate(false)
    const prev = countRef.current
    const c = prev >= target ? 1 : prev + 1
    countRef.current = c
    setCount(c)
    if (c === target) {
      play('countDone')
      haptic([30, 50, 30, 50, 60])
      setSets((s) => s + 1)
      setCelebrate(true)
      void track({ type: 'dhikr', count: target, xp: Math.max(2, Math.min(25, Math.round(target / 10))), label: preset.label })
    } else if (c % BEADS === 0) {
      play('countDone')
      haptic([20, 30, 20])
    } else {
      play('count')
      haptic(8)
    }
    setRipple((r) => r + 1)
    pending.current += 1
    if (flushTimer.current) clearTimeout(flushTimer.current)
    flushTimer.current = window.setTimeout(flush, 1500)
  }, [target, preset.label, flush])

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.code === 'Space' || e.code === 'Enter') && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); tap() }
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [tap])

  const reset = () => { play('stop'); haptic(15); setCount(0); setSets(0); setCelebrate(false) }
  const choosePreset = (k: PresetKey) => { play('flip'); setPresetKey(k); setCount(0); setSets(0); setCelebrate(false) }
  const chooseTarget = (t: number) => { play('tap'); setTarget(t); setCount(0); setCelebrate(false) }

  const inRound = count === 0 ? 0 : ((count - 1) % BEADS) + 1
  const round = count === 0 ? 0 : Math.floor((count - 1) / BEADS)
  const rotation = -count * (360 / BEADS)
  const pct = Math.min(1, count / target)
  const R = 128

  return (
    <div>
      <PageHeader
        title="Tasbih"
        subtitle={<span>Lifetime: <b className="text-ink tabular-nums">{(total + pending.current).toLocaleString()}</b> remembrances</span>}
        back
        right={<Button variant="ghost" size="icon" aria-label="Toggle sound" onClick={() => setSettings({ sounds: !sounds })}>{sounds ? <Volume2 size={20} /> : <VolumeX size={20} />}</Button>}
      />

      <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {PRESETS.map((p) => (
          <button
            key={p.key}
            onClick={() => choosePreset(p.key)}
            className={cx('shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition active:scale-95', presetKey === p.key ? 'text-white shadow-md' : 'bg-surface-2 text-muted hover:text-ink')}
            style={presetKey === p.key ? { background: `linear-gradient(135deg, ${p.hue[0]}, ${p.hue[1]})` } : undefined}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div
        className="relative overflow-hidden rounded-[2rem] p-4 text-white shadow-xl transition-[background] duration-700"
        style={{ background: `radial-gradient(circle at 50% 35%, ${preset.hue[1]} 0%, ${preset.hue[0]} 55%, #0a1512 120%)` }}
      >
        <div className="geo pointer-events-none absolute inset-0" />
        <div className="relative text-center">
          <div className="text-xl font-extrabold">{preset.label}</div>
          <div className="text-sm text-white/75">{preset.meaning}</div>
        </div>

        <button
          onClick={tap}
          aria-label="Count"
          className="relative mx-auto mt-2 block aspect-square w-full max-w-[22rem] select-none rounded-full outline-none"
          style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}
        >
          <svg viewBox="-160 -160 320 320" className="absolute inset-0 h-full w-full">
            <defs>
              <radialGradient id="bead-on" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#fff8dc" />
                <stop offset="45%" stopColor="#f0c75e" />
                <stop offset="100%" stopColor="#8a6414" />
              </radialGradient>
              <radialGradient id="bead-off" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="rgba(255,255,255,.55)" />
                <stop offset="100%" stopColor="rgba(255,255,255,.08)" />
              </radialGradient>
            </defs>
            <circle r={150} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth={4} />
            <circle
              r={150}
              fill="none"
              stroke="#f0c75e"
              strokeWidth={4}
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 150}
              strokeDashoffset={2 * Math.PI * 150 * (1 - pct)}
              transform="rotate(-90)"
              style={{ transition: 'stroke-dashoffset .35s ease-out' }}
            />
            <g style={{ transform: `rotate(${rotation}deg)`, transition: 'transform .35s cubic-bezier(.3,1.4,.5,1)' }}>
              <circle r={R} fill="none" stroke="rgba(255,255,255,.25)" strokeWidth={1.5} />
              {Array.from({ length: BEADS }, (_, i) => {
                const a = (i * 2 * Math.PI) / BEADS
                const lit = i < inRound
                const isLast = i === inRound - 1
                return (
                  <circle
                    key={i}
                    cx={Math.sin(a) * R}
                    cy={-Math.cos(a) * R}
                    r={isLast ? 12 : 10}
                    fill={lit ? 'url(#bead-on)' : 'url(#bead-off)'}
                    style={{ transition: 'r .2s, fill .2s' }}
                  />
                )
              })}
            </g>
            <path d="M0 -146 l-7 -12 h14 z" fill="#fff" opacity={0.85} />
          </svg>
          <div className="absolute inset-0 grid place-items-center">
            <div className="flex flex-col items-center">
              <span key={ripple} className="animate-pop text-7xl font-black tabular-nums drop-shadow-lg">{count}</span>
              <span className="text-sm font-semibold text-white/75">of {target}{target > BEADS ? ` · round ${round + 1}` : ''}</span>
            </div>
          </div>
          <span key={'r' + ripple} className="pointer-events-none absolute inset-[22%] rounded-full bg-white/10" style={{ animation: ripple ? 'tasbih-ripple .5s ease-out forwards' : undefined }} />
        </button>

        {celebrate && (
          <div className="animate-pop relative mx-auto -mt-2 mb-2 flex w-fit items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-sm font-bold backdrop-blur">
            <Trophy size={16} className="text-amber-300" /> {target} complete! Tap to start again
          </div>
        )}
        <p className="relative text-center text-xs text-white/60">Tap anywhere on the beads{typeof window !== 'undefined' && matchMedia('(pointer: fine)').matches ? ' or press Space' : ''}</p>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <div className="flex flex-1 rounded-xl bg-surface-2 p-1">
          {TARGETS.map((t) => (
            <button key={t} onClick={() => chooseTarget(t)} className={cx('flex-1 rounded-lg py-1.5 text-sm font-semibold transition', target === t ? 'bg-surface text-ink shadow-sm' : 'text-muted')}>{t}</button>
          ))}
          <button onClick={() => { play('tap'); setCustomOpen(true) }} className={cx('flex-1 rounded-lg py-1.5 text-sm font-semibold transition', !TARGETS.includes(target as (typeof TARGETS)[number]) ? 'bg-surface text-ink shadow-sm' : 'text-muted')}>
            {!TARGETS.includes(target as (typeof TARGETS)[number]) ? target : 'Custom'}
          </button>
        </div>
        <Button variant="outline" size="icon" onClick={reset} aria-label="Reset" sound={false}><RotateCcw size={18} /></Button>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <Card className="text-center"><div className="text-2xl font-black tabular-nums">{count}</div><div className="text-xs text-muted">This set</div></Card>
        <Card className="text-center"><div className="text-2xl font-black tabular-nums">{sets}</div><div className="text-xs text-muted">Sets done</div></Card>
        <Card className="text-center"><div className="text-2xl font-black tabular-nums">{(total + pending.current).toLocaleString()}</div><div className="text-xs text-muted">Lifetime</div></Card>
      </div>

      <p className="mt-4 text-center text-xs text-muted">After each prayer it is sunnah to say SubhanAllah 33, Alhamdulillah 33 and Allahu Akbar 34 times (Sahih Muslim). See "After salah" in Duas for the full adhkar.</p>

      <Modal open={customOpen} onClose={() => setCustomOpen(false)} title="Custom target">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const n = Math.round(Number(customVal))
            if (n >= 1 && n <= 100000) { chooseTarget(n); setCustomOpen(false) }
          }}
          className="space-y-3"
        >
          <input
            type="number"
            min={1}
            max={100000}
            inputMode="numeric"
            value={customVal}
            onChange={(e) => setCustomVal(e.target.value)}
            className="h-14 w-full rounded-xl border border-line bg-surface px-4 text-center text-2xl font-bold text-ink outline-none focus:border-brand"
            autoFocus
          />
          <div className="flex flex-wrap justify-center gap-2">
            {[7, 10, 50, 300, 1000].map((n) => <button type="button" key={n} onClick={() => setCustomVal(String(n))} className="rounded-full bg-surface-2 px-3 py-1 text-sm font-semibold">{n}</button>)}
          </div>
          <Button type="submit" className="w-full">Set target</Button>
        </form>
      </Modal>

      <style>{`@keyframes tasbih-ripple { 0% { transform: scale(.7); opacity: .7 } 100% { transform: scale(1.5); opacity: 0 } }`}</style>
    </div>
  )
}
