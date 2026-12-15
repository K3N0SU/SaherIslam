import { GROUPS, POINTS, type PointId } from '../../data/letters'
import { cx } from '../../components/ui'

const SPOTS: Record<PointId, { x: number; y: number; rx: number; ry: number; label: [number, number] }> = {
  jawf: { x: 150, y: 138, rx: 0, ry: 0, label: [222, 175] },
  'halq-aqsa': { x: 222, y: 270, rx: 12, ry: 15, label: [252, 274] },
  'halq-wasat': { x: 222, y: 232, rx: 12, ry: 15, label: [252, 236] },
  'halq-adna': { x: 219, y: 194, rx: 12, ry: 14, label: [252, 198] },
  'lisan-qaf': { x: 196, y: 160, rx: 10, ry: 9, label: [196, 186] },
  'lisan-kaf': { x: 174, y: 150, rx: 10, ry: 8, label: [174, 176] },
  'lisan-wasat': { x: 138, y: 142, rx: 13, ry: 8, label: [138, 166] },
  'lisan-dad': { x: 112, y: 156, rx: 10, ry: 7, label: [112, 176] },
  'lisan-lam': { x: 94, y: 150, rx: 8, ry: 6, label: [100, 170] },
  'lisan-noon': { x: 80, y: 152, rx: 6, ry: 5, label: [86, 170] },
  'lisan-ra': { x: 86, y: 142, rx: 6, ry: 5, label: [86, 132] },
  'lisan-nitiyyah': { x: 71, y: 146, rx: 5, ry: 5, label: [71, 132] },
  'lisan-asaliyyah': { x: 66, y: 172, rx: 5, ry: 5, label: [80, 190] },
  'lisan-lithawiyyah': { x: 59, y: 160, rx: 5, ry: 5, label: [59, 132] },
  'shafah-fa': { x: 50, y: 172, rx: 6, ry: 6, label: [30, 196] },
  shafatan: { x: 38, y: 162, rx: 7, ry: 15, label: [22, 140] },
  khayshum: { x: 120, y: 104, rx: 46, ry: 11, label: [120, 108] },
}

