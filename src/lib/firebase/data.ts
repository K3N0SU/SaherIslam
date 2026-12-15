import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, increment, limit, onSnapshot, orderBy, query,
  serverTimestamp, setDoc, updateDoc, where, writeBatch, type DocumentData,
} from 'firebase/firestore'
import { db } from './config'

export type Strictness = 'kids' | 'beginner' | 'intermediate' | 'advanced'
export type AgeBand = 'kid' | 'teen' | 'adult'

export interface Profile {
  id: string
  name: string
  avatar: string
  kind: 'self' | 'child'
  ageBand: AgeBand
  strictness: Strictness
  pinHash?: string | null
  xp: number
  streak: number
  bestStreak: number
  lastActiveDate?: string
  dailyGoalMinutes: number
  createdAt?: unknown
}

export interface DailyStats {
  date: string
  minutes: number
  xp: number
  ayahsRecited: number
  ayahsReviewed: number
  ayahsMemorized: number
  lessons: number
  quizzes: number
  duas: number
  hadiths: number
  accuracySum: number
  accuracyN: number
  ruleErrors: Record<string, number>
  prayers: Record<string, boolean>
  dhikr: number
}

export const today = (d = new Date()) => {
  const y = d.getFullYear(), m = `${d.getMonth() + 1}`.padStart(2, '0'), day = `${d.getDate()}`.padStart(2, '0')
  return `${y}-${m}-${day}`
}

const userDoc = (uid: string) => doc(db, 'users', uid)
export const profilesCol = (uid: string) => collection(db, 'users', uid, 'profiles')
export const profileDoc = (uid: string, pid: string) => doc(db, 'users', uid, 'profiles', pid)
export const sub = (uid: string, pid: string, name: string) => collection(db, 'users', uid, 'profiles', pid, name)
export const subDoc = (uid: string, pid: string, name: string, id: string) => doc(db, 'users', uid, 'profiles', pid, name, id)

export async function ensureUser(uid: string, data: { displayName?: string | null; email?: string | null; phoneNumber?: string | null }) {
  const ref = userDoc(uid)
  const snap = await getDoc(ref)
  if (!snap.exists()) {
    await setDoc(ref, { ...data, createdAt: serverTimestamp() })
    await createProfile(uid, { name: data.displayName?.split(' ')[0] || 'Me', kind: 'self', ageBand: 'adult', avatar: '🌙' })
  }
}

export function watchProfiles(uid: string, cb: (p: Profile[]) => void) {
  return onSnapshot(query(profilesCol(uid), orderBy('createdAt', 'asc')), (s) =>
    cb(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Profile, 'id'>) }))),
  )
}

export const defaultStrictness = (a: AgeBand): Strictness => (a === 'kid' ? 'kids' : a === 'teen' ? 'beginner' : 'intermediate')

export async function createProfile(uid: string, p: Partial<Profile> & { name: string }) {
  const ageBand = p.ageBand ?? 'adult'
  const ref = await addDoc(profilesCol(uid), {
    name: p.name,
    avatar: p.avatar ?? '🌙',
    kind: p.kind ?? 'child',
    ageBand,
    strictness: p.strictness ?? defaultStrictness(ageBand),
    pinHash: p.pinHash ?? null,
    xp: 0, streak: 0, bestStreak: 0,
    dailyGoalMinutes: p.dailyGoalMinutes ?? (ageBand === 'kid' ? 10 : 20),
    createdAt: serverTimestamp(),
  })
  return ref.id
}
export const updateProfileDoc = (uid: string, pid: string, data: Partial<Profile>) => updateDoc(profileDoc(uid, pid), data as DocumentData)
export async function deleteProfileDoc(uid: string, pid: string) {
  for (const name of ['daily', 'activity', 'state']) {
    for (;;) {
      const s = await getDocs(query(sub(uid, pid, name), limit(400)))
      if (s.empty) break
      const b = writeBatch(db)
      s.docs.forEach((d) => b.delete(d.ref))
      await b.commit()
    }
  }
  await deleteDoc(profileDoc(uid, pid))
}

