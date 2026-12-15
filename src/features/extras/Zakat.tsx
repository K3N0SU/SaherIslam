import { useMemo, useState } from 'react'
import { AlertTriangle, Calculator, Coins, Info, RotateCcw } from 'lucide-react'
import { Button, Card, Input, PageHeader, Pill, Progress, Section, Segmented, cx } from '../../components/ui'
import { feedback } from '../../lib/sound'
import { useProfileState } from '../../lib/useProfileState'

const GOLD_NISAB_G = 87.48
const SILVER_NISAB_G = 612.36
const RATE = 0.025

interface ZState {
  currency: string
  goldPrice: string
  silverPrice: string
  basis: 'gold' | 'silver'
  cash: string; bank: string; goldG: string; silverG: string; invest: string; inventory: string; receivable: string; debts: string
  hawl: boolean
}
const INIT: ZState = { currency: 'USD', goldPrice: '', silverPrice: '', basis: 'silver', cash: '', bank: '', goldG: '', silverG: '', invest: '', inventory: '', receivable: '', debts: '', hawl: true }
const num = (s: string) => { const n = parseFloat(s.replace(/,/g, '')); return Number.isFinite(n) && n > 0 ? n : 0 }

const FIELDS: { k: keyof ZState; label: string; hint: string; unit?: 'g' }[] = [
  { k: 'cash', label: 'Cash in hand', hint: 'Physical cash at home or on you.' },
  { k: 'bank', label: 'Bank balances', hint: 'Current, savings and deposit accounts, digital wallets.' },
  { k: 'goldG', label: 'Gold (grams)', hint: 'Gold you own. Scholars differ on everyday worn jewellery (see notes).', unit: 'g' },
  { k: 'silverG', label: 'Silver (grams)', hint: 'Silver coins, bars and items.', unit: 'g' },
  { k: 'invest', label: 'Investments', hint: 'Shares held for trading at market value; for long-term shares many scholars zakat the zakatable assets portion.' },
  { k: 'inventory', label: 'Business inventory', hint: 'Stock for sale, valued at current sale price.' },
  { k: 'receivable', label: 'Money owed to you', hint: 'Loans you expect to be repaid.' },
]

