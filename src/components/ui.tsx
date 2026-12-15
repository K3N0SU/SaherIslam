import { useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type Ref, type SelectHTMLAttributes } from 'react'
import { Link, useNavigate } from 'react-router'
import { ChevronLeft, Loader2, X } from 'lucide-react'
import { play } from '../lib/sound'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'gold' | 'outline'
const variants: Record<Variant, string> = {
  primary: 'bg-brand text-brand-ink hover:brightness-110 shadow-sm',
  secondary: 'bg-brand-soft text-brand hover:brightness-95',
  ghost: 'hover:bg-surface-2 text-ink',
  danger: 'bg-danger text-white hover:brightness-110',
  gold: 'bg-gold text-black hover:brightness-110 shadow-sm',
  outline: 'border border-line bg-surface hover:bg-surface-2 text-ink',
}

export function Button({
  variant = 'primary', size = 'md', loading, className, children, onClick, sound = true, ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' | 'lg' | 'icon'; loading?: boolean; sound?: boolean }) {
  return (
    <button
      {...rest}
      onClick={(e) => { if (sound) play('tap'); onClick?.(e) }}
      disabled={rest.disabled || loading}
      className={cx(
        'inline-flex select-none items-center justify-center gap-2 rounded-xl font-semibold transition active:scale-[.97] disabled:pointer-events-none disabled:opacity-50',
        size === 'sm' && 'h-9 px-3 text-sm',
        size === 'md' && 'h-11 px-4 text-sm',
        size === 'lg' && 'h-13 px-6 text-base',
        size === 'icon' && 'h-10 w-10',
        variants[variant],
        className,
      )}
    >
      {loading && <Loader2 className="animate-spin" size={16} />}
      {children}
    </button>
  )
}

export function Card({ className, children, onClick }: { className?: string; children: ReactNode; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      className={cx('rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_0_rgba(0,0,0,.02)]', onClick && 'cursor-pointer transition hover:-translate-y-0.5 hover:shadow-md', className)}
    >
      {children}
    </div>
  )
}

export function Input({ label, hint, className, ref, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string; ref?: Ref<HTMLInputElement> }) {
  return (
    <label className="block">
      {label && <span className="mb-1 block text-sm font-medium text-muted">{label}</span>}
      <input
        ref={ref}
        {...rest}
        className={cx('h-11 w-full rounded-xl border border-line bg-surface px-3 text-ink outline-none transition placeholder:text-muted/70 focus:border-brand focus:ring-2 focus:ring-brand/20', className)}
      />
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  )
}

export function Select({ label, children, className, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <label className="block">
      {label && <span className="mb-1 block text-sm font-medium text-muted">{label}</span>}
      <select {...rest} className={cx('h-11 w-full rounded-xl border border-line bg-surface px-3 text-ink outline-none focus:border-brand', className)}>
        {children}
      </select>
    </label>
  )
}

export function Toggle({ checked, onChange, label, desc }: { checked: boolean; onChange: (v: boolean) => void; label: string; desc?: string }) {
  return (
    <button type="button" onClick={() => { play('tap'); onChange(!checked) }} className="flex w-full items-center justify-between gap-4 py-2 text-left">
      <span>
        <span className="block font-medium">{label}</span>
        {desc && <span className="block text-xs text-muted">{desc}</span>}
      </span>
      <span className={cx('relative h-7 w-12 shrink-0 rounded-full transition', checked ? 'bg-brand' : 'bg-line')}>
        <span className={cx('absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all', checked ? 'left-6' : 'left-1')} />
      </span>
    </button>
  )
}

export function Segmented<T extends string>({ value, onChange, options, className }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode }[]; className?: string }) {
  return (
    <div className={cx('flex rounded-xl bg-surface-2 p-1', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => { play('tap'); onChange(o.value) }}
          className={cx('flex-1 rounded-lg px-3 py-1.5 text-sm font-medium transition', value === o.value ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink')}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Pill({ children, className, tone = 'brand' }: { children: ReactNode; className?: string; tone?: 'brand' | 'gold' | 'muted' | 'danger' }) {
  const t = { brand: 'bg-brand-soft text-brand', gold: 'bg-gold-soft text-gold', muted: 'bg-surface-2 text-muted', danger: 'bg-danger/15 text-danger' }[tone]
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold', t, className)}>{children}</span>
}

export function Progress({ value, className, tone = 'brand' }: { value: number; className?: string; tone?: 'brand' | 'gold' }) {
  return (
    <div className={cx('h-2 w-full overflow-hidden rounded-full bg-surface-2', className)}>
      <div className={cx('h-full rounded-full transition-all duration-500', tone === 'gold' ? 'bg-gold' : 'bg-brand')} style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
    </div>
  )
}

export function Ring({ value, size = 64, stroke = 7, children, tone = 'brand' }: { value: number; size?: number; stroke?: number; children?: ReactNode; tone?: 'brand' | 'gold' }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--surface-2)" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={tone === 'gold' ? 'var(--gold)' : 'var(--brand)'} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(1, value)))} style={{ transition: 'stroke-dashoffset .6s' }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-sm font-bold">{children}</div>
    </div>
  )
}

export function PageHeader({ title, subtitle, back, right }: { title: ReactNode; subtitle?: ReactNode; back?: boolean | string; right?: ReactNode }) {
  const nav = useNavigate()
  return (
    <div className="mb-4 flex items-start gap-2">
      {back && (
        <button onClick={() => (typeof back === 'string' ? nav(back) : nav(-1))} className="-ml-2 mt-0.5 rounded-xl p-2 hover:bg-surface-2" aria-label="Back">
          <ChevronLeft />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
      </div>
      {right}
    </div>
  )
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className={cx('animate-pop max-h-[90vh] w-full overflow-y-auto rounded-t-3xl bg-surface p-5 shadow-2xl sm:rounded-3xl', wide ? 'sm:max-w-2xl' : 'sm:max-w-md')}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-surface-2" aria-label="Close"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 text-muted">
      <Loader2 className="animate-spin text-brand" size={28} />
      {label && <span className="text-sm">{label}</span>}
    </div>
  )
}

export function Empty({ icon, title, desc, action }: { icon?: ReactNode; title: string; desc?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line px-6 py-10 text-center">
      {icon && <div className="text-4xl">{icon}</div>}
      <div className="font-semibold">{title}</div>
      {desc && <p className="max-w-sm text-sm text-muted">{desc}</p>}
      {action}
    </div>
  )
}

export function Tile({ to, icon, title, desc, color = 'brand' }: { to: string; icon: ReactNode; title: string; desc?: string; color?: 'brand' | 'gold' | 'blue' | 'purple' | 'rose' | 'teal' }) {
  const c = {
    brand: 'from-emerald-500/15 to-emerald-500/5 text-emerald-600 dark:text-emerald-400',
    gold: 'from-amber-500/20 to-amber-500/5 text-amber-600 dark:text-amber-400',
    blue: 'from-sky-500/15 to-sky-500/5 text-sky-600 dark:text-sky-400',
    purple: 'from-violet-500/15 to-violet-500/5 text-violet-600 dark:text-violet-400',
    rose: 'from-rose-500/15 to-rose-500/5 text-rose-600 dark:text-rose-400',
    teal: 'from-teal-500/15 to-teal-500/5 text-teal-600 dark:text-teal-400',
  }[color]
  return (
    <Link to={to} onClick={() => play('tap')} className="group rounded-2xl border border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className={cx('mb-3 grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br', c)}>{icon}</div>
      <div className="font-semibold leading-tight">{title}</div>
      {desc && <div className="mt-0.5 text-xs text-muted">{desc}</div>}
    </Link>
  )
}

export function Section({ title, action, children, className }: { title: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx('mb-6', className)}>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-lg font-bold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}
