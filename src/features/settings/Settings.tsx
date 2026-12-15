import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { Apple, BadgeCheck, KeyRound, LogOut, Mail, Phone, Trash2, Volume2 } from 'lucide-react'
import { Button, Card, Input, Modal, PageHeader, Pill, Section, Segmented, Select, Toggle } from '../../components/ui'
import { toast } from '../../components/toast'
import { useAuth } from '../../stores/auth'
import { useSettings, type Theme } from '../../stores/settings'
import {
  authError, changePassword, linkApple, linkEmailPassword, linkGoogle, logOut, providerIds, removeAccount, resendVerification, unlinkProvider,
} from '../../lib/firebase/auth'
import { RECITERS, getTranslations } from '../../lib/quran/api'
import { RULES } from '../../lib/quran/tajweed'
import { METHODS } from '../../lib/prayer/times'
import { requestNotificationPermission } from '../../lib/prayer/notify'
import { play } from '../../lib/sound'
import { firebaseReady } from '../../lib/firebase/config'
import { deleteAllUserData } from '../../lib/firebase/data'
import { InstallButton } from '../../components/InstallApp'

export default function Settings() {
  const s = useSettings()
  const { data: translations } = useQuery({ queryKey: ['translations'], queryFn: getTranslations })
  return (
    <div>
      <PageHeader title="Settings" subtitle="Make SaherIslam yours." />
      <AccountSection />

      <Section title="Appearance">
        <Card className="grid gap-3">
          <Segmented<Theme> value={s.theme} onChange={(theme) => s.set({ theme })} options={[
            { value: 'system', label: 'Auto' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'sepia', label: 'Sepia' },
          ]} />
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-muted">Arabic text size: {s.arabicSize}px</span>
            <input type="range" min={22} max={60} value={s.arabicSize} onChange={(e) => s.set({ arabicSize: +e.target.value })} className="w-full accent-[var(--brand)]" />
          </label>
          <div className="quran rounded-xl bg-surface-2 p-3 text-center" style={{ fontSize: s.arabicSize }}>بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</div>
        </Card>
      </Section>

      <Section title="Quran & tajweed">
        <Card className="grid gap-1 divide-y divide-line">
          <Toggle label="Tajweed colour coding" desc="Colour letters by tajweed rule in the mushaf." checked={s.tajweed} onChange={(tajweed) => s.set({ tajweed })} />
          <Toggle label="Colour-blind friendly palette" checked={s.tajweedPalette === 'colorblind'} onChange={(v) => s.set({ tajweedPalette: v ? 'colorblind' : 'standard' })} />
          <Toggle label="Show translation" checked={s.showTranslation} onChange={(showTranslation) => s.set({ showTranslation })} />
          <Toggle label="Word-by-word meanings" checked={s.wordByWord} onChange={(wordByWord) => s.set({ wordByWord })} />
          <Toggle label="Transliteration" checked={s.showTransliteration} onChange={(showTransliteration) => s.set({ showTransliteration })} />
          <div className="grid gap-3 pt-3 sm:grid-cols-2">
            <Select label="Translation" value={s.translationId} onChange={(e) => s.set({ translationId: +e.target.value })}>
              {(translations ?? [{ id: 20, name: 'Saheeh International', language_name: 'english', author_name: '' }]).map((t) => (
                <option key={t.id} value={t.id}>{t.language_name} · {t.name}</option>
              ))}
            </Select>
            <Select label="Reciter" value={s.reciterId} onChange={(e) => s.set({ reciterId: +e.target.value })}>
              {RECITERS.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.style})</option>)}
            </Select>
          </div>
        </Card>
        <div className={`quran tj-on mt-3 flex flex-wrap gap-2 ${s.tajweedPalette === 'colorblind' ? 'tj-cb' : ''}`} dir="ltr">
          {RULES.map((r) => <span key={r.key} className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-sans text-xs font-semibold" style={{ color: r.color }}>● {r.name}</span>)}
        </div>
      </Section>

      <Section title="Prayer times">
        <Card className="grid gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Select label="Calculation method" value={s.calcMethod} onChange={(e) => s.set({ calcMethod: e.target.value })}>
              {METHODS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
            </Select>
            <Select label="Asr (madhab)" value={s.madhab} onChange={(e) => s.set({ madhab: e.target.value as 'shafi' | 'hanafi' })}>
              <option value="shafi">Standard (Shafi'i, Maliki, Hanbali)</option>
              <option value="hanafi">Hanafi (later Asr)</option>
            </Select>
          </div>
          <Toggle label="Prayer time notifications" desc="Get notified at each adhan time and 10 minutes before." checked={s.prayerNotifications}
            onChange={async (v) => {
              if (v && !(await requestNotificationPermission())) return toast('Notifications are blocked. Enable them in your browser or phone settings.', 'error')
              s.set({ prayerNotifications: v })
            }} />
          <Link to="/prayer-times" className="text-sm font-semibold text-brand">Location & timetable →</Link>
        </Card>
      </Section>

      <Section title="Sound & feel">
        <Card className="grid gap-1 divide-y divide-line">
          <Toggle label="Sound effects" desc="Gentle chimes for correct answers, counters and achievements." checked={s.sounds} onChange={(sounds) => { s.set({ sounds }); if (sounds) play('correct') }} />
          <Toggle label="Vibration" checked={s.haptics} onChange={(haptics) => s.set({ haptics })} />
          <div className="flex flex-wrap gap-2 pt-3">
            {(['correct', 'wrong', 'complete', 'levelup', 'countDone', 'adhan'] as const).map((x) => (
              <Button key={x} size="sm" variant="outline" onClick={() => play(x)}><Volume2 size={14} /> {x}</Button>
            ))}
          </div>
        </Card>
      </Section>

      <Section title="App">
        <Card>
          <p className="mb-3 text-sm text-muted">Install SaherIslam to your home screen or desktop for a full-screen app with offline Quran and prayer notifications.</p>
          <InstallButton />
        </Card>
      </Section>

      <Section title="About">
        <Card className="text-sm text-muted">
          <p>Quran text, word-by-word, translations, tafsir and recitations: Quran.com. Hadith: the open hadith-api collections. Duas: Hisn al-Muslim. 99 Names: Aladhan. Prayer times are calculated on your device with the Adhan library.</p>
          <p className="mt-2">The recitation tutor runs an open Quran speech model on your device. Its tajweed feedback is guidance and does not replace a qualified teacher.</p>
        </Card>
      </Section>
    </div>
  )
}

function AccountSection() {
  const nav = useNavigate()
  const { user, refreshUser } = useAuth()
  useAuth((x) => x.version)
  const [pwOpen, setPwOpen] = useState(false)
  const [delOpen, setDelOpen] = useState(false)
  const [linkPwOpen, setLinkPwOpen] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)

  if (!firebaseReady) return null
  if (!user)
    return (
      <Section title="Account">
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <div><div className="font-semibold">You're not signed in</div><div className="text-sm text-muted">Sign in to save progress and add family profiles.</div></div>
          <div className="flex gap-2"><Button onClick={() => nav('/auth')}>Sign in</Button><Button variant="outline" onClick={() => nav('/auth/signup')}>Create account</Button></div>
        </Card>
      </Section>
    )

  const ids = providerIds(user)
  const run = async (key: string, fn: () => Promise<unknown>, ok: string) => {
    setBusy(key)
    try { await fn(); await refreshUser(); toast(ok, 'ok') } catch (e) { toast(authError(e), 'error') } finally { setBusy(null) }
  }
  const methods = [
    { id: 'google.com', label: 'Google', icon: <span className="font-black text-[#4285F4]">G</span>, link: () => run('google', () => linkGoogle(user), 'Google linked.') },
    { id: 'apple.com', label: 'Apple', icon: <Apple size={16} />, link: () => run('apple', () => linkApple(user), 'Apple linked.') },
    { id: 'phone', label: user.phoneNumber ?? 'Phone number', icon: <Phone size={16} />, link: () => nav('/auth/phone?link=1') },
    { id: 'password', label: user.email ? `Email & password` : 'Email & password', icon: <Mail size={16} />, link: () => setLinkPwOpen(true) },
  ]

  return (
    <Section title="Account">
      <Card className="grid gap-4">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center overflow-hidden rounded-full bg-brand-soft text-xl">
            {user.photoURL ? <img src={user.photoURL} alt="" className="h-full w-full object-cover" /> : '👤'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate font-semibold">{user.displayName ?? 'Your account'}</div>
            <div className="truncate text-sm text-muted">{user.email ?? user.phoneNumber}</div>
          </div>
          {user.email && (user.emailVerified ? <Pill><BadgeCheck size={12} /> Verified</Pill> : <Pill tone="gold">Unverified</Pill>)}
        </div>
        {user.email && !user.emailVerified && ids.includes('password') && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gold-soft p-3 text-sm">
            <span>Please verify your email so you can recover your account.</span>
            <div className="flex gap-2">
              <Button size="sm" variant="gold" loading={busy === 'verify'} onClick={() => run('verify', () => resendVerification(user), 'Verification email sent.')}>Resend</Button>
              <Button size="sm" variant="outline" onClick={() => run('refresh', async () => undefined, 'Status refreshed.')}>I verified</Button>
            </div>
          </div>
        )}
        <div>
          <div className="mb-2 text-sm font-semibold text-muted">Sign-in methods</div>
          <div className="grid gap-2">
            {methods.map((m) => {
              const linked = ids.includes(m.id)
              return (
                <div key={m.id} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-surface-2">{m.icon}</span>
                  <span className="flex-1 text-sm font-medium">{m.label}</span>
                  {linked ? (
                    ids.length > 1 ? (
                      <Button size="sm" variant="ghost" loading={busy === 'un' + m.id} onClick={() => run('un' + m.id, () => unlinkProvider(user, m.id), 'Method removed.')}>Remove</Button>
                    ) : <Pill>Linked</Pill>
                  ) : (
                    <Button size="sm" variant="secondary" loading={busy === m.id.split('.')[0]} onClick={m.link}>Link</Button>
                  )}
                </div>
              )
            })}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {ids.includes('password') && <Button variant="outline" onClick={() => setPwOpen(true)}><KeyRound size={16} /> Change password</Button>}
          <Button variant="outline" onClick={() => nav('/family')}>Family profiles</Button>
          <Button variant="outline" onClick={async () => { await logOut(); toast('Signed out.'); nav('/') }}><LogOut size={16} /> Sign out</Button>
          <Button variant="ghost" className="text-danger" onClick={() => setDelOpen(true)}><Trash2 size={16} /> Delete account</Button>
        </div>
      </Card>
      <ChangePassword open={pwOpen} onClose={() => setPwOpen(false)} />
      <LinkPassword open={linkPwOpen} onClose={() => setLinkPwOpen(false)} />
      <DeleteAccount open={delOpen} onClose={() => setDelOpen(false)} />
    </Section>
  )
}

function ChangePassword({ open, onClose }: { open: boolean; onClose: () => void }) {
  const user = useAuth((s) => s.user)!
  const [cur, setCur] = useState('')
  const [next, setNext] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <Modal open={open} onClose={onClose} title="Change password">
      <form className="grid gap-3" onSubmit={async (e) => {
        e.preventDefault()
        if (next.length < 8) return toast('New password must be at least 8 characters.', 'error')
        setBusy(true)
        try { await changePassword(user, cur, next); toast('Password updated.', 'ok'); onClose() } catch (er) { toast(authError(er), 'error') } finally { setBusy(false) }
      }}>
        <Input label="Current password" type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} required />
        <Input label="New password" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} required />
        <Button type="submit" loading={busy}>Update password</Button>
        <Link to="/auth/forgot" className="text-center text-sm font-semibold text-brand">Forgot your current password?</Link>
      </form>
    </Modal>
  )
}

