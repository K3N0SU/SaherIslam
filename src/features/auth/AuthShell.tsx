import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { Mail, Phone } from 'lucide-react'
import { Logo } from '../../app/Layout'
import { authError, signInApple, signInGoogle } from '../../lib/firebase/auth'
import { toast } from '../../components/toast'
import { feedback } from '../../lib/sound'

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="mx-auto max-w-md py-4">
      <div className="pattern-bg mb-6 overflow-hidden rounded-3xl bg-brand p-6 text-brand-ink">
        <div className="geo -m-6 p-6">
          <Logo />
          <div className="quran mt-3 text-right text-2xl opacity-90">رَبِّ زِدْنِي عِلْمًا</div>
          <div className="text-right text-xs opacity-75">“My Lord, increase me in knowledge.” (Taha 20:114)</div>
        </div>
      </div>
      <h1 className="text-2xl font-extrabold">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      <div className="mt-5">{children}</div>
      {footer && <div className="mt-6 text-center text-sm text-muted">{footer}</div>}
    </div>
  )
}

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
)
const AppleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M16.37 12.62c-.02-2.13 1.74-3.15 1.82-3.2-1-1.45-2.54-1.65-3.08-1.67-1.31-.13-2.56.77-3.22.77-.67 0-1.69-.75-2.78-.73-1.43.02-2.75.83-3.48 2.11-1.49 2.58-.38 6.39 1.07 8.48.71 1.02 1.55 2.17 2.65 2.13 1.07-.04 1.47-.69 2.76-.69 1.28 0 1.65.69 2.77.67 1.15-.02 1.87-1.04 2.57-2.07.81-1.18 1.14-2.33 1.16-2.39-.03-.01-2.22-.85-2.24-3.4zM14.3 6.37c.58-.71.98-1.69.87-2.67-.84.03-1.86.56-2.46 1.26-.54.62-1.01 1.62-.89 2.58.94.07 1.9-.48 2.48-1.17z"/></svg>
)

export function SocialButtons({ mode = 'signin' }: { mode?: 'signin' | 'signup' }) {
  const nav = useNavigate()
  const [busy, setBusy] = useState<string | null>(null)
  const run = async (which: 'google' | 'apple') => {
    setBusy(which)
    try {
      const r = await (which === 'google' ? signInGoogle() : signInApple())
      if (r) { feedback('complete'); toast('Assalamu alaikum! Signed in.', 'ok'); nav('/') }
    } catch (e) {
      toast(authError(e), 'error')
    } finally {
      setBusy(null)
    }
  }
  const verb = mode === 'signup' ? 'Sign up' : 'Continue'
  return (
    <div className="grid gap-2.5">
      <button onClick={() => run('google')} disabled={!!busy} className="flex h-12 items-center justify-center gap-3 rounded-xl border border-line bg-surface font-semibold transition hover:bg-surface-2 disabled:opacity-60">
        <GoogleIcon /> {busy === 'google' ? 'Opening Google…' : `${verb} with Google`}
      </button>
      <button onClick={() => run('apple')} disabled={!!busy} className="flex h-12 items-center justify-center gap-3 rounded-xl bg-black font-semibold text-white transition hover:bg-black/85 disabled:opacity-60 dark:bg-white dark:text-black">
        <AppleIcon /> {busy === 'apple' ? 'Opening Apple…' : `${verb} with Apple`}
      </button>
      <Link to="/auth/phone" className="flex h-12 items-center justify-center gap-3 rounded-xl border border-line bg-surface font-semibold transition hover:bg-surface-2">
        <Phone size={18} /> {verb} with phone number
      </Link>
      <div className="my-2 flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-line" /> <Mail size={14} /> or with email <span className="h-px flex-1 bg-line" /></div>
    </div>
  )
}
