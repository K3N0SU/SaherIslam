import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { Bell, BellRing, CalendarDays, Check, Compass, Crosshair, MapPin, Moon, Printer, Search, Settings2, Stars, Sun, Sunrise, Sunset } from 'lucide-react'
import { Button, Card, Input, Modal, PageHeader, Section, Segmented, Select, Spinner, Toggle, cx } from '../../components/ui'
import { toast } from '../../components/toast'
import { useSettings } from '../../stores/settings'
import { METHODS, PRAYERS, PRAYER_LABEL, detectLocation, fmtCountdown, fmtHijri, fmtTime, hijri, searchCity, timesFor, type PrayerName } from '../../lib/prayer/times'
import { requestNotificationPermission } from '../../lib/prayer/notify'
import { today } from '../../lib/firebase/data'
import { useProfileState } from '../../lib/useProfileState'
import { track } from '../../lib/track'
import { feedback, play } from '../../lib/sound'

type Loc = { lat: number; lng: number; name: string }
const FARD: PrayerName[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']

function useNow(ms = 1000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), ms)
    return () => clearInterval(t)
  }, [ms])
  return now
}

const PRAYER_ICON: Record<PrayerName, typeof Sun> = { fajr: Stars, sunrise: Sunrise, dhuhr: Sun, asr: Sun, maghrib: Sunset, isha: Moon }

function skyFor(now: Date, t: NonNullable<ReturnType<typeof timesFor>>) {
  const n = now.getTime()
  if (n < t.fajr.getTime()) return { bg: 'linear-gradient(160deg,#0b1026 0%,#1b1f4b 55%,#2d2a6e 100%)', label: 'Night', stars: true }
  if (n < t.sunrise.getTime()) return { bg: 'linear-gradient(160deg,#2b2d6e 0%,#7b4f9e 50%,#f29e8e 100%)', label: 'Dawn', stars: true }
  if (n < t.dhuhr.getTime() - 2 * 3600e3) return { bg: 'linear-gradient(160deg,#4fa3e0 0%,#7cc4f0 55%,#ffe3a3 100%)', label: 'Morning', stars: false }
  if (n < t.asr.getTime()) return { bg: 'linear-gradient(160deg,#1e88e5 0%,#4fb3f6 60%,#a7e0ff 100%)', label: 'Midday', stars: false }
  if (n < t.maghrib.getTime() - 40 * 60e3) return { bg: 'linear-gradient(160deg,#3d8fd1 0%,#f6c26b 70%,#f59e5b 100%)', label: 'Afternoon', stars: false }
  if (n < t.maghrib.getTime() + 25 * 60e3) return { bg: 'linear-gradient(160deg,#4a3b7a 0%,#e0645c 50%,#f8b26a 100%)', label: 'Sunset', stars: false }
  if (n < t.isha.getTime()) return { bg: 'linear-gradient(160deg,#1a1f4e 0%,#4b3a7a 60%,#b0566b 100%)', label: 'Dusk', stars: true }
  return { bg: 'linear-gradient(160deg,#070b1e 0%,#141a3f 60%,#252a5c 100%)', label: 'Night', stars: true }
}

