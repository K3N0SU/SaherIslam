import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight, KeyRound, Lock, Pencil, Plus, ShieldCheck, Trash2, Users } from 'lucide-react'
import { useAuth, useActiveProfile } from '../../stores/auth'
import {
  createProfile, defaultStrictness, deleteProfileDoc, getDailyRange, hashPin, today, updateProfileDoc,
  type AgeBand, type Profile, type Strictness,
} from '../../lib/firebase/data'
import { levelFromXp, titleFor } from '../../lib/xp'
import { Button, Card, Input, Modal, PageHeader, Pill, Ring, Segmented, Spinner, cx } from '../../components/ui'
import { toast } from '../../components/toast'
import { feedback, play } from '../../lib/sound'
import { Avatar, Flame, ProgressStyles, SignInCTA, addDays, fillDays, n, relDay, weekday } from './shared'

const STRICTNESS: { value: Strictness; label: string; emoji: string; desc: string }[] = [
  { value: 'kids', label: 'Kids', emoji: '🧸', desc: 'Very gentle. Only clearly wrong or skipped words are flagged, with lots of encouragement. Best for young children just starting out.' },
  { value: 'beginner', label: 'Beginner', emoji: '🌱', desc: 'Flags wrong or missed words and obvious letter mistakes. Tajweed is shown as friendly tips rather than errors.' },
  { value: 'intermediate', label: 'Intermediate', emoji: '📘', desc: 'Checks letter sounds and the main tajweed rules (ghunnah, madd, qalqalah, ikhfa, idgham) and counts them as mistakes.' },
  { value: 'advanced', label: 'Advanced', emoji: '🎓', desc: 'Strict. Detailed tajweed and articulation, including the length of each madd. For students aiming for teacher-level precision.' },
]

const AVATARS = ['🌙', '⭐', '🌟', '🦁', '🐯', '🐼', '🦊', '🐨', '🐰', '🐱', '🐶', '🦄', '🐢', '🐬', '🦋', '🐝', '🌸', '🌻', '🌈', '🚀', '⚽', '🎨', '📚', '🧕', '👦', '👧', '🧒', '👨', '👩', '👴', '👵', '🕌']
const GOALS = [5, 10, 15, 20, 30, 45, 60]

export default function Family() {
  const { user, loading, profiles, unlockedId, unlock } = useAuth()
  const active = useActiveProfile()
  if (loading) return <Spinner label="Loading family…" />
  if (!user)
    return (
      <>
        <PageHeader title="Family" />
        <SignInCTA title="Your family dashboard" desc="Sign in to add children, give each their own profile and goals, and see clear weekly reports of their Quran and Islamic learning." />
      </>
    )
  const self = profiles.find((p) => p.kind === 'self') ?? profiles[0]
  if (!self) return <Spinner />
  const locked = active?.kind === 'child' && !!self.pinHash && unlockedId !== self.id
  if (locked) return <PinGate self={self} onUnlock={() => unlock(self.id)} />
  return <FamilyBody uid={user.uid} profiles={profiles} self={self} />
}

function PinGate({ self, onUnlock }: { self: Profile; onUnlock: () => void }) {
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(false)
  const submit = async () => {
    setBusy(true)
    const ok = (await hashPin(pin)) === self.pinHash
    setBusy(false)
    if (ok) { feedback('correct'); onUnlock() } else { feedback('wrong', [30, 40, 30]); setErr(true); setPin('') }
  }
  return (
    <div className="mx-auto mt-10 max-w-xs text-center">
      <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-brand-soft text-brand"><Lock size={28} /></div>
      <h1 className="text-xl font-extrabold">Parents only</h1>
      <p className="mt-1 text-sm text-muted">Enter the parent PIN to open the family dashboard.</p>
      <form onSubmit={(e) => { e.preventDefault(); void submit() }} className="mt-5 space-y-3">
        <input
          autoFocus inputMode="numeric" type="password" maxLength={8} value={pin}
          onChange={(e) => { setErr(false); setPin(e.target.value.replace(/\D/g, '')) }}
          className={cx('h-14 w-full rounded-2xl border bg-surface text-center text-2xl tracking-[.5em] outline-none focus:ring-2 focus:ring-brand/20', err ? 'border-danger' : 'border-line focus:border-brand')}
          placeholder="••••"
        />
        {err && <p className="text-sm text-danger">That PIN is not right. Try again.</p>}
        <Button className="w-full" size="lg" loading={busy} disabled={pin.length < 4}>Unlock</Button>
      </form>
    </div>
  )
}

