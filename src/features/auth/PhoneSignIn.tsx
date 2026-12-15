import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import type { ConfirmationResult } from 'firebase/auth'
import { AuthShell } from './AuthShell'
import { Button, Input, Select } from '../../components/ui'
import { authError, startPhoneLink, startPhoneSignIn } from '../../lib/firebase/auth'
import { toast } from '../../components/toast'
import { feedback } from '../../lib/sound'
import { useAuth } from '../../stores/auth'

const CODES = [
  ['+1', '🇺🇸 US / 🇨🇦 CA'], ['+44', '🇬🇧 UK'], ['+61', '🇦🇺 AU'], ['+92', '🇵🇰 PK'], ['+91', '🇮🇳 IN'], ['+880', '🇧🇩 BD'],
  ['+966', '🇸🇦 SA'], ['+971', '🇦🇪 AE'], ['+20', '🇪🇬 EG'], ['+90', '🇹🇷 TR'], ['+60', '🇲🇾 MY'], ['+62', '🇮🇩 ID'],
  ['+234', '🇳🇬 NG'], ['+27', '🇿🇦 ZA'], ['+33', '🇫🇷 FR'], ['+49', '🇩🇪 DE'], ['+212', '🇲🇦 MA'], ['+962', '🇯🇴 JO'],
  ['+974', '🇶🇦 QA'], ['+965', '🇰🇼 KW'], ['+968', '🇴🇲 OM'], ['+973', '🇧🇭 BH'], ['+252', '🇸🇴 SO'], ['+249', '🇸🇩 SD'],
]

export default function PhoneSignIn() {
  const nav = useNavigate()
  const user = useAuth((s) => s.user)
  const refreshUser = useAuth((s) => s.refreshUser)
  const linking = !!user && new URLSearchParams(location.search).has('link')
  const [cc, setCc] = useState('+1')
  const [num, setNum] = useState('')
  const [code, setCode] = useState('')
  const [conf, setConf] = useState<ConfirmationResult | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [wait, setWait] = useState(0)
  const codeRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!wait) return
    const t = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])

  useEffect(() => { if (user && !linking && !busy) nav('/', { replace: true }) }, [user, linking, busy, nav])

  const full = num.trim().startsWith('+') ? num.replace(/[^\d+]/g, '') : cc + num.replace(/\D/g, '')

  const send = async () => {
    setErr('')
    setBusy(true)
    try {
      const c = linking && user ? await startPhoneLink(user, full, 'recaptcha') : await startPhoneSignIn(full, 'recaptcha')
      setConf(c)
      setWait(45)
      feedback('flip')
      setTimeout(() => codeRef.current?.focus(), 50)
    } catch (e) {
      setErr(authError(e))
    } finally {
      setBusy(false)
    }
  }
  const verify = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!conf) return
    setErr('')
    setBusy(true)
    try {
      await conf.confirm(code.trim())
      feedback('complete')
      if (linking) { await refreshUser(); toast('Phone number linked.', 'ok'); nav('/settings') }
      else { toast('Signed in!', 'ok'); nav('/') }
    } catch (e) {
      setErr(authError(e))
      feedback('wrong')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title={linking ? 'Link your phone number' : 'Sign in with phone'}
      subtitle="We'll text you a 6-digit code. Standard SMS rates may apply."
      footer={<Link to={linking ? '/settings' : '/auth'} className="font-semibold text-brand">Back</Link>}
    >
      {!conf ? (
        <div className="grid gap-3">
          <div className="grid grid-cols-[8.5rem_1fr] gap-2">
            <Select label="Country" value={cc} onChange={(e) => setCc(e.target.value)}>
              {CODES.map(([c, n]) => <option key={c} value={c}>{n} {c}</option>)}
            </Select>
            <Input label="Phone number" type="tel" inputMode="tel" autoComplete="tel-national" value={num} onChange={(e) => setNum(e.target.value)} placeholder="555 123 4567" />
          </div>
          {err && <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{err}</p>}
          <Button size="lg" loading={busy} disabled={num.replace(/\D/g, '').length < 6} onClick={send}>Send code</Button>
        </div>
      ) : (
        <form onSubmit={verify} className="grid gap-3">
          <p className="text-sm">Code sent to <b>{full}</b>. <button type="button" className="font-semibold text-brand" onClick={() => { setConf(null); setCode('') }}>Change</button></p>
          <Input ref={codeRef} label="6-digit code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} className="text-center text-2xl tracking-[0.5em]" />
          {err && <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{err}</p>}
          <Button type="submit" size="lg" loading={busy} disabled={code.length !== 6}>Verify</Button>
          <Button type="button" variant="ghost" disabled={wait > 0 || busy} onClick={send}>{wait > 0 ? `Resend code in ${wait}s` : 'Resend code'}</Button>
        </form>
      )}
      <div id="recaptcha" />
    </AuthShell>
  )
}