export default function PrayerTimes() {
  const s = useSettings()
  const now = useNow()
  const [pickOpen, setPickOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const t = useMemo(
    () => (s.location ? timesFor(now, s.location) : null),
    [s.location, s.calcMethod, s.madhab, s.highLat, now.toDateString()],
  )

  if (!s.location || !t) {
    return (
      <div>
        <PageHeader title="Prayer times" subtitle="Set your location to see today's salah times" />
        <LocationPicker inline onPicked={(l) => s.set({ location: l })} />
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title="Prayer times"
        subtitle={<button onClick={() => setPickOpen(true)} className="inline-flex items-center gap-1 hover:text-ink"><MapPin size={14} /> {s.location.name}</button>}
        right={<Button variant="ghost" size="icon" onClick={() => setSettingsOpen(true)} aria-label="Prayer settings"><Settings2 size={20} /></Button>}
      />
      <Hero now={now} t={t} />
      <TodayList now={now} t={t} />

      <div className="mb-6 grid grid-cols-2 gap-3">
        <Card className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-soft text-brand"><Moon size={18} /></div>
          <div>
            <div className="text-xs text-muted">Middle of the night</div>
            <div className="font-bold">{fmtTime(t.middleOfNight)}</div>
          </div>
        </Card>
        <Card className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gold-soft text-gold"><Stars size={18} /></div>
          <div>
            <div className="text-xs text-muted">Last third (tahajjud)</div>
            <div className="font-bold">{fmtTime(t.lastThird)}</div>
          </div>
        </Card>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3">
        <Link to="/qibla" onClick={() => play('tap')}><Card className="flex h-full items-center gap-3"><Compass className="text-brand" /> <span className="font-semibold">Qibla finder</span></Card></Link>
        <Link to="/calendar" onClick={() => play('tap')}><Card className="flex h-full items-center gap-3"><CalendarDays className="text-gold" /> <span className="font-semibold">Hijri calendar</span></Card></Link>
      </div>

      <NotificationsCard />
      <MonthlyTable loc={s.location} />

      <Modal open={pickOpen} onClose={() => setPickOpen(false)} title="Change location">
        <LocationPicker onPicked={(l) => { s.set({ location: l }); setPickOpen(false) }} />
      </Modal>
      <Modal open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Calculation settings">
        <CalcSettings />
      </Modal>
    </div>
  )
}

function Hero({ now, t }: { now: Date; t: NonNullable<ReturnType<typeof timesFor>> }) {
  const offset = useSettings((x) => x.hijriOffset)
  const next = useMemo(() => {
    for (const p of PRAYERS) if (p !== 'sunrise' && t[p] > now) return { name: p, time: t[p] }
    const tm = timesFor(new Date(now.getTime() + 864e5))
    return tm ? { name: 'fajr' as PrayerName, time: tm.fajr } : null
  }, [now, t])
  const sky = skyFor(now, t)
  const h = hijri(now, offset)
  if (!next) return null
  const prev = [...FARD].reverse().find((p) => t[p] <= now)
  const prevTime = prev ? t[prev] : new Date(t.isha.getTime() - 864e5)
  const span = next.time.getTime() - prevTime.getTime()
  const frac = span > 0 ? 1 - (next.time.getTime() - now.getTime()) / span : 0

  return (
    <div className="relative mb-5 overflow-hidden rounded-3xl p-6 text-white shadow-lg" style={{ background: sky.bg, transition: 'background 2s' }}>
      {sky.stars && (
        <div className="pointer-events-none absolute inset-0 opacity-70">
          {Array.from({ length: 22 }, (_, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-white"
              style={{
                width: (i % 3) + 1, height: (i % 3) + 1,
                left: `${(i * 37) % 100}%`, top: `${(i * 53) % 70}%`,
                opacity: 0.4 + ((i * 7) % 6) / 10,
                animation: `pulse ${2 + (i % 4)}s ease-in-out ${i * 0.2}s infinite`,
              }}
            />
          ))}
        </div>
      )}
      <div className="geo pointer-events-none absolute inset-0" />
      <div className="relative">
        <div className="flex items-center justify-between text-sm text-white/80">
          <span>{now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'short' })}</span>
          <span>{fmtHijri(h)}</span>
        </div>
        <div className="mt-6 text-sm uppercase tracking-widest text-white/75">Next prayer · {sky.label}</div>
        <div className="mt-1 flex items-baseline gap-3">
          <span className="text-4xl font-black">{PRAYER_LABEL[next.name].en}</span>
          <span className="arabic text-2xl text-white/90">{PRAYER_LABEL[next.name].ar}</span>
        </div>
        <div className="mt-1 text-white/85">at {fmtTime(next.time)}</div>
        <div className="mt-5 font-mono text-5xl font-black tabular-nums tracking-tight drop-shadow">{fmtCountdown(next.time.getTime() - now.getTime())}</div>
        <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-white/20">
          <div className="h-full rounded-full bg-white/90 transition-all duration-1000" style={{ width: `${Math.max(0, Math.min(1, frac)) * 100}%` }} />
        </div>
      </div>
    </div>
  )
}