export default function Zakat() {
  const [s, setS] = useProfileState<ZState>('zakat', INIT)
  const [showNotes, setShowNotes] = useState(false)
  const set = (p: Partial<ZState>) => setS((prev) => ({ ...prev, ...p }))
  const cur = s.currency || 'USD'
  const fmt = (n: number) => {
    try { return n.toLocaleString(undefined, { style: 'currency', currency: cur, maximumFractionDigits: 2 }) } catch { return `${n.toFixed(2)} ${cur}` }
  }

  const r = useMemo(() => {
    const gp = num(s.goldPrice), sp = num(s.silverPrice)
    const goldVal = num(s.goldG) * gp
    const silverVal = num(s.silverG) * sp
    const assets = num(s.cash) + num(s.bank) + goldVal + silverVal + num(s.invest) + num(s.inventory) + num(s.receivable)
    const net = Math.max(0, assets - num(s.debts))
    const nisab = s.basis === 'gold' ? GOLD_NISAB_G * gp : SILVER_NISAB_G * sp
    const priceMissing = s.basis === 'gold' ? !gp : !sp
    const due = !priceMissing && net >= nisab && s.hawl ? net * RATE : 0
    return { goldVal, silverVal, assets, net, nisab, priceMissing, due, above: !priceMissing && net >= nisab }
  }, [s])

  return (
    <div className="pb-10">
      <PageHeader title="Zakat calculator" subtitle="Work out the 2.5% due on wealth held for a lunar year" />

      <Card className="mb-5 overflow-hidden bg-gradient-to-br from-gold-soft to-surface">
        <div className="flex items-center gap-2 text-sm font-semibold text-gold"><Coins size={16} /> Zakat due</div>
        <div className="mt-1 text-4xl font-extrabold tracking-tight">{fmt(r.due)}</div>
        <div className="mt-2 flex flex-wrap gap-2">
          <Pill tone="muted">Net zakatable: {fmt(r.net)}</Pill>
          <Pill tone={r.above ? 'brand' : 'muted'}>Nisab: {r.priceMissing ? 'enter price' : fmt(r.nisab)}</Pill>
        </div>
        {!r.priceMissing && r.nisab > 0 && (
          <div className="mt-3">
            <Progress value={r.net / r.nisab} tone="gold" />
            <p className="mt-1 text-xs text-muted">
              {r.above ? (s.hawl ? 'Your wealth is above the nisab, so zakat is due.' : 'Above nisab, but zakat is due only once a full lunar year (hawl) has passed.') : `${fmt(r.nisab - r.net)} below the nisab: no zakat is due.`}
            </p>
          </div>
        )}
      </Card>

      <Section title="1. Prices and nisab">
        <Card className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <Input label="Currency" value={s.currency} maxLength={3} onChange={(e) => set({ currency: e.target.value.toUpperCase() })} />
            <Input label="Gold / gram" inputMode="decimal" value={s.goldPrice} onChange={(e) => set({ goldPrice: e.target.value })} placeholder="0.00" />
            <Input label="Silver / gram" inputMode="decimal" value={s.silverPrice} onChange={(e) => set({ silverPrice: e.target.value })} placeholder="0.00" />
          </div>
          <p className="text-xs text-muted">Enter today’s price per gram from your local jeweller or a market source. The app does not fetch prices.</p>
          <Segmented<'gold' | 'silver'> value={s.basis} onChange={(v) => set({ basis: v })}
            options={[{ value: 'silver', label: `Silver nisab · ${SILVER_NISAB_G} g` }, { value: 'gold', label: `Gold nisab · ${GOLD_NISAB_G} g` }]} />
          <p className="flex gap-2 text-xs text-muted"><Info size={14} className="mt-0.5 shrink-0" />
            The silver nisab is lower, so more people pay zakat and the poor benefit more; many contemporary scholars recommend it for cash. Others use gold. Follow the view of your scholar.</p>
        </Card>
      </Section>

      <Section title="2. Your assets">
        <Card className="space-y-3">
          {FIELDS.map((f) => (
            <div key={f.k}>
              <Input label={f.label} hint={f.hint} inputMode="decimal" placeholder={f.unit === 'g' ? 'grams' : '0.00'} value={s[f.k] as string} onChange={(e) => set({ [f.k]: e.target.value } as Partial<ZState>)} />
              {f.k === 'goldG' && num(s.goldG) > 0 && <p className="mt-1 text-xs font-semibold text-gold">≈ {fmt(r.goldVal)}</p>}
              {f.k === 'silverG' && num(s.silverG) > 0 && <p className="mt-1 text-xs font-semibold text-muted">≈ {fmt(r.silverVal)}</p>}
            </div>
          ))}
        </Card>
      </Section>

      <Section title="3. Deductions">
        <Card className="space-y-3">
          <Input label="Debts due now" hint="Debts and bills due immediately (e.g. this month’s instalment), not the whole long-term mortgage." inputMode="decimal" placeholder="0.00" value={s.debts} onChange={(e) => set({ debts: e.target.value })} />
          <label className="flex items-center gap-3 text-sm">
            <input type="checkbox" checked={s.hawl} onChange={(e) => set({ hawl: e.target.checked })} className="h-5 w-5 accent-[var(--brand)]" />
            A full lunar year (hawl) has passed with my wealth at or above the nisab
          </label>
        </Card>
      </Section>

      <div className="mb-6 grid grid-cols-2 gap-2">
        <Button onClick={() => feedback(r.due > 0 ? 'complete' : 'correct', 15)}><Calculator size={18} /> {r.due > 0 ? fmt(r.due) : 'Calculate'}</Button>
        <Button variant="outline" onClick={() => { setS({ ...INIT, currency: s.currency, goldPrice: s.goldPrice, silverPrice: s.silverPrice, basis: s.basis }); feedback('flip') }}><RotateCcw size={16} /> Reset amounts</Button>
      </div>

      <Card className="mb-4">
        <button className="flex w-full items-center justify-between font-semibold" onClick={() => setShowNotes((v) => !v)}>
          How zakat works <span className="text-muted">{showNotes ? '−' : '+'}</span>
        </button>
        <div className={cx('grid gap-2 overflow-hidden text-sm text-muted transition-all', showNotes ? 'mt-3' : 'h-0')}>
          <p><b className="text-ink">The rate:</b> 2.5% (one fortieth) of zakatable wealth that has been owned for one lunar year and stays at or above the nisab.</p>
          <p><b className="text-ink">Nisab:</b> the minimum threshold, traditionally 20 mithqal of gold (about 87.48 g) or 200 dirhams of silver (about 612.36 g).</p>
          <p><b className="text-ink">Not zakatable:</b> your home, car, furniture, clothes and tools you use, and business equipment.</p>
          <p><b className="text-ink">Jewellery:</b> the Hanafi school requires zakat on gold and silver jewellery; the Maliki, Shafi‘i and Hanbali schools generally exempt jewellery worn normally. Gold kept as savings is zakatable in all views.</p>
          <p><b className="text-ink">Recipients:</b> the eight categories in Surah at-Tawbah 9:60, including the poor, the needy, and those in debt.</p>
        </div>
      </Card>

      <div className="flex gap-3 rounded-2xl border border-gold/40 bg-gold-soft p-4 text-sm">
        <AlertTriangle className="shrink-0 text-gold" size={20} />
        <p>This calculator is an educational estimate. Pensions, crypto, business partnerships, agricultural produce, livestock and debts have detailed rulings. Please consult a qualified scholar or your local zakat authority for your situation.</p>
      </div>
    </div>
  )
}
