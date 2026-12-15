import { useId } from 'react'
import { Lock } from 'lucide-react'
import { cx } from '../../components/ui'
import { TIER_STYLE, type Badge } from './badges'

export function BadgeArt({ badge, unlocked, size = 72, className }: { badge: Badge; unlocked: boolean; size?: number; className?: string }) {
  const id = useId().replace(/:/g, '')
  const t = TIER_STYLE[badge.tier]
  return (
    <span className={cx('relative inline-grid shrink-0 place-items-center', className)} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} className={cx('drop-shadow-sm', !unlocked && 'opacity-35 grayscale')} aria-hidden>
        <defs>
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={t.from} />
            <stop offset="1" stopColor={t.to} />
          </linearGradient>
          <radialGradient id={`r${id}`} cx=".35" cy=".3" r=".8">
            <stop offset="0" stopColor="#fff" stopOpacity=".55" />
            <stop offset=".6" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g transform="translate(50 50)">
          <rect x="-33" y="-33" width="66" height="66" rx="6" fill={`url(#g${id})`} stroke={t.ring} strokeWidth="2.5" />
          <rect x="-33" y="-33" width="66" height="66" rx="6" fill={`url(#g${id})`} stroke={t.ring} strokeWidth="2.5" transform="rotate(45)" />
          <circle r="30" fill={`url(#g${id})`} stroke={t.ring} strokeOpacity=".5" strokeWidth="1.5" />
          <circle r="25" fill="none" stroke="#fff" strokeOpacity=".5" strokeDasharray="2 3" />
          <circle r="44" fill={`url(#r${id})`} />
        </g>
      </svg>
      <span className={cx('absolute select-none leading-none', !unlocked && 'opacity-40 grayscale')} style={{ fontSize: size * 0.36 }}>
        {badge.emoji}
      </span>
      {!unlocked && (
        <span className="absolute -bottom-0.5 -right-0.5 grid h-6 w-6 place-items-center rounded-full border border-line bg-surface text-muted shadow-sm">
          <Lock size={12} />
        </span>
      )}
    </span>
  )
}
