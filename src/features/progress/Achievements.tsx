import { useEffect, useMemo, useState } from 'react'
import { Trophy } from 'lucide-react'
import { useAuth } from '../../stores/auth'
import { useProfileState } from '../../lib/useProfileState'
import { Button, Modal, PageHeader, Pill, Progress as Bar, Segmented, Spinner, cx } from '../../components/ui'
import { toast } from '../../components/toast'
import { feedback, play } from '../../lib/sound'
import { BADGE_CATEGORIES, TIER_STYLE, fmtNum, type BadgeResult } from './badges'
import { useBadges } from './useBadges'
import { BadgeArt } from './BadgeArt'
import { ProgressStyles, SignInCTA } from './shared'

type Filter = 'all' | 'unlocked' | 'locked'

export default function Achievements() {
  const { user, loading } = useAuth()
  if (loading) return <Spinner label="Loading badges…" />
  if (!user)
    return (
      <>
        <PageHeader title="Achievements" />
        <SignInCTA title="Earn badges as you learn" desc="Sign in to collect 45+ badges for streaks, memorization, recitation, lessons, prayer and dhikr." />
      </>
    )
  return <Body />
}

function Body() {
  const { results, loading } = useBadges()
  const [seen, setSeen, seenReady] = useProfileState<string[] | null>('badgesSeen', null)
  const [filter, setFilter] = useState<Filter>('all')
  const [open, setOpen] = useState<BadgeResult | null>(null)
  const [celebrate, setCelebrate] = useState<BadgeResult | null>(null)

  const unlocked = results.filter((r) => r.unlocked)

  useEffect(() => {
    if (loading || !seenReady) return
    const ids = unlocked.map((r) => r.badge.id)
    if (seen === null) { setSeen(ids); return }
    const fresh = unlocked.filter((r) => !seen.includes(r.badge.id))
    if (!fresh.length) return
    feedback('levelup', [20, 40, 20])
    fresh.slice(1, 4).forEach((r) => toast(`Badge unlocked: ${r.badge.emoji} ${r.badge.title}`, 'ok'))
    setCelebrate(fresh[0])
    setSeen([...new Set([...seen, ...ids])])
  }, [loading, seenReady, unlocked.length])

  const groups = useMemo(
    () =>
      BADGE_CATEGORIES.map((cat) => ({
        cat,
        items: results
          .filter((r) => r.badge.category === cat)
          .filter((r) => (filter === 'all' ? true : filter === 'unlocked' ? r.unlocked : !r.unlocked)),
      })).filter((g) => g.items.length),
    [results, filter],
  )

  if (loading) return <Spinner label="Counting your badges…" />

  return (
    <div className="pb-6">
      <ProgressStyles />
      <PageHeader title="Achievements" subtitle="Badges you earn by learning, practising and worshipping." />

      <div className="geo sp-rise relative mb-5 overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500 to-amber-700 p-5 text-white shadow-lg">
        <div className="flex items-center gap-4">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-white/20"><Trophy size={34} /></span>
          <div className="flex-1">
            <div className="text-4xl font-black leading-none">{unlocked.length}<span className="text-xl font-bold text-white/75"> / {results.length}</span></div>
            <div className="mt-1 text-sm text-white/85">badges unlocked</div>
          </div>
        </div>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/25">
          <div className="sp-shine h-full rounded-full bg-white transition-all duration-700" style={{ width: `${(unlocked.length / Math.max(1, results.length)) * 100}%` }} />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {(['bronze', 'silver', 'gold', 'emerald', 'ruby'] as const).map((t) => {
            const c = unlocked.filter((r) => r.badge.tier === t).length
            return (
              <span key={t} className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-xs font-semibold">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: `linear-gradient(135deg, ${TIER_STYLE[t].from}, ${TIER_STYLE[t].to})` }} />
                {TIER_STYLE[t].label} {c}
              </span>
            )
          })}
        </div>
      </div>

      <Segmented<Filter>
        value={filter} onChange={setFilter} className="mb-5 max-w-sm"
        options={[{ value: 'all', label: 'All' }, { value: 'unlocked', label: `Unlocked (${unlocked.length})` }, { value: 'locked', label: 'Locked' }]}
      />

      {groups.map((g) => (
        <section key={g.cat} className="mb-6">
          <h2 className="mb-2 flex items-center gap-2 text-lg font-bold">
            {g.cat}
            <Pill tone="muted">{results.filter((r) => r.badge.category === g.cat && r.unlocked).length}/{results.filter((r) => r.badge.category === g.cat).length}</Pill>
          </h2>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
            {g.items.map((r, i) => (
              <button
                key={r.badge.id}
                onClick={() => { play(r.unlocked ? 'reveal' : 'tap'); setOpen(r) }}
                className={cx(
                  'sp-rise flex flex-col items-center rounded-2xl border p-3 text-center transition hover:-translate-y-0.5 hover:shadow-md',
                  r.unlocked ? 'border-gold/40 bg-gradient-to-b from-gold-soft/70 to-surface' : 'border-line bg-surface',
                )}
                style={{ animationDelay: `${Math.min(i, 12) * 30}ms` }}
              >
                <BadgeArt badge={r.badge} unlocked={r.unlocked} size={64} />
                <span className={cx('mt-2 line-clamp-2 text-xs font-bold leading-tight', !r.unlocked && 'text-muted')}>{r.badge.title}</span>
                {r.unlocked ? (
                  <span className="mt-1 text-[10px] font-semibold text-gold">{TIER_STYLE[r.badge.tier].label}</span>
                ) : (
                  <>
                    <Bar value={r.progress} className="mt-1.5 h-1" />
                    <span className="mt-1 text-[10px] text-muted tabular-nums">{fmtNum(Math.min(r.value, r.badge.target))}/{fmtNum(r.badge.target)}</span>
                  </>
                )}
              </button>
            ))}
          </div>
        </section>
      ))}
      {!groups.length && <p className="py-10 text-center text-sm text-muted">{filter === 'unlocked' ? 'No badges yet. Your first one is just a lesson away!' : 'Every badge is unlocked. MashaAllah!'}</p>}

      <Modal open={!!open} onClose={() => setOpen(null)}>
        {open && <BadgeDetail r={open} />}
      </Modal>

      <Modal open={!!celebrate} onClose={() => setCelebrate(null)}>
        {celebrate && (
          <div className="text-center">
            <div className="mb-1 text-xs font-bold uppercase tracking-widest text-gold">New badge!</div>
            <BadgeDetail r={celebrate} />
            <Button variant="gold" className="mt-4 w-full" onClick={() => setCelebrate(null)}>Alhamdulillah!</Button>
          </div>
        )}
      </Modal>
    </div>
  )
}

function BadgeDetail({ r }: { r: BadgeResult }) {
  const t = TIER_STYLE[r.badge.tier]
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative my-2">
        {r.unlocked && <span className="sp-glow absolute inset-0 rounded-full blur-xl" style={{ background: t.from }} />}
        <BadgeArt badge={r.badge} unlocked={r.unlocked} size={132} className="sp-bounce" />
      </div>
      <h3 className="mt-2 text-xl font-extrabold">{r.badge.title}</h3>
      <div className="mt-1 flex gap-1.5">
        <Pill tone="muted">{r.badge.category}</Pill>
        <Pill tone="gold">{t.label}</Pill>
      </div>
      <p className="mt-3 max-w-xs text-sm text-muted">{r.badge.desc}</p>
      <div className="mt-4 w-full max-w-xs">
        <Bar value={r.progress} tone={r.unlocked ? 'gold' : 'brand'} />
        <div className="mt-1 text-xs text-muted">
          {r.unlocked ? 'Unlocked ✨' : `${fmtNum(Math.min(r.value, r.badge.target))} of ${fmtNum(r.badge.target)}${r.badge.unit ? ` ${r.badge.unit}` : ''}`}
        </div>
      </div>
    </div>
  )
}