function TodayList({ now, t }: { now: Date; t: NonNullable<ReturnType<typeof timesFor>> }) {
  const date = today(now)
  const [prayed, setPrayed] = useProfileState<string[]>('prayed-' + date, [])
  let current: PrayerName | null = null
  for (const p of PRAYERS) if (t[p] <= now) current = p
  if (!current) current = 'isha'
  const doneCount = FARD.filter((p) => prayed.includes(p)).length

  const toggle = (p: PrayerName) => {
    if (prayed.includes(p)) {
      setPrayed((v) => v.filter((x) => x !== p))
      play('tap')
      return
    }
    setPrayed((v) => [...v, p])
    feedback('correct', [10, 30, 10])
    void track({ type: 'prayer', prayer: p, xp: 5 })
    if (doneCount + 1 === 5) setTimeout(() => { play('complete'); toast('All five prayers today. Alhamdulillah! 🌙', 'ok') }, 400)
  }

  return (
    <Section title="Today" action={<span className="text-sm font-semibold text-muted">{doneCount}/5 prayed</span>}>
      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        {PRAYERS.map((p) => {
          const Icon = PRAYER_ICON[p]
          const isCur = p === current
          const passed = t[p] <= now
          const done = prayed.includes(p)
          return (
            <div key={p} className={cx('flex items-center gap-3 border-b border-line px-4 py-3 last:border-0 transition', isCur && 'bg-brand-soft')}>
              <div className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-xl', isCur ? 'bg-brand text-brand-ink' : 'bg-surface-2 text-muted')}><Icon size={18} /></div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className={cx('font-semibold', isCur && 'text-brand')}>{PRAYER_LABEL[p].en}</span>
                  <span className="arabic text-sm text-muted">{PRAYER_LABEL[p].ar}</span>
                  {isCur && <span className="rounded-full bg-brand px-2 text-[10px] font-bold uppercase text-brand-ink">now</span>}
                </div>
              </div>
              <div className={cx('font-mono text-lg font-bold tabular-nums', !passed && !isCur && 'text-muted')}>{fmtTime(t[p])}</div>
              {p !== 'sunrise' ? (
                <button
                  onClick={() => toggle(p)}
                  disabled={!passed}
                  aria-label={`Mark ${PRAYER_LABEL[p].en} as prayed`}
                  title={passed ? 'Prayed ✓' : 'Not yet time'}
                  className={cx(
                    'grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 transition active:scale-90 disabled:opacity-30',
                    done ? 'animate-pop border-brand bg-brand text-brand-ink' : 'border-line text-transparent hover:border-brand',
                  )}
                >
                  <Check size={18} strokeWidth={3} />
                </button>
              ) : <span className="w-9" />}
            </div>
          )
        })}
      </div>
    </Section>
  )
}

function LocationPicker({ onPicked, inline }: { onPicked: (l: Loc) => void; inline?: boolean }) {
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const [searching, setSearching] = useState(false)
  const [results, setResults] = useState<Loc[] | null>(null)

  const detect = async () => {
    setBusy(true)
    try {
      const l = await detectLocation()
      feedback('correct')
      toast(`Location set: ${l.name}`, 'ok')
      onPicked(l)
    } catch {
      toast('Could not get your location. Search for your city instead.', 'error')
    } finally {
      setBusy(false)
    }
  }
  const search = async (e?: FormEvent) => {
    e?.preventDefault()
    if (q.trim().length < 2) return
    setSearching(true)
    try {
      setResults(await searchCity(q.trim()))
    } catch {
      toast('City search failed. Check your connection.', 'error')
    } finally {
      setSearching(false)
    }
  }

  const body = (
    <div className="space-y-4">
      <Button className="w-full" size="lg" onClick={detect} loading={busy}><Crosshair size={18} /> Use my current location</Button>
      <div className="flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-line" /> or search <span className="h-px flex-1 bg-line" /></div>
      <form onSubmit={search} className="flex gap-2">
        <div className="flex-1"><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="City, e.g. London" /></div>
        <Button type="submit" variant="secondary" loading={searching} aria-label="Search"><Search size={18} /></Button>
      </form>
      {results && (results.length ? (
        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line">
          {results.map((r) => (
            <button key={`${r.lat},${r.lng}`} onClick={() => { feedback('correct'); onPicked(r) }} className="flex w-full items-center gap-2 px-3 py-2.5 text-left hover:bg-surface-2">
              <MapPin size={16} className="shrink-0 text-brand" /> <span className="text-sm">{r.name}</span>
            </button>
          ))}
        </div>
      ) : <p className="text-center text-sm text-muted">No cities found.</p>)}
    </div>
  )
  if (!inline) return body
  return (
    <Card className="pattern-bg p-6">
      <div className="mb-4 text-center">
        <div className="mx-auto mb-2 grid h-14 w-14 place-items-center rounded-2xl bg-brand-soft text-brand"><MapPin size={26} /></div>
        <div className="font-bold">Where are you?</div>
        <p className="text-sm text-muted">Times are calculated on your device. Your location is only stored in your settings.</p>
      </div>
      {body}
    </Card>
  )
}

