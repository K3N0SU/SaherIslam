import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Compass, Info, MapPin, Navigation } from 'lucide-react'
import { Button, Card, Empty, PageHeader, cx } from '../../components/ui'
import { toast } from '../../components/toast'
import { useSettings } from '../../stores/settings'
import { qiblaDirection } from '../../lib/prayer/times'
import { feedback, play } from '../../lib/sound'

const KAABA = { lat: 21.422487, lng: 39.826206 }
const ALIGN_DEG = 5

function distanceKm(lat: number, lng: number) {
  const R = 6371
  const rad = (d: number) => (d * Math.PI) / 180
  const dLat = rad(KAABA.lat - lat), dLng = rad(KAABA.lng - lng)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat)) * Math.cos(rad(KAABA.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}
const CARDINALS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
const cardinal = (deg: number) => CARDINALS[Math.round((((deg % 360) + 360) % 360) / 22.5) % 16]
const angDiff = (a: number, b: number) => ((a - b + 540) % 360) - 180

type OrientationCtor = { requestPermission?: () => Promise<'granted' | 'denied'> }
type IOSOrientationEvent = DeviceOrientationEvent & { webkitCompassHeading?: number }

type Status = 'idle' | 'starting' | 'live' | 'unsupported' | 'denied'

export default function Qibla() {
  const loc = useSettings((s) => s.location)
  const [status, setStatus] = useState<Status>('idle')
  const [heading, setHeading] = useState<number | null>(null)
  const smooth = useRef<number | null>(null)
  const [display, setDisplay] = useState(0)
  const aligned = useRef(false)
  const [isAligned, setIsAligned] = useState(false)
  const cleanup = useRef<(() => void) | null>(null)

  const bearing = loc ? qiblaDirection(loc.lat, loc.lng) : 0

  useEffect(() => () => cleanup.current?.(), [])

  useEffect(() => {
    if (heading == null) return
    const ok = Math.abs(angDiff(bearing, heading)) <= ALIGN_DEG
    if (ok && !aligned.current) { feedback('correct', [30, 40, 30]) }
    aligned.current = ok
    setIsAligned(ok)
  }, [heading, bearing])

  const onHeading = (h: number) => {
    const norm = ((h % 360) + 360) % 360
    const prev = smooth.current
    const next = prev == null ? norm : prev + angDiff(norm, ((prev % 360) + 360) % 360) * 0.35
    smooth.current = next
    setDisplay(next)
    setHeading(norm)
  }

  const start = async () => {
    play('start')
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) { setStatus('unsupported'); return }
    setStatus('starting')
    const ctor = DeviceOrientationEvent as unknown as OrientationCtor
    if (typeof ctor.requestPermission === 'function') {
      try {
        const r = await ctor.requestPermission()
        if (r !== 'granted') { setStatus('denied'); return }
      } catch {
        setStatus('denied'); return
      }
    }
    let got = false
    const handleIOS = (e: Event) => {
      const ev = e as IOSOrientationEvent
      if (typeof ev.webkitCompassHeading === 'number') { got = true; onHeading(ev.webkitCompassHeading); setStatus('live') }
    }
    const handleAbs = (e: Event) => {
      const ev = e as DeviceOrientationEvent
      if (ev.alpha == null) return
      if (e.type === 'deviceorientation' && !ev.absolute) return
      got = true
      onHeading(360 - ev.alpha)
      setStatus('live')
    }
    const hasAbsEvent = 'ondeviceorientationabsolute' in window
    window.addEventListener('deviceorientation', handleIOS, true)
    if (hasAbsEvent) window.addEventListener('deviceorientationabsolute', handleAbs, true)
    else window.addEventListener('deviceorientation', handleAbs, true)
    cleanup.current = () => {
      window.removeEventListener('deviceorientation', handleIOS, true)
      window.removeEventListener('deviceorientationabsolute', handleAbs, true)
      window.removeEventListener('deviceorientation', handleAbs, true)
    }
    setTimeout(() => {
      if (!got) { setStatus('unsupported'); cleanup.current?.(); toast('No compass found on this device. Showing the bearing instead.', 'info') }
    }, 2500)
  }

  if (!loc) {
    return (
      <div>
        <PageHeader title="Qibla" back />
        <Empty icon="🧭" title="Set your location first" desc="The Qibla direction depends on where you are." action={<Link to="/prayer-times"><Button>Set location</Button></Link>} />
      </div>
    )
  }

  const live = status === 'live' && heading != null
  const dialRot = live ? -display : 0
  const km = distanceKm(loc.lat, loc.lng)
  const diff = live ? angDiff(bearing, heading!) : 0

  return (
    <div>
      <PageHeader title="Qibla" subtitle={<span className="inline-flex items-center gap-1"><MapPin size={14} /> {loc.name}</span>} back />

      <Card className={cx('relative overflow-hidden p-6 transition-colors duration-500', isAligned && 'border-ok')}>
        <div className={cx('pointer-events-none absolute inset-0 transition-opacity duration-700', isAligned ? 'opacity-100' : 'opacity-0')} style={{ background: 'radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--ok, #16a34a) 22%, transparent), transparent 65%)' }} />
        <div className="relative mx-auto aspect-square w-full max-w-[20rem]">
          <div className="absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-1">
            <div className={cx('h-0 w-0 border-x-[10px] border-t-[16px] border-x-transparent transition-colors', isAligned ? 'border-t-ok' : 'border-t-brand')} />
          </div>
          <div className="absolute inset-0 rounded-full" style={{ transform: `rotate(${dialRot}deg)`, transition: live ? 'transform 120ms linear' : 'transform .6s' }}>
            <svg viewBox="0 0 200 200" className="h-full w-full">
              <circle cx="100" cy="100" r="96" fill="var(--surface-2)" stroke="var(--line)" strokeWidth="2" />
              <circle cx="100" cy="100" r="78" fill="none" stroke="var(--line)" strokeWidth="1" strokeDasharray="2 4" />
              {Array.from({ length: 72 }, (_, i) => {
                const a = (i * 5 * Math.PI) / 180
                const long = i % 6 === 0
                const r1 = long ? 84 : 88
                return <line key={i} x1={100 + Math.sin(a) * r1} y1={100 - Math.cos(a) * r1} x2={100 + Math.sin(a) * 94} y2={100 - Math.cos(a) * 94} stroke="var(--muted)" strokeOpacity={long ? 0.8 : 0.35} strokeWidth={long ? 1.5 : 1} />
              })}
              {(['N', 'E', 'S', 'W'] as const).map((c, i) => {
                const a = (i * 90 * Math.PI) / 180
                return <text key={c} x={100 + Math.sin(a) * 70} y={100 - Math.cos(a) * 70 + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill={c === 'N' ? 'var(--danger)' : 'var(--ink)'}>{c}</text>
              })}
              <g transform={`rotate(${bearing} 100 100)`}>
                <line x1="100" y1="100" x2="100" y2="30" stroke={isAligned ? 'var(--ok, #16a34a)' : 'var(--gold)'} strokeWidth="4" strokeLinecap="round" />
                <circle cx="100" cy="100" r="6" fill="var(--ink)" />
                <g transform="translate(100 22)">
                  <g transform={`rotate(${-bearing - dialRot})`}>
                    <rect x="-11" y="-11" width="22" height="22" rx="3" fill={isAligned ? 'var(--ok, #16a34a)' : '#111'} style={{ transition: 'fill .4s' }} />
                    <rect x="-11" y="-5" width="22" height="3.5" fill="var(--gold)" />
                  </g>
                </g>
              </g>
            </svg>
          </div>
        </div>

        <div className="relative mt-6 text-center">
          {live ? (
            isAligned ? (
              <div className="animate-pop">
                <div className="text-2xl font-black text-ok">Facing the Qibla</div>
                <div className="text-sm text-muted">Hold steady. You are within {ALIGN_DEG}°.</div>
              </div>
            ) : (
              <div>
                <div className="text-2xl font-black">Turn {diff > 0 ? 'right' : 'left'} {Math.abs(Math.round(diff))}°</div>
                <div className="text-sm text-muted">Heading {Math.round(heading!)}° {cardinal(heading!)}</div>
              </div>
            )
          ) : (
            <div>
              <div className="text-4xl font-black">{bearing.toFixed(1)}°</div>
              <div className="text-sm text-muted">from true north ({cardinal(bearing)})</div>
            </div>
          )}
        </div>
      </Card>

      <div className="my-4 grid grid-cols-2 gap-3">
        <Card>
          <div className="text-xs text-muted">Qibla bearing</div>
          <div className="text-xl font-bold">{bearing.toFixed(1)}° <span className="text-sm text-muted">{cardinal(bearing)}</span></div>
        </Card>
        <Card>
          <div className="text-xs text-muted">Distance to Makkah</div>
          <div className="text-xl font-bold">{Math.round(km).toLocaleString()} km</div>
        </Card>
      </div>

      {status !== 'live' && (
        <Card className="mb-4">
          {status === 'idle' || status === 'starting' ? (
            <div className="space-y-3 text-center">
              <p className="text-sm text-muted">On a phone, start the live compass and turn until the Kaaba turns green.</p>
              <Button size="lg" className="w-full" loading={status === 'starting'} onClick={() => void start()}><Compass size={18} /> Start compass</Button>
            </div>
          ) : (
            <div className="flex gap-3 text-sm">
              <Info className="mt-0.5 shrink-0 text-brand" size={18} />
              <div className="space-y-1.5">
                <p className="font-semibold">{status === 'denied' ? 'Motion access was not allowed.' : 'No live compass on this device.'}</p>
                <p className="text-muted">Use a physical compass or your phone's compass app: face north, then turn clockwise <b className="text-ink">{bearing.toFixed(0)}°</b> (towards {cardinal(bearing)}).</p>
                <p className="text-muted">Tip: magnetic north differs slightly from true north in some places, and metal or electronics nearby can disturb a compass.</p>
                {status === 'denied' && <Button size="sm" variant="outline" onClick={() => void start()}>Try again</Button>}
              </div>
            </div>
          )}
        </Card>
      )}
      {status === 'live' && (
        <p className="flex items-center justify-center gap-2 text-center text-xs text-muted"><Navigation size={14} /> Hold the phone flat. If the reading drifts, move it in a figure-eight to calibrate.</p>
      )}
    </div>
  )
}
