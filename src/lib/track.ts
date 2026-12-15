import { logActivity, type ActivityInput } from './firebase/data'
import { currentIds, useAuth } from '../stores/auth'
import { toast } from '../components/toast'
import { levelFromXp } from './xp'
import { play } from './sound'

export async function track(a: ActivityInput, opts: { celebrate?: boolean } = {}) {
  const ids = currentIds()
  if (!ids) return
  const before = useAuth.getState().profiles.find((p) => p.id === ids.pid)?.xp ?? 0
  try {
    await logActivity(ids.uid, ids.pid, a)
    if (a.xp) {
      if (levelFromXp(before + a.xp).level > levelFromXp(before).level) {
        play('levelup')
        toast(`Level up! You reached level ${levelFromXp(before + a.xp).level} 🎉`, 'ok')
      } else if (opts.celebrate !== false) toast(`+${a.xp} XP`, 'xp')
    }
  } catch (e) {
    console.warn('track failed', e)
  }
}
