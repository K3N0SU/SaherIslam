import type { BodyPart, Posture } from '../../data/salah'
import { cx } from '../../components/ui'

type Line = [number, number, number, number]
interface Pose { head: [number, number]; lines: Line[]; turn?: 'l' | 'r' }

const P: Record<Exclude<Posture, 'none'>, Pose> = {
  stand: { head: [60, 22], lines: [[60, 33, 60, 80], [60, 80, 53, 128], [60, 80, 67, 128], [60, 40, 51, 62], [51, 62, 53, 84], [60, 40, 69, 62], [69, 62, 67, 84]] },
  takbir: { head: [60, 22], lines: [[60, 33, 60, 80], [60, 80, 53, 128], [60, 80, 67, 128], [60, 40, 45, 44], [45, 44, 47, 22], [60, 40, 75, 44], [75, 44, 73, 22]] },
  qiyam: { head: [60, 22], lines: [[60, 33, 60, 80], [60, 80, 53, 128], [60, 80, 67, 128], [60, 40, 49, 56], [49, 56, 63, 62], [60, 40, 71, 56], [71, 56, 57, 60]] },
  itidal: { head: [60, 22], lines: [[60, 33, 60, 80], [60, 80, 53, 128], [60, 80, 67, 128], [60, 40, 52, 62], [52, 62, 54, 84], [60, 40, 68, 62], [68, 62, 66, 84]] },
  ruku: { head: [26, 80], lines: [[36, 80, 80, 80], [80, 80, 80, 128], [80, 80, 86, 128], [44, 80, 62, 92], [62, 92, 76, 104]] },
  sujood: { head: [30, 120], lines: [[39, 115, 88, 88], [88, 88, 74, 127], [74, 128, 102, 128], [102, 128, 104, 120], [48, 110, 60, 118], [60, 118, 44, 127]] },
  jalsah: { head: [76, 52], lines: [[77, 63, 80, 112], [80, 112, 46, 124], [46, 128, 90, 128], [78, 72, 64, 96], [64, 96, 52, 114]] },
  tashahhud: { head: [76, 52], lines: [[77, 63, 80, 112], [80, 112, 46, 124], [46, 128, 90, 128], [78, 72, 64, 96], [64, 96, 52, 114], [52, 114, 45, 105]] },
  salamR: { head: [66, 56], turn: 'r', lines: [[60, 66, 60, 108], [60, 108, 38, 124], [38, 124, 82, 124], [60, 74, 46, 96], [46, 96, 44, 116], [60, 74, 74, 96], [74, 96, 76, 116]] },
  salamL: { head: [54, 56], turn: 'l', lines: [[60, 66, 60, 108], [60, 108, 38, 124], [38, 124, 82, 124], [60, 74, 46, 96], [46, 96, 44, 116], [60, 74, 74, 96], [74, 96, 76, 116]] },
  dua: { head: [60, 54], lines: [[60, 65, 60, 108], [60, 108, 38, 124], [38, 124, 82, 124], [60, 74, 48, 92], [48, 92, 50, 78], [60, 74, 72, 92], [72, 92, 70, 78]] },
}

const SPOTS: Record<BodyPart, [number, number, number][]> = {
  hands: [[53, 86, 6], [67, 86, 6]],
  mouth: [[60, 27, 4]],
  nose: [[60, 21, 3.5]],
  face: [[60, 22, 11]],
  arms: [[52, 62, 9], [68, 62, 9]],
  head: [[60, 14, 8]],
  ears: [[49, 22, 3.5], [71, 22, 3.5]],
  feet: [[53, 128, 6], [67, 128, 6]],
  body: [[60, 70, 34]],
}

export function Figure({ posture, highlight = [], size = 120, className, animate }: { posture: Posture; highlight?: BodyPart[]; size?: number; className?: string; animate?: boolean }) {
  if (posture === 'none') {
    return <div className={cx('grid place-items-center rounded-2xl bg-surface-2 text-4xl', className)} style={{ width: size, height: size * 1.17 }}>📋</div>
  }
  const p = P[posture]
  return (
    <svg viewBox="0 0 120 140" width={size} height={size * 1.17} className={cx('shrink-0', animate && 'animate-pop', className)} role="img" aria-label={`Posture: ${posture}`}>
      <rect x="10" y="129" width="100" height="5" rx="2.5" fill="var(--brand)" opacity=".25" />
      {highlight.flatMap((h) => SPOTS[h]).map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#38bdf8" opacity=".35" className="animate-pulse" />
      ))}
      <g stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
        {p.lines.map((l, i) => <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} />)}
      </g>
      <circle cx={p.head[0]} cy={p.head[1]} r="10" fill="var(--surface)" stroke="var(--ink)" strokeWidth="4" />
      {p.turn && (
        <path d={p.turn === 'r' ? 'M84 50 l8 6 l-8 6' : 'M36 50 l-8 6 l8 6'} stroke="var(--brand)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {highlight.length > 0 && highlight.flatMap((h) => SPOTS[h]).map(([x, y, r], i) => (
        <circle key={`o${i}`} cx={x} cy={y} r={r} fill="none" stroke="#0ea5e9" strokeWidth="1.5" />
      ))}
    </svg>
  )
}
