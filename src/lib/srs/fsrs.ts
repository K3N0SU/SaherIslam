import { createEmptyCard, fsrs, Rating, State, type Card, type Grade } from 'ts-fsrs'

export interface HifzCard {
  due: number
  stability: number
  difficulty: number
  scheduled_days: number
  learning_steps: number
  reps: number
  lapses: number
  state: number
  last_review?: number
}
export type HifzCards = Record<string, HifzCard>

export { Rating }
export type HifzGrade = Grade
export const GRADES: { grade: Grade; label: string; hint: string; tone: string }[] = [
  { grade: Rating.Again, label: 'Again', hint: 'Forgot it', tone: 'danger' },
  { grade: Rating.Hard, label: 'Hard', hint: 'Many slips', tone: 'gold' },
  { grade: Rating.Good, label: 'Good', hint: 'Mostly fine', tone: 'brand' },
  { grade: Rating.Easy, label: 'Easy', hint: 'Fluent', tone: 'ok' },
]

const scheduler = fsrs({ request_retention: 0.9, maximum_interval: 3650, enable_fuzz: true })

function toCard(c: HifzCard): Card {
  return {
    due: new Date(c.due),
    stability: c.stability,
    difficulty: c.difficulty,
    scheduled_days: c.scheduled_days,
    learning_steps: c.learning_steps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state as State,
    last_review: c.last_review ? new Date(c.last_review) : undefined,
  }
}
function fromCard(c: Card): HifzCard {
  const out: HifzCard = {
    due: c.due.getTime(),
    stability: c.stability,
    difficulty: c.difficulty,
    scheduled_days: c.scheduled_days,
    learning_steps: c.learning_steps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state,
  }
  if (c.last_review) out.last_review = new Date(c.last_review).getTime()
  return out
}

export function newCard(now = new Date()): HifzCard {
  return fromCard(createEmptyCard(now))
}

export function review(card: HifzCard | undefined, rating: Grade, now = new Date()): HifzCard {
  const c = toCard(card ?? newCard(now))
  return fromCard(scheduler.next(c, now, rating).card)
}

export function dueCards(map: HifzCards, now = Date.now()): string[] {
  return Object.entries(map)
    .filter(([, c]) => c.due <= now)
    .sort((a, b) => a[1].due - b[1].due || compareKeys(a[0], b[0]))
    .map(([k]) => k)
}

export function strength(card: HifzCard | undefined, now = new Date()): number {
  if (!card || card.state === State.New || !card.last_review) return 0
  try {
    const r = scheduler.retrievability(toCard(card), now)
    const maturity = Math.min(1, card.stability / 21)
    const v = r * (0.55 + 0.45 * maturity)
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0
  } catch {
    return 0
  }
}

export function compareKeys(a: string, b: string) {
  const [ac, av] = a.split(':').map(Number)
  const [bc, bv] = b.split(':').map(Number)
  return ac - bc || av - bv
}

export function reviewMany(map: HifzCards, keys: string[], rating: Grade, now = new Date()): HifzCards {
  const next = { ...map }
  for (const k of keys) next[k] = review(map[k], rating, now)
  return next
}

export function fmtDue(card: HifzCard, now = Date.now()) {
  const d = card.due - now
  if (d <= 0) return 'due now'
  const m = d / 60000
  if (m < 60) return `in ${Math.round(m)} min`
  const h = m / 60
  if (h < 24) return `in ${Math.round(h)} h`
  const days = h / 24
  if (days < 30) return `in ${Math.round(days)} d`
  return `in ${Math.round(days / 30)} mo`
}