function CalcSettings() {
  const s = useSettings()
  return (
    <div className="space-y-4">
      <Select label="Calculation method" value={s.calcMethod} onChange={(e) => s.set({ calcMethod: e.target.value })}>
        {METHODS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
      </Select>
      <div>
        <div className="mb-1 text-sm font-medium text-muted">Asr calculation</div>
        <Segmented value={s.madhab} onChange={(v) => s.set({ madhab: v })} options={[{ value: 'shafi', label: 'Standard' }, { value: 'hanafi', label: 'Hanafi' }]} />
        <p className="mt-1 text-xs text-muted">Standard is the Shafi'i, Maliki and Hanbali view. The Hanafi school times Asr when an object's shadow is twice its length, so Asr is later.</p>
      </div>
      <div>
        <div className="mb-1 text-sm font-medium text-muted">High-latitude rule</div>
        <Segmented value={s.highLat} onChange={(v) => s.set({ highLat: v })} options={[{ value: 'middle', label: 'Middle of night' }, { value: 'seventh', label: '1/7 of night' }, { value: 'angle', label: 'Twilight angle' }]} />
        <p className="mt-1 text-xs text-muted">Used far north or south, where twilight may not end in summer. Follow your local mosque if unsure.</p>
      </div>
    </div>
  )
}

function NotificationsCard() {
  const s = useSettings()
  const [busy, setBusy] = useState(false)
  const toggle = async (on: boolean) => {
    if (!on) { s.set({ prayerNotifications: false }); return }
    setBusy(true)
    const ok = await requestNotificationPermission().catch(() => false)
    setBusy(false)
    if (ok) { s.set({ prayerNotifications: true }); feedback('notify'); toast('Prayer reminders on', 'ok') }
    else toast('Notifications are blocked. Allow them in your browser or phone settings.', 'error')
  }
  const test = async () => {
    const ok = await requestNotificationPermission().catch(() => false)
    if (!ok) { toast('Allow notifications first', 'error'); return }
    play('adhan')
    const title = 'Test reminder · تجربة'
    const body = 'This is how prayer reminders will look.'
    try {
      if (Capacitor.isNativePlatform()) {
        await LocalNotifications.schedule({ notifications: [{ id: 9999, title, body, schedule: { at: new Date(Date.now() + 1500) } }] })
      } else {
        const reg = await navigator.serviceWorker?.getRegistration()
        if (reg) await reg.showNotification(title, { body, icon: '/icon-192.png' })
        else new Notification(title, { body, icon: '/icon-192.png' })
      }
      toast('Test notification sent', 'ok')
    } catch {
      toast('Could not show a notification on this device', 'error')
    }
  }
  return (
    <Section title="Reminders">
      <Card>
        <Toggle checked={s.prayerNotifications} onChange={(v) => void toggle(v)} label={busy ? 'Asking permission…' : 'Prayer notifications'} desc="A reminder at each prayer time, plus 10 minutes before in the browser." />
        <div className="mt-2 flex items-center justify-between gap-2 border-t border-line pt-3">
          <span className="flex items-center gap-2 text-sm text-muted">{s.prayerNotifications ? <BellRing size={16} className="text-brand" /> : <Bell size={16} />} {s.prayerNotifications ? 'Reminders are on' : 'Reminders are off'}</span>
          <Button size="sm" variant="outline" onClick={() => void test()}>Send test</Button>
        </div>
      </Card>
    </Section>
  )
}

function MonthlyTable({ loc }: { loc: Loc }) {
  const s = useSettings()
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })
  const rows = useMemo(() => {
    const out: { date: Date; t: NonNullable<ReturnType<typeof timesFor>> }[] = []
    const d = new Date(month)
    while (d.getMonth() === month.getMonth()) {
      const t = timesFor(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12), loc)
      if (t) out.push({ date: new Date(d), t })
      d.setDate(d.getDate() + 1)
    }
    return out
  }, [month, loc, s.calcMethod, s.madhab, s.highLat])
  const todayStr = new Date().toDateString()
  const title = month.toLocaleDateString([], { month: 'long', year: 'numeric' })
  const shift = (n: number) => { play('flip'); setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1)) }

  const print = () => {
    const w = window.open('', '_blank')
    if (!w) { toast('Allow pop-ups to print', 'error'); return }
    const method = METHODS.find((m) => m.key === s.calcMethod)?.label ?? s.calcMethod
    const esc = (x: string) => x.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!)
    const head = PRAYERS.map((p) => `<th>${PRAYER_LABEL[p].en}<br><small>${PRAYER_LABEL[p].ar}</small></th>`).join('')
    const body = rows.map(({ date, t }) => {
      const h = hijri(date, s.hijriOffset)
      return `<tr><td>${date.toLocaleDateString([], { weekday: 'short', day: 'numeric' })}</td><td>${h.day} ${esc(h.monthName.en)}</td>${PRAYERS.map((p) => `<td>${fmtTime(t[p])}</td>`).join('')}</tr>`
    }).join('')
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Prayer times ${esc(title)}</title><style>
      body{font-family:system-ui,sans-serif;margin:24px;color:#111}h1{margin:0 0 4px;font-size:22px}p{margin:0 0 16px;color:#555;font-size:13px}
      table{border-collapse:collapse;width:100%;font-size:12px}th,td{border:1px solid #ccc;padding:5px 6px;text-align:center}th{background:#0f6b46;color:#fff}tr:nth-child(even) td{background:#f3f7f5}
    </style></head><body><h1>Prayer times · ${esc(title)}</h1><p>${esc(loc.name)} · ${esc(method)} · Asr: ${s.madhab === 'hanafi' ? 'Hanafi' : 'Standard'}</p>
      <table><thead><tr><th>Date</th><th>Hijri</th>${head}</tr></thead><tbody>${body}</tbody></table></body></html>`)
    w.document.close()
    w.focus()
    setTimeout(() => w.print(), 300)
  }

  return (
    <Section
      title="Monthly timetable"
      action={<Button size="sm" variant="outline" onClick={print}><Printer size={16} /> Print</Button>}
    >
      <Card className="p-0">
        <div className="flex items-center justify-between border-b border-line p-3">
          <Button size="sm" variant="ghost" onClick={() => shift(-1)}>‹ Prev</Button>
          <span className="font-bold">{title}</span>
          <Button size="sm" variant="ghost" onClick={() => shift(1)}>Next ›</Button>
        </div>
        {!rows.length ? <Spinner /> : (
          <div className="max-h-[28rem] overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-surface-2 text-xs text-muted">
                <tr>
                  <th className="px-2 py-2 text-left">Day</th>
                  {PRAYERS.map((p) => <th key={p} className="px-1.5 py-2">{PRAYER_LABEL[p].en}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map(({ date, t }) => {
                  const isToday = date.toDateString() === todayStr
                  const fri = date.getDay() === 5
                  return (
                    <tr key={date.getDate()} className={cx('border-t border-line', isToday && 'bg-brand-soft font-bold text-brand')}>
                      <td className="whitespace-nowrap px-2 py-1.5 text-left">
                        <span className={cx(fri && !isToday && 'text-gold font-semibold')}>{date.toLocaleDateString([], { weekday: 'short' })} {date.getDate()}</span>
                        <span className="ml-1 text-[10px] text-muted">{hijri(date, s.hijriOffset).day}</span>
                      </td>
                      {PRAYERS.map((p) => <td key={p} className="px-1.5 py-1.5 text-center font-mono tabular-nums">{fmtTime(t[p]).replace(/\s?[AP]M/i, '')}</td>)}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </Section>
  )
}