function FamilyBody({ uid, profiles, self }: { uid: string; profiles: Profile[]; self: Profile }) {
  const [editing, setEditing] = useState<Profile | 'new' | null>(null)
  const [pinOpen, setPinOpen] = useState(false)
  const children = profiles.filter((p) => p.id !== self.id)
  return (
    <div className="pb-6">
      <ProgressStyles />
      <PageHeader
        title="Family"
        subtitle="See how everyone is doing and set their goals."
        right={<Button size="sm" onClick={() => setEditing('new')}><Plus size={16} /> Add child</Button>}
      />

      <div className="grid gap-3 sm:grid-cols-2">
        {[self, ...children].map((p) => (
          <ProfileCard key={p.id} uid={uid} p={p} onEdit={() => setEditing(p)} />
        ))}
      </div>

      {!children.length && (
        <button
          onClick={() => { play('tap'); setEditing('new') }}
          className="mt-3 flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-line px-6 py-8 text-center transition hover:border-brand hover:bg-brand-soft/40"
        >
          <span className="grid h-12 w-12 place-items-center rounded-full bg-brand-soft text-brand"><Users size={22} /></span>
          <span className="font-semibold">Add your first child</span>
          <span className="max-w-xs text-sm text-muted">Each child gets their own streak, goals, memorization and a gentle recitation tutor tuned to their age.</span>
        </button>
      )}

      <Card className="mt-6 flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold-soft text-gold"><ShieldCheck size={22} /></span>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">Parent PIN {self.pinHash ? <Pill className="ml-1">On</Pill> : <Pill tone="muted" className="ml-1">Off</Pill>}</div>
          <p className="text-xs text-muted">Stops children from switching into your profile or opening this dashboard.</p>
        </div>
        <Button size="sm" variant="outline" onClick={() => setPinOpen(true)}><KeyRound size={15} /> {self.pinHash ? 'Change' : 'Set'}</Button>
      </Card>

      <ProfileModal uid={uid} target={editing} onClose={() => setEditing(null)} />
      <ParentPinModal uid={uid} self={self} open={pinOpen} onClose={() => setPinOpen(false)} />
    </div>
  )
}

