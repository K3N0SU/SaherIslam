import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { useSettings } from '../../stores/settings'
import { PRAYERS, PRAYER_LABEL, fmtTime, timesFor } from './times'
import { play } from '../sound'

let timers: number[] = []
const native = () => Capacitor.isNativePlatform()

export async function requestNotificationPermission(): Promise<boolean> {
  if (native()) {
    const r = await LocalNotifications.requestPermissions()
    return r.display === 'granted'
  }
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  return (await Notification.requestPermission()) === 'granted'
}

async function show(title: string, body: string) {
  play('adhan')
  try {
    const reg = await navigator.serviceWorker?.getRegistration()
    if (reg) await reg.showNotification(title, { body, icon: '/icon-192.png', badge: '/icon-192.png', tag: title })
    else new Notification(title, { body, icon: '/icon-192.png' })
  } catch {}
}

export async function schedulePrayerNotifications() {
  timers.forEach(clearTimeout)
  timers = []
  const s = useSettings.getState()
  if (!s.prayerNotifications || !s.location) {
    if (native()) await LocalNotifications.cancel({ notifications: (await LocalNotifications.getPending()).notifications.map((n) => ({ id: n.id })) }).catch(() => undefined)
    return
  }
  const now = Date.now()
  if (native()) {
    const pending = await LocalNotifications.getPending()
    if (pending.notifications.length) await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) })
    const list = []
    for (let d = 0; d < 7; d++) {
      const t = timesFor(new Date(now + d * 864e5))
      if (!t) break
      for (const [i, p] of PRAYERS.entries()) {
        if (p === 'sunrise' || t[p].getTime() < now) continue
        list.push({
          id: d * 10 + i + 1,
          title: `${PRAYER_LABEL[p].en} · ${PRAYER_LABEL[p].ar}`,
          body: `It's time for ${PRAYER_LABEL[p].en} (${fmtTime(t[p])}). Hayya ʿala-ṣ-ṣalāh.`,
          schedule: { at: t[p], allowWhileIdle: true },
          sound: 'default',
        })
      }
    }
    await LocalNotifications.schedule({ notifications: list })
    return
  }
  const t = timesFor(new Date())
  if (!t) return
  for (const p of PRAYERS) {
    if (p === 'sunrise') continue
    const ms = t[p].getTime() - now
    if (ms > 0 && ms < 864e5) {
      timers.push(window.setTimeout(() => show(`${PRAYER_LABEL[p].en} · ${PRAYER_LABEL[p].ar}`, `It's time for ${PRAYER_LABEL[p].en} prayer.`), ms))
      if (ms > 10 * 60e3) timers.push(window.setTimeout(() => show(`${PRAYER_LABEL[p].en} in 10 minutes`, 'Time to make wudu.'), ms - 10 * 60e3))
    }
  }
  const mid = new Date(); mid.setHours(24, 0, 30, 0)
  timers.push(window.setTimeout(() => void schedulePrayerNotifications(), mid.getTime() - now))
}

export function startPrayerReminders() {
  void schedulePrayerNotifications()
  return useSettings.subscribe((s, p) => {
    if (s.prayerNotifications !== p.prayerNotifications || s.location !== p.location || s.calcMethod !== p.calcMethod || s.madhab !== p.madhab) void schedulePrayerNotifications()
  })
}
