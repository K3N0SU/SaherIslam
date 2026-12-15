import { create } from 'zustand'

interface BIPEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

export type Platform = 'ios-safari' | 'ios-other' | 'android' | 'desktop' | 'unknown'

interface InstallState {
  deferred: BIPEvent | null
  installed: boolean
  platform: Platform
}

const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''
const isIOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1)
const isIOSSafari = isIOS && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(ua)
const platform: Platform = isIOS ? (isIOSSafari ? 'ios-safari' : 'ios-other') : /Android/.test(ua) ? 'android' : /Windows|Macintosh|Linux|CrOS/.test(ua) ? 'desktop' : 'unknown'

export const isStandalone = () =>
  typeof window !== 'undefined' &&
  (matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true)

export const useInstall = create<InstallState>(() => ({ deferred: null, installed: isStandalone(), platform }))

if (typeof window !== 'undefined') {
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    useInstall.setState({ deferred: e as BIPEvent })
  })
  addEventListener('appinstalled', () => useInstall.setState({ installed: true, deferred: null }))
  matchMedia('(display-mode: standalone)').addEventListener('change', (e) => e.matches && useInstall.setState({ installed: true }))
}

export async function promptInstall(): Promise<boolean> {
  const d = useInstall.getState().deferred
  if (!d) return false
  await d.prompt()
  const { outcome } = await d.userChoice
  useInstall.setState({ deferred: null, installed: outcome === 'accepted' })
  return outcome === 'accepted'
}

export const canInstall = (s: InstallState) => !s.installed && (!!s.deferred || s.platform === 'ios-safari' || s.platform === 'ios-other')

const DISMISS_KEY = 'saher.installDismissed'
export const bannerDismissed = () => {
  try {
    const t = Number(localStorage.getItem(DISMISS_KEY) ?? 0)
    return Date.now() - t < 14 * 864e5
  } catch {
    return false
  }
}
export const dismissBanner = () => { try { localStorage.setItem(DISMISS_KEY, String(Date.now())) } catch {} }
