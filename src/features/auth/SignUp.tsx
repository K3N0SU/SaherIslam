import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { Check, X } from 'lucide-react'
import { AuthShell, SocialButtons } from './AuthShell'
import { Button, Input, cx } from '../../components/ui'
import { authError, signUpEmail } from '../../lib/firebase/auth'
import { toast } from '../../components/toast'
import { feedback } from '../../lib/sound'
import { useAuth } from '../../stores/auth'

const checks = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'A number', test: (p: string) => /\d/.test(p) },
  { label: 'A letter', test: (p: string) => /[a-z]/i.test(p) },
]

export default function SignUp() {
  const nav = useNavigate()
  const user = useAuth((s) => s.user)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  if (user && !busy) return <Navigate to="/" replace />
  const strong = checks.every((c) => c.test(pw))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr('')
    if (!strong) return setErr('Please choose a stronger password.')
    if (pw !== pw2) return setErr('Passwords do not match.')
    setBusy(true)
    try {
      await signUpEmail(name.trim(), email.trim(), pw)
      feedback('levelup')
      toast('Account created! Check your inbox to verify your email.', 'ok')
      nav('/')
    } catch (e) {
      setErr(authError(e))
      feedback('wrong')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Track your Quran journey, add your children's profiles and get parent reports."
      footer={<>Already have an account? <Link to="/auth" className="font-semibold text-brand">Sign in</Link></>}
    >
      <SocialButtons mode="signup" />
      <form onSubmit={submit} className="grid gap-3">
        <Input label="Your name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Yusuf" />
        <Input label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input label="Password" type="password" autoComplete="new-password" required value={pw} onChange={(e) => setPw(e.target.value)} />
        {pw && (
          <ul className="-mt-1 grid gap-1 text-xs">
            {checks.map((c) => (
              <li key={c.label} className={cx('flex items-center gap-1.5', c.test(pw) ? 'text-ok' : 'text-muted')}>
                {c.test(pw) ? <Check size={14} /> : <X size={14} />} {c.label}
              </li>
            ))}
          </ul>
        )}
        <Input label="Confirm password" type="password" autoComplete="new-password" required value={pw2} onChange={(e) => setPw2(e.target.value)} />
        {err && <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{err}</p>}
        <Button type="submit" size="lg" loading={busy}>Create account</Button>
        <p className="text-center text-xs text-muted">Parents: create your account first, then add your children as profiles in Family. Kids don't need their own email.</p>
      </form>
    </AuthShell>
  )
}