function ProfileCard({ uid, p, onEdit }: { uid: string; p: Profile; onEdit: () => void }) {
  const nav = useNavigate()
  const todayStr = today()
  const q = useQuery({
    queryKey: ['family-week', uid, p.id],
    staleTime: 30_000,
    queryFn: () => getDailyRange(uid, p.id, addDays(todayStr, -6)),
  })
  const week = fillDays((q.data ?? []).filter((d): d is typeof d & { date: string } => !!d.date), todayStr, 7)
  const todayMin = Math.round(n(week[6]?.minutes))
  const goal = p.dailyGoalMinutes || 15
  const lvl = levelFromXp(p.xp ?? 0)
  const alive = p.lastActiveDate === todayStr || p.lastActiveDate === addDays(todayStr, -1)
  const streak = alive ? p.streak ?? 0 : 0
  const strict = STRICTNESS.find((s) => s.value === p.strictness)
  const maxMin = Math.max(goal, ...week.map((d) => n(d.minutes)))

  return (
    <Card onClick={() => { play('tap'); nav(`/family/${p.id}`) }} className="sp-rise">
      <div className="flex items-start gap-3">
        <Avatar emoji={p.avatar} size={52} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-lg font-bold">{p.name}</span>
            {p.kind === 'self' && <Pill tone="gold">Parent</Pill>}
          </div>
          <div className="text-xs text-muted">Level {lvl.level} · {titleFor(lvl.level)}</div>
          <div className="mt-1 flex flex-wrap gap-1">
            {strict && <Pill tone="muted">{strict.emoji} {strict.label}</Pill>}
            {p.pinHash && <Pill tone="muted"><Lock size={10} /> PIN</Pill>}
          </div>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); play('tap'); onEdit() }}
          className="rounded-xl p-2 text-muted hover:bg-surface-2 hover:text-ink" aria-label={`Edit ${p.name}`}
        >
          <Pencil size={18} />
        </button>
      </div>

      <div className="mt-4 flex items-center gap-4">
        <Ring value={todayMin / goal} size={58} stroke={6} tone={todayMin >= goal ? 'gold' : 'brand'}>
          <span className="text-xs font-black">{todayMin}<span className="font-medium text-muted">m</span></span>
        </Ring>
        <div className="flex items-center gap-1">
          <Flame size={30} lit={streak > 0} />
          <div>
            <div className="text-lg font-black leading-none">{streak}</div>
            <div className="text-[10px] text-muted">day streak</div>
          </div>
        </div>
        <div className="ml-auto flex h-10 items-end gap-1" title="Last 7 days">
          {week.map((d) => (
            <div key={d.date} className="flex flex-col items-center gap-0.5">
              <div
                className={cx('w-2.5 rounded-sm', n(d.minutes) >= goal ? 'bg-brand' : n(d.minutes) > 0 ? 'bg-brand/50' : 'bg-surface-2')}
                style={{ height: Math.max(4, (n(d.minutes) / maxMin) * 30) }}
              />
              <span className="text-[8px] text-muted">{weekday(d.date)[0]}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs text-muted">
        <span>Today: {todayMin} of {goal} min · Last active: <b className="text-ink">{relDay(p.lastActiveDate, todayStr)}</b></span>
        <span className="inline-flex items-center font-semibold text-brand">Report <ChevronRight size={14} /></span>
      </div>
    </Card>
  )
}

function ProfileModal({ uid, target, onClose }: { uid: string; target: Profile | 'new' | null; onClose: () => void }) {
  return (
    <Modal open={!!target} onClose={onClose} title={target === 'new' ? 'Add a child' : target ? `Edit ${target.name}` : ''} wide>
      {target && <ProfileForm key={target === 'new' ? 'new' : target.id} uid={uid} target={target} onDone={onClose} />}
    </Modal>
  )
}

function ProfileForm({ uid, target, onDone }: { uid: string; target: Profile | 'new'; onDone: () => void }) {
  const isNew = target === 'new'
  const base = isNew ? null : target
  const [name, setName] = useState(base?.name ?? '')
  const [avatar, setAvatar] = useState(base?.avatar ?? '🌟')
  const [ageBand, setAgeBand] = useState<AgeBand>(base?.ageBand ?? 'kid')
  const [strictness, setStrictness] = useState<Strictness>(base?.strictness ?? 'kids')
  const [goal, setGoal] = useState(base?.dailyGoalMinutes ?? 10)
  const [pin, setPin] = useState('')
  const [clearPin, setClearPin] = useState(false)
  const [busy, setBusy] = useState(false)
  const [confirmDel, setConfirmDel] = useState(false)
  const canDelete = !isNew && base!.kind === 'child'

  const changeAge = (a: AgeBand) => {
    setAgeBand(a)
    setStrictness(defaultStrictness(a))
    if (isNew) setGoal(a === 'kid' ? 10 : 20)
  }

  const save = async () => {
    if (!name.trim()) { toast('Please enter a name', 'error'); return }
    if (pin && pin.length < 4) { toast('PIN must be at least 4 digits', 'error'); return }
    setBusy(true)
    try {
      const pinHash = pin ? await hashPin(pin) : clearPin ? null : undefined
      if (isNew) {
        await createProfile(uid, { name: name.trim(), avatar, kind: 'child', ageBand, strictness, dailyGoalMinutes: goal, pinHash: pinHash ?? null })
        feedback('complete', 20)
        toast(`${name.trim()} was added to your family`, 'ok')
      } else {
        const data: Partial<Profile> = { name: name.trim(), avatar, ageBand, strictness, dailyGoalMinutes: goal }
        if (pinHash !== undefined) data.pinHash = pinHash
        await updateProfileDoc(uid, base!.id, data)
        feedback('correct')
        toast('Saved', 'ok')
      }
      onDone()
    } catch (e) {
      console.warn(e)
      toast('Could not save. Check your connection and try again.', 'error')
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    setBusy(true)
    try {
      await deleteProfileDoc(uid, base!.id)
      toast(`${base!.name}'s profile was removed`, 'info')
      onDone()
    } catch {
      toast('Could not delete the profile', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Avatar emoji={avatar} size={64} className="sp-bounce" key={avatar} />
        <div className="flex-1">
          <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aisha" maxLength={30} autoFocus={isNew} />
        </div>
      </div>

      <div>
        <div className="mb-1.5 text-sm font-medium text-muted">Avatar</div>
        <div className="grid grid-cols-8 gap-1.5">
          {AVATARS.map((a) => (
            <button
              key={a} type="button" onClick={() => { play('tap'); setAvatar(a) }}
              className={cx('grid aspect-square place-items-center rounded-xl text-2xl transition', a === avatar ? 'bg-brand-soft ring-2 ring-brand' : 'bg-surface-2 hover:scale-105')}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      {base?.kind !== 'self' && (
        <div>
          <div className="mb-1.5 text-sm font-medium text-muted">Age group</div>
          <Segmented<AgeBand> value={ageBand} onChange={changeAge} options={[{ value: 'kid', label: '🧒 Child' }, { value: 'teen', label: '🧑 Teen' }, { value: 'adult', label: '🧔 Adult' }]} />
        </div>
      )}

      <div>
        <div className="mb-1.5 text-sm font-medium text-muted">Recitation tutor strictness</div>
        <div className="grid gap-2 sm:grid-cols-2">
          {STRICTNESS.map((s) => (
            <button
              key={s.value} type="button" onClick={() => { play('tap'); setStrictness(s.value) }}
              className={cx('rounded-2xl border p-3 text-left transition', strictness === s.value ? 'border-brand bg-brand-soft/60 ring-1 ring-brand' : 'border-line hover:bg-surface-2')}
            >
              <div className="font-semibold">{s.emoji} {s.label}</div>
              <div className="mt-0.5 text-xs text-muted">{s.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex justify-between text-sm font-medium text-muted"><span>Daily goal</span><span className="font-bold text-ink">{goal} minutes</span></div>
        <div className="flex flex-wrap gap-1.5">
          {GOALS.map((g) => (
            <button
              key={g} type="button" onClick={() => { play('tap'); setGoal(g) }}
              className={cx('h-9 min-w-12 rounded-xl px-3 text-sm font-semibold transition', g === goal ? 'bg-brand text-brand-ink' : 'bg-surface-2 text-muted hover:text-ink')}
            >
              {g}
            </button>
          ))}
        </div>
        <p className="mt-1 text-xs text-muted">Small and steady is best: 5 to 15 minutes a day suits most children.</p>
      </div>

      {base?.kind !== 'self' && (
        <div>
          <Input
            label={base?.pinHash ? 'New PIN (optional)' : 'Profile PIN (optional)'}
            hint="If set, this PIN is needed to switch into this profile."
            inputMode="numeric" type="password" maxLength={8} value={pin}
            onChange={(e) => { setPin(e.target.value.replace(/\D/g, '')); setClearPin(false) }}
            placeholder="4 to 8 digits"
          />
          {base?.pinHash && !pin && (
            <label className="mt-2 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={clearPin} onChange={(e) => setClearPin(e.target.checked)} className="accent-[var(--brand)]" /> Remove the current PIN
            </label>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
        {canDelete && !confirmDel && (
          <Button variant="ghost" className="text-danger" onClick={() => setConfirmDel(true)}><Trash2 size={16} /> Delete</Button>
        )}
        {canDelete && confirmDel && (
          <div className="flex w-full flex-wrap items-center gap-2 rounded-xl bg-danger/10 p-3 text-sm sm:w-auto">
            <span className="text-danger">Delete {base!.name}'s profile and progress?</span>
            <Button size="sm" variant="danger" loading={busy} onClick={remove}>Yes, delete</Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirmDel(false)}>Cancel</Button>
          </div>
        )}
        <Button className="ml-auto" loading={busy} onClick={save}>{isNew ? <><Plus size={16} /> Add child</> : 'Save changes'}</Button>
      </div>
    </div>
  )
}

function ParentPinModal({ uid, self, open, onClose }: { uid: string; self: Profile; open: boolean; onClose: () => void }) {
  const [pin, setPin] = useState('')
  const [pin2, setPin2] = useState('')
  const [busy, setBusy] = useState(false)
  const close = () => { setPin(''); setPin2(''); onClose() }
  const save = async (remove = false) => {
    if (!remove && (pin.length < 4 || pin !== pin2)) return
    setBusy(true)
    try {
      await updateProfileDoc(uid, self.id, { pinHash: remove ? null : await hashPin(pin) })
      feedback(remove ? 'tap' : 'complete')
      toast(remove ? 'Parent PIN removed' : 'Parent PIN set', 'ok')
      close()
    } catch {
      toast('Could not save the PIN', 'error')
    } finally {
      setBusy(false)
    }
  }
  const mismatch = pin2.length >= pin.length && pin2.length > 0 && pin !== pin2
  return (
    <Modal open={open} onClose={close} title={self.pinHash ? 'Change parent PIN' : 'Set a parent PIN'}>
      <p className="mb-4 text-sm text-muted">
        With a parent PIN, children using their own profile cannot switch into yours or open the family dashboard without it. Choose 4 to 8 digits you will remember.
      </p>
      <div className="space-y-3">
        <Input label="New PIN" inputMode="numeric" type="password" maxLength={8} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} autoFocus />
        <Input label="Repeat PIN" inputMode="numeric" type="password" maxLength={8} value={pin2} onChange={(e) => setPin2(e.target.value.replace(/\D/g, ''))} />
        {mismatch && <p className="text-sm text-danger">The PINs do not match.</p>}
      </div>
      <div className="mt-5 flex gap-2">
        {self.pinHash && <Button variant="ghost" className="text-danger" loading={busy} onClick={() => save(true)}>Remove PIN</Button>}
        <Button className="ml-auto" loading={busy} disabled={pin.length < 4 || pin !== pin2} onClick={() => save()}>Save PIN</Button>
      </div>
      <p className="mt-4 text-xs text-muted">Keep the PIN somewhere safe. Anyone who knows it can open your profile.</p>
    </Modal>
  )
}
