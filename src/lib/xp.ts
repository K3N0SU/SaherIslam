export function levelFromXp(xp: number) {
  let level = 1
  while (xpForLevel(level + 1) <= xp) level++
  const cur = xpForLevel(level)
  const next = xpForLevel(level + 1)
  return { level, progress: (xp - cur) / (next - cur), toNext: next - xp }
}
export const xpForLevel = (n: number) => (n <= 1 ? 0 : Math.round(100 * Math.pow(n - 1, 1.5)))

export const TITLES = [
  'Seeker', 'Student', 'Reciter', 'Learner of Tajweed', 'Devoted Reader', 'Murattil', 'Companion of the Quran', 'Haafidh-in-training', 'Scholar of Letters', 'Light Bearer',
]
export const titleFor = (level: number) => TITLES[Math.min(TITLES.length - 1, Math.floor((level - 1) / 3))]