function LinkPassword({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, refreshUser } = useAuth()
  const [email, setEmail] = useState(user?.email ?? '')
  const [pw, setPw] = useState('')
  const [busy, setBusy] = useState(false)
  if (!user) return null
  return (
    <Modal open={open} onClose={onClose} title="Add email & password sign-in">
      <form className="grid gap-3" onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true)
        try { await linkEmailPassword(user, email.trim(), pw); await refreshUser(); toast('Email sign-in added.', 'ok'); onClose() } catch (er) { toast(authError(er), 'error') } finally { setBusy(false) }
      }}>
        <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Input label="Password (8+ characters)" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} minLength={8} required />
        <Button type="submit" loading={busy}>Add</Button>
      </form>
    </Modal>
  )
}

function DeleteAccount({ open, onClose }: { open: boolean; onClose: () => void }) {
  const nav = useNavigate()
  const user = useAuth((s) => s.user)!
  const [pw, setPw] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const hasPw = providerIds(user).includes('password')
  return (
    <Modal open={open} onClose={onClose} title="Delete account">
      <p className="text-sm text-muted">This permanently deletes your sign-in. Your saved progress will no longer be reachable. It cannot be undone.</p>
      <div className="mt-3 grid gap-3">
        {hasPw && <Input label="Password" type="password" value={pw} onChange={(e) => setPw(e.target.value)} />}
        <Input label='Type "DELETE" to confirm' value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        <Button variant="danger" loading={busy} disabled={confirm !== 'DELETE'} onClick={async () => {
          setBusy(true)
          try { await deleteAllUserData(user.uid); await removeAccount(user, pw || undefined); toast('Account and data deleted.'); nav('/') } catch (er) { toast(authError(er), 'error') } finally { setBusy(false) }
        }}>Delete my account</Button>
      </div>
    </Modal>
  )
}
