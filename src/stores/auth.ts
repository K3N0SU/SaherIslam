import { getRedirectResult, onAuthStateChanged, type User } from 'firebase/auth'
import { create } from 'zustand'
import { auth, firebaseReady } from '../lib/firebase/config'
import { ensureUser, watchProfiles, type Profile } from '../lib/firebase/data'

interface AuthState {
  user: User | null
  version: number
  loading: boolean
  profiles: Profile[]
  activeId: string | null
  unlockedId: string | null
  setActive: (id: string) => void
  unlock: (id: string | null) => void
  refreshUser: () => Promise<void>
}

const ACTIVE_KEY = 'saher.activeProfile'

export const useAuth = create<AuthState>((set) => ({
  user: null,
  version: 0,
  loading: firebaseReady,
  profiles: [],
  activeId: localStorage.getItem(ACTIVE_KEY),
  unlockedId: null,
  setActive: (id) => {
    localStorage.setItem(ACTIVE_KEY, id)
    set({ activeId: id })
  },
  unlock: (id) => set({ unlockedId: id }),
  refreshUser: async () => {
    await auth.currentUser?.reload()
    set((s) => ({ user: auth.currentUser, version: s.version + 1 }))
  },
}))

export const useActiveProfile = () =>
  useAuth((s) => s.profiles.find((p) => p.id === s.activeId) ?? s.profiles[0] ?? null)

export const currentIds = () => {
  const s = useAuth.getState()
  const pid = s.activeId ?? s.profiles[0]?.id
  return s.user && pid ? { uid: s.user.uid, pid } : null
}

if (firebaseReady) {
  getRedirectResult(auth).catch(() => undefined)
  let unsubProfiles: (() => void) | null = null
  onAuthStateChanged(auth, async (user) => {
    unsubProfiles?.()
    unsubProfiles = null
    useAuth.setState((s) => ({ user, version: s.version + 1, loading: !!user, profiles: user ? s.profiles : [] }))
    if (!user) {
      useAuth.setState({ loading: false })
      return
    }
    try {
      await ensureUser(user.uid, { displayName: user.displayName, email: user.email, phoneNumber: user.phoneNumber })
    } catch (e) {
      console.warn('ensureUser failed', e)
    }
    unsubProfiles = watchProfiles(
      user.uid,
      (profiles) => {
        const { activeId } = useAuth.getState()
        const valid = profiles.some((p) => p.id === activeId)
        const self = profiles.find((p) => p.kind === 'self') ?? profiles[0]
        useAuth.setState({ profiles, loading: false, activeId: valid ? activeId : (self?.id ?? null) })
        if (!valid && self) localStorage.setItem(ACTIVE_KEY, self.id)
      },
    )
  })
}
