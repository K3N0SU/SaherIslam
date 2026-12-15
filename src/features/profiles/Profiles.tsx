import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { Lock, Plus, Settings2 } from 'lucide-react'
import { Button, Input, Modal, PageHeader, cx } from '../../components/ui'
import { useAuth } from '../../stores/auth'
import { hashPin, type Profile } from '../../lib/firebase/data'
import { levelFromXp } from '../../lib/xp'
import { feedback } from '../../lib/sound'
import { toast } from '../../components/toast'

export default function Profiles() {
  const nav = useNavigate()
  const { user, profiles, activeId, setActive } = useAuth()
  const [pinFor, setPinFor] = useState<Profile | null>(null)
  const [pin, setPin] = useState('')
  if (!user) return <Navigate to="/auth" replace />

  const choose = (p: Profile) => {
    if (p.id === activeId) return nav('/')
    if (p.pinHash) { setPin(''); setPinFor(p); return }
    setActive(p.id)
    feedback('correct')
    nav('/')
  }
  const checkPin = async () => {
    if (!pinFor) return
    if ((await hashPin(pin)) === pinFor.pinHash) {
      setActive(pinFor.id)
      feedback('correct')
      setPinFor(null)
      nav('/')
    } else {
      feedback('wrong', [40, 30, 40])
      toast('Wrong PIN', 'error')
      setPin('')
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Who's learning?" subtitle="Each profile has its own progress, streak and level." back />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {profiles.map((p) => {
          const lv = levelFromXp(p.xp ?? 0)
          return (
            <button key={p.id} onClick={() => choose(p)}
              className={cx('group relative rounded-3xl border-2 bg-surface p-5 text-center transition hover:-translate-y-1 hover:shadow-lg', p.id === activeId ? 'border-brand' : 'border-line')}>
              {p.pinHash && <Lock size={14} className="absolute right-3 top-3 text-muted" />}
              <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-brand-soft text-5xl transition group-hover:scale-110">{p.avatar}</div>
              <div className="mt-3 font-bold">{p.name}</div>
              <div className="text-xs text-muted">{p.kind === 'self' ? 'Parent / Me' : p.ageBand === 'kid' ? 'Child' : p.ageBand === 'teen' ? 'Teen' : 'Adult'} · Lv {lv.level}</div>
              <div className="mt-1 text-xs">🔥 {p.streak ?? 0}</div>
            </button>
          )
        })}
        <Link to="/family" className="grid place-items-center rounded-3xl border-2 border-dashed border-line p-5 text-muted transition hover:border-brand hover:text-brand">
          <div className="text-center"><Plus className="mx-auto" size={36} /><div className="mt-2 font-semibold">Add child</div></div>
        </Link>
      </div>
      <div className="mt-6 flex justify-center">
        <Button variant="outline" onClick={() => nav('/family')}><Settings2 size={16} /> Manage family & reports</Button>
      </div>
      <Modal open={!!pinFor} onClose={() => setPinFor(null)} title={`Enter PIN for ${pinFor?.name ?? ''}`}>
        <form onSubmit={(e) => { e.preventDefault(); void checkPin() }} className="grid gap-3">
          <Input type="password" inputMode="numeric" maxLength={6} autoFocus value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} className="text-center text-2xl tracking-[0.5em]" />
          <Button type="submit" disabled={pin.length < 4}>Unlock</Button>
        </form>
      </Modal>
    </div>
  )
}
