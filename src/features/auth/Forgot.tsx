import { useState } from 'react'
import { Link } from 'react-router'
import { MailCheck } from 'lucide-react'
import { AuthShell } from './AuthShell'
import { Button, Input } from '../../components/ui'
import { authError, resetPassword } from '../../lib/firebase/auth'
import { feedback } from '../../lib/sound'

export default function Forgot() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [err, setErr] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      await resetPassword(email.trim())
      setSent(true)
      feedback('correct')
    } catch (e) {
      const msg = authError(e)
      if (/No account/.test(msg)) setSent(true)
      else setErr(msg)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Reset your password" subtitle="Enter your email and we'll send you a link to choose a new password."
      footer={<Link to="/auth" className="font-semibold text-brand">Back to sign in</Link>}>
      {sent ? (
        <div className="animate-pop rounded-2xl border border-line bg-surface p-6 text-center">
          <MailCheck className="mx-auto text-brand" size={44} />
          <h2 className="mt-3 text-lg font-bold">Check your inbox</h2>
          <p className="mt-1 text-sm text-muted">If an account exists for <b>{email}</b>, a reset link is on its way. Check spam too. The link expires in 1 hour.</p>
          <Button variant="outline" className="mt-4" onClick={() => setSent(false)}>Send again</Button>
        </div>
      ) : (
        <form onSubmit={submit} className="grid gap-3">
          <Input label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          {err && <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{err}</p>}
          <Button type="submit" size="lg" loading={busy}>Send reset link</Button>
          <p className="text-xs text-muted">Signed up with Google, Apple or phone? You don't have a password. Just use that button on the sign-in page.</p>
        </form>
      )}
    </AuthShell>
  )
}
