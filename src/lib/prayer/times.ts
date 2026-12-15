import { CalculationMethod, Coordinates, HighLatitudeRule, Madhab, PrayerTimes, Qibla, SunnahTimes, type CalculationParameters } from 'adhan'
import { useSettings } from '../../stores/settings'

export const METHODS: { key: keyof typeof CalculationMethod; label: string }[] = [
  { key: 'NorthAmerica', label: 'ISNA (North America)' },
  { key: 'MuslimWorldLeague', label: 'Muslim World League' },
  { key: 'Egyptian', label: 'Egyptian General Authority' },
  { key: 'Karachi', label: 'University of Islamic Sciences, Karachi' },
  { key: 'UmmAlQura', label: 'Umm al-Qura, Makkah' },
  { key: 'Dubai', label: 'Dubai' },
  { key: 'Qatar', label: 'Qatar' },
  { key: 'Kuwait', label: 'Kuwait' },
  { key: 'MoonsightingCommittee', label: 'Moonsighting Committee' },
  { key: 'Singapore', label: 'Singapore' },
  { key: 'Turkey', label: 'Diyanet (Turkey)' },
  { key: 'Tehran', label: 'Tehran' },
]

export const PRAYERS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'] as const
export type PrayerName = (typeof PRAYERS)[number]
export const PRAYER_LABEL: Record<PrayerName, { en: string; ar: string }> = {
  fajr: { en: 'Fajr', ar: 'الفجر' },
  sunrise: { en: 'Sunrise', ar: 'الشروق' },
  dhuhr: { en: 'Dhuhr', ar: 'الظهر' },
  asr: { en: 'Asr', ar: 'العصر' },
  maghrib: { en: 'Maghrib', ar: 'المغرب' },
  isha: { en: 'Isha', ar: 'العشاء' },
}

export function params(): CalculationParameters {
  const s = useSettings.getState()
  const factory = (CalculationMethod as unknown as Record<string, () => CalculationParameters>)[s.calcMethod] ?? CalculationMethod.MuslimWorldLeague
  const p = factory()
  p.madhab = s.madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi
  p.highLatitudeRule = s.highLat === 'seventh' ? HighLatitudeRule.SeventhOfTheNight : s.highLat === 'angle' ? HighLatitudeRule.TwilightAngle : HighLatitudeRule.MiddleOfTheNight
  return p
}

export function timesFor(date: Date, loc = useSettings.getState().location) {
  if (!loc) return null
  const pt = new PrayerTimes(new Coordinates(loc.lat, loc.lng), date, params())
  const sunnah = new SunnahTimes(pt)
  const map: Record<PrayerName, Date> = { fajr: pt.fajr, sunrise: pt.sunrise, dhuhr: pt.dhuhr, asr: pt.asr, maghrib: pt.maghrib, isha: pt.isha }
  return { ...map, middleOfNight: sunnah.middleOfTheNight, lastThird: sunnah.lastThirdOfTheNight }
}

export function nextPrayer(now = new Date()) {
  const t = timesFor(now)
  if (!t) return null
  for (const p of PRAYERS) if (p !== 'sunrise' && t[p] > now) return { name: p, time: t[p] }
  const tm = timesFor(new Date(now.getTime() + 864e5))!
  return { name: 'fajr' as PrayerName, time: tm.fajr }
}
export function currentPrayer(now = new Date()): PrayerName | null {
  const t = timesFor(now)
  if (!t) return null
  let cur: PrayerName | null = null
  for (const p of PRAYERS) if (t[p] <= now) cur = p
  return cur ?? 'isha'
}

export const qiblaDirection = (lat: number, lng: number) => Qibla(new Coordinates(lat, lng))
export const fmtTime = (d: Date) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
export function fmtCountdown(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60
  return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m ${String(sec).padStart(2, '0')}s`
}

export async function detectLocation(): Promise<{ lat: number; lng: number; name: string }> {
  const pos = await new Promise<GeolocationPosition>((res, rej) =>
    navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: false, timeout: 15000 }),
  )
  const { latitude: lat, longitude: lng } = pos.coords
  let name = `${lat.toFixed(2)}, ${lng.toFixed(2)}`
  try {
    const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`)
    const j = await r.json()
    name = [j.city || j.locality, j.countryName].filter(Boolean).join(', ') || name
  } catch {}
  return { lat, lng, name }
}

export async function searchCity(q: string) {
  const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=en`)
  const j = (await r.json()) as { results?: { name: string; latitude: number; longitude: number; country?: string; admin1?: string }[] }
  return (j.results ?? []).map((c) => ({ lat: c.latitude, lng: c.longitude, name: [c.name, c.admin1, c.country].filter(Boolean).join(', ') }))
}

export function hijri(date = new Date(), offsetDays = useSettings.getState().hijriOffset) {
  const d = new Date(date.getTime() + offsetDays * 864e5)
  const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' })
  const parts = Object.fromEntries(f.formatToParts(d).map((p) => [p.type, p.value]))
  const month = Number(parts.month)
  return { day: Number(parts.day), month, year: Number(String(parts.year).replace(/\D/g, '')), monthName: HIJRI_MONTHS[month - 1] }
}
export const HIJRI_MONTHS = [
  { en: 'Muharram', ar: 'مُحَرَّم' }, { en: 'Safar', ar: 'صَفَر' }, { en: 'Rabi al-Awwal', ar: 'رَبِيع الأَوَّل' },
  { en: 'Rabi al-Thani', ar: 'رَبِيع الآخِر' }, { en: 'Jumada al-Ula', ar: 'جُمَادَى الأُولَى' }, { en: 'Jumada al-Akhirah', ar: 'جُمَادَى الآخِرَة' },
  { en: 'Rajab', ar: 'رَجَب' }, { en: "Sha'ban", ar: 'شَعْبَان' }, { en: 'Ramadan', ar: 'رَمَضَان' },
  { en: 'Shawwal', ar: 'شَوَّال' }, { en: "Dhu al-Qi'dah", ar: 'ذُو القَعْدَة' }, { en: 'Dhu al-Hijjah', ar: 'ذُو الحِجَّة' },
]
export const fmtHijri = (h: ReturnType<typeof hijri>) => `${h.day} ${h.monthName.en} ${h.year} AH`
