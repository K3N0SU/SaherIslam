import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { Eye, EyeOff } from 'lucide-react'
import { AuthShell, SocialButtons } from './AuthShell'
import { Button, Input } from '../../components/ui'
import { authError, signInEmail } from '../../lib/firebase/auth'
import { toast } from '../../components/toast'
import { feedback } from '../../lib/sound'
import { useAuth } from '../../stores/auth'

export default function SignIn() {
  const nav = useNavigate()
  const user = useAuth((s) => s.user)
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  if (user) return <Navigate to="/" replace />

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      await signInEmail(email.trim(), pw)
      feedback('complete')
      toast('Welcome back!', 'ok')
      nav('/')
    } catch (e) {
      setErr(authError(e))
      feedback('wrong', [30, 40, 30])
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to keep your streak, memorization and reports in sync on every device."
      footer={<>New here? <Link to="/auth/signup" className="font-semibold text-brand">Create an account</Link></>}
    >
      <SocialButtons />
      <form onSubmit={submit} className="grid gap-3">
        <Input label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        <div className="relative">
          <Input label="Password" type={show ? 'text' : 'password'} autoComplete="current-password" required value={pw} onChange={(e) => setPw(e.target.value)} />
          <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-[34px] text-muted" aria-label="Show password">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </div>
        <div className="-mt-1 text-right"><Link to="/auth/forgot" className="text-sm font-semibold text-brand">Forgot password?</Link></div>
        {err && <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{err}</p>}
        <Button type="submit" size="lg" loading={busy}>Sign in</Button>
      </form>
      <p className="mt-4 text-center text-xs text-muted">You can use the Quran, prayer times and duas without an account. Sign in only to track progress.</p>
    </AuthShell>
  )
}