export async function deleteAllUserData(uid: string) {
  const s = await getDocs(profilesCol(uid))
  for (const d of s.docs) await deleteProfileDoc(uid, d.id)
  await deleteDoc(userDoc(uid))
}

export async function hashPin(pin: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`saher:${pin}`))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export type ActivityType = 'read' | 'listen' | 'recite' | 'review' | 'memorize' | 'lesson' | 'quiz' | 'dua' | 'hadith' | 'dhikr' | 'prayer' | 'names'

export interface ActivityInput {
  type: ActivityType
  minutes?: number
  xp?: number
  ayahs?: number
  accuracy?: number
  ruleErrors?: Record<string, number>
  prayer?: string
  count?: number
  label?: string
}

export async function logActivity(uid: string, pid: string, a: ActivityInput) {
  const date = today()
  const xp = a.xp ?? 0
  const d: Record<string, unknown> = { date, minutes: increment(a.minutes ?? 0), xp: increment(xp) }
  if (a.type === 'recite') d.ayahsRecited = increment(a.ayahs ?? 0)
  if (a.type === 'review') d.ayahsReviewed = increment(a.ayahs ?? 0)
  if (a.type === 'memorize') d.ayahsMemorized = increment(a.ayahs ?? 0)
  if (a.type === 'lesson') d.lessons = increment(1)
  if (a.type === 'quiz') d.quizzes = increment(1)
  if (a.type === 'dua') d.duas = increment(a.count ?? 1)
  if (a.type === 'hadith') d.hadiths = increment(a.count ?? 1)
  if (a.type === 'dhikr') d.dhikr = increment(a.count ?? 1)
  if (a.accuracy != null) { d.accuracySum = increment(a.accuracy); d.accuracyN = increment(1) }
  if (a.ruleErrors) d.ruleErrors = Object.fromEntries(Object.entries(a.ruleErrors).map(([k, v]) => [k, increment(v)]))
  if (a.prayer) d.prayers = { [a.prayer]: true }
  const clean = Object.fromEntries(Object.entries(a).filter(([, v]) => v !== undefined))
  const batch = writeBatch(db)
  batch.set(subDoc(uid, pid, 'daily', date), d, { merge: true })
  batch.set(doc(sub(uid, pid, 'activity')), { ...clean, date, ts: serverTimestamp() })
  await batch.commit()
  await bumpStreak(uid, pid, xp)
}

async function bumpStreak(uid: string, pid: string, xp: number) {
  const ref = profileDoc(uid, pid)
  const snap = await getDoc(ref)
  if (!snap.exists()) return
  const p = snap.data() as Profile
  const t = today()
  const y = today(new Date(Date.now() - 864e5))
  let streak = p.streak ?? 0
  if (p.lastActiveDate !== t) streak = p.lastActiveDate === y ? streak + 1 : 1
  await updateDoc(ref, { xp: increment(xp), streak, bestStreak: Math.max(p.bestStreak ?? 0, streak), lastActiveDate: t })
}

export async function getDailyRange(uid: string, pid: string, fromDate: string) {
  const s = await getDocs(query(sub(uid, pid, 'daily'), where('date', '>=', fromDate), orderBy('date', 'asc')))
  return s.docs.map((d) => d.data() as Partial<DailyStats>)
}
export async function getRecentActivity(uid: string, pid: string, n = 30) {
  const s = await getDocs(query(sub(uid, pid, 'activity'), orderBy('ts', 'desc'), limit(n)))
  return s.docs.map((d) => ({ id: d.id, ...(d.data() as ActivityInput & { date: string }) }))
}

export async function getState<T>(uid: string, pid: string, key: string): Promise<T | null> {
  const s = await getDoc(subDoc(uid, pid, 'state', key))
  return s.exists() ? (s.data().value as T) : null
}
export const setState = (uid: string, pid: string, key: string, value: unknown) =>
  setDoc(subDoc(uid, pid, 'state', key), { value, updatedAt: serverTimestamp() })
export function watchState<T>(uid: string, pid: string, key: string, cb: (v: T | null) => void) {
  return onSnapshot(subDoc(uid, pid, 'state', key), (s) => cb(s.exists() ? (s.data().value as T) : null))
}