export function MouthDiagram({
  active = [], selected, onSelect, className, showLabels, highlightJawf,
}: {
  active?: PointId[]
  selected?: PointId | null
  onSelect?: (p: PointId) => void
  className?: string
  showLabels?: boolean
  highlightJawf?: boolean
}) {
  const interactive = !!onSelect
  const isOn = (p: PointId) => active.includes(p) || selected === p
  const jawfOn = highlightJawf || isOn('jawf')
  return (
    <svg viewBox="0 0 300 300" className={cx('h-auto w-full select-none', className)} role="img" aria-label="Diagram of the mouth and throat showing articulation points">
      <defs>
        <radialGradient id="md-glow">
          <stop offset="0%" stopColor="currentColor" stopOpacity=".9" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M150 14 C96 14 58 44 54 86 L52 96 C44 104 30 110 20 118 C16 122 20 128 28 128 L46 128 C40 132 34 140 34 148 C34 154 38 158 36 162 C34 168 34 176 38 182 C34 190 38 198 46 204 C48 214 54 222 66 226 C96 236 130 238 158 236 L166 300 L290 300 C286 270 284 240 290 210 C300 170 298 120 286 80 C270 38 214 14 150 14 Z"
        fill="var(--surface-2)" stroke="var(--line)" strokeWidth="2"
      />
      <path d="M58 98 C80 88 140 88 176 98 C186 102 190 110 182 114 C150 118 92 118 62 112 Z" fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5" />
      <path
        d="M60 160 C80 134 130 124 172 132 C190 136 204 144 210 160 L210 286 L236 286 L236 168 C236 140 214 122 184 118 C140 112 86 118 60 140 Z"
        fill={jawfOn ? GROUPS.jawf.color : 'transparent'} fillOpacity={jawfOn ? 0.18 : 0}
        stroke={jawfOn ? GROUPS.jawf.color : 'var(--line)'} strokeDasharray="4 4" strokeWidth={jawfOn ? 2 : 1}
        className={cx(interactive && 'cursor-pointer')}
        onClick={() => onSelect?.('jawf')}
      />
      <path d="M62 136 C86 122 140 118 176 124 C192 128 202 136 206 148" fill="none" stroke="var(--muted)" strokeWidth="3" strokeLinecap="round" />
      <path d="M206 148 C208 156 206 164 202 166 C198 164 198 156 200 150" fill="var(--muted)" opacity=".7" />
      <path d="M236 150 L236 296" stroke="var(--muted)" strokeWidth="3" strokeLinecap="round" />
      <path d="M208 178 L208 296" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" opacity=".6" />
      <path
        d="M64 174 C64 160 84 148 112 146 C140 144 168 146 186 156 C200 164 206 176 206 192 L204 236 C186 232 140 222 110 208 C88 198 70 190 64 174 Z"
        fill="#f87171" fillOpacity=".35" stroke="#f87171" strokeOpacity=".8" strokeWidth="1.5"
      />
      <path d="M56 140 L66 140 L64 160 L58 160 Z" fill="var(--surface)" stroke="var(--muted)" strokeWidth="1.2" />
      <path d="M58 166 L66 166 L68 184 L60 184 Z" fill="var(--surface)" stroke="var(--muted)" strokeWidth="1.2" />
      <path d="M36 146 C42 140 52 138 56 142 L58 160 C52 162 42 162 36 160 Z" fill="#fb7185" fillOpacity=".5" stroke="#fb7185" strokeWidth="1.2" />
      <path d="M38 166 C46 164 54 164 58 166 L60 186 C52 190 42 188 38 182 Z" fill="#fb7185" fillOpacity=".5" stroke="#fb7185" strokeWidth="1.2" />
      <path d="M210 280 L222 274 L234 280" fill="none" stroke="var(--muted)" strokeWidth="2" />

      {POINTS.filter((p) => p.id !== 'jawf').map((p) => {
        const s = SPOTS[p.id]
        const on = isOn(p.id)
        const color = GROUPS[p.group].color
        return (
          <g key={p.id} onClick={() => onSelect?.(p.id)} className={cx(interactive && 'cursor-pointer')} style={{ color }}>
            {on && <ellipse cx={s.x} cy={s.y} rx={s.rx * 2.4} ry={s.ry * 2.4} fill="url(#md-glow)" className="animate-pulse" />}
            <ellipse
              cx={s.x} cy={s.y} rx={s.rx} ry={s.ry}
              fill={color} fillOpacity={on ? 0.95 : interactive ? 0.35 : 0.15}
              stroke={color} strokeWidth={on ? 2 : 1} strokeOpacity={on || interactive ? 1 : 0.4}
            />
            {interactive && <ellipse cx={s.x} cy={s.y} rx={Math.max(s.rx, 8)} ry={Math.max(s.ry, 8)} fill="transparent" />}
            {showLabels && p.id !== 'khayshum' && (
              <text x={s.x} y={s.y + 2.5} textAnchor="middle" fontSize="7" fontWeight="800" fill={on ? '#fff' : 'var(--ink)'} pointerEvents="none">{p.n}</text>
            )}
            {(on || (showLabels && p.id === 'khayshum')) && (
              <text x={s.label[0]} y={s.label[1]} textAnchor="middle" fontSize="13" fontWeight="700" fill={color} stroke="var(--surface)" strokeWidth="3" paintOrder="stroke" pointerEvents="none">
                {p.letters.split('').join(' ')}
              </text>
            )}
          </g>
        )
      })}
      {jawfOn && (
        <text x={SPOTS.jawf.label[0]} y={SPOTS.jawf.label[1]} textAnchor="middle" fontSize="12" fontWeight="700" fill={jawfOn ? GROUPS.jawf.color : 'var(--muted)'}>ا و ي</text>
      )}
    </svg>
  )
}
