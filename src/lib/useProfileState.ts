import { useCallback, useEffect, useState } from 'react'
import { setState as setRemote, watchState } from './firebase/data'
import { useAuth } from '../stores/auth'

export function useProfileState<T>(key: string, initial: T): [T, (v: T | ((prev: T) => T)) => void, boolean] {
  const uid = useAuth((s) => s.user?.uid ?? null)
  const pid = useAuth((s) => s.activeId ?? s.profiles[0]?.id ?? null)
  const localKey = `saher.state.${uid && pid ? `${uid}.${pid}` : 'guest'}.${key}`
  const [value, setValue] = useState<T>(() => readLocal(localKey, initial))
  const [ready, setReady] = useState(!uid)

  useEffect(() => {
    setValue(readLocal(localKey, initial))
    if (!uid || !pid) { setReady(true); return }
    setReady(false)
    return watchState<T>(uid, pid, key, (v) => {
      if (v !== null) { setValue(v); localStorage.setItem(localKey, JSON.stringify(v)) }
      setReady(true)
    })
  }, [uid, pid, key, localKey])

  const update = useCallback(
    (v: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const next = typeof v === 'function' ? (v as (p: T) => T)(prev) : v
        localStorage.setItem(localKey, JSON.stringify(next))
        if (uid && pid) void setRemote(uid, pid, key, next).catch((e) => console.warn('state sync failed', e))
        return next
      })
    },
    [uid, pid, key, localKey],
  )
  return [value, update, ready]
}

function readLocal<T>(k: string, d: T): T {
  try {
    const v = localStorage.getItem(k)
    return v ? (JSON.parse(v) as T) : d
  } catch {
    return d
  }
}
