import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Theme = 'light' | 'dark' | 'sepia' | 'system'
export interface Settings {
  theme: Theme
  tajweed: boolean
  tajweedPalette: 'standard' | 'colorblind'
  translationId: number
  showTranslation: boolean
  showTransliteration: boolean
  wordByWord: boolean
  arabicSize: number
  reciterId: number
  playbackRate: number
  repeatCount: number
  calcMethod: string
  madhab: 'shafi' | 'hanafi'
  highLat: 'middle' | 'seventh' | 'angle'
  location: { lat: number; lng: number; name: string } | null
  prayerNotifications: boolean
  adhanSound: 'chime' | 'soft' | 'none'
  sounds: boolean
  haptics: boolean
  hijriOffset: number
  set: (p: Partial<Settings>) => void
}

export const useSettings = create<Settings>()(
  persist(
    (set) => ({
      theme: 'system',
      tajweed: true,
      tajweedPalette: 'standard',
      translationId: 20,
      showTranslation: true,
      showTransliteration: false,
      wordByWord: false,
      arabicSize: 34,
      reciterId: 7,
      playbackRate: 1,
      repeatCount: 1,
      calcMethod: 'NorthAmerica',
      madhab: 'shafi',
      highLat: 'middle',
      location: null,
      prayerNotifications: false,
      adhanSound: 'chime',
      sounds: true,
      haptics: true,
      hijriOffset: 0,
      set: (p) => set(p),
    }),
    { name: 'saher.settings' },
  ),
)

export function applyTheme(theme: Theme) {
  const t = theme === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : theme
  document.documentElement.dataset.theme = t
  document
    .querySelector('meta[name=theme-color]')
    ?.setAttribute('content', t === 'dark' ? '#0b1511' : t === 'sepia' ? '#7a4f1d' : '#0f6b46')
}
