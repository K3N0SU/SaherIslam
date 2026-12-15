import { Link } from 'react-router'
import { Check, PlayCircle } from 'lucide-react'
import { GUIDES, RAKAH_TABLE } from '../../data/salah'
import { Card, PageHeader, Section, cx } from '../../components/ui'
import { useProfileState } from '../../lib/useProfileState'
import { useActiveProfile } from '../../stores/auth'
import { play } from '../../lib/sound'
import { Figure } from './Figure'

export default function LearnToPray() {
  const kid = useActiveProfile()?.ageBand === 'kid'
  const [done] = useProfileState<string[]>('guidesDone', [])
  return (
    <div className="pb-6">
      <PageHeader title={kid ? 'Let\'s learn to pray! 🤲' : 'Learn to pray'} subtitle="Purification, ṣalāh and special prayers, step by step" back="/learn" />

      <Link to="/pray/salah?mode=along" onClick={() => play('start')} className="mb-6 flex items-center gap-4 overflow-hidden rounded-3xl bg-gradient-to-br from-teal-600 to-emerald-700 p-5 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
        <div className="rounded-2xl bg-white/90 p-1"><Figure posture="sujood" size={72} /></div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold uppercase tracking-wider opacity-80">Pray along</div>
          <div className="text-xl font-extrabold">Follow a full prayer</div>
          <div className="text-sm opacity-90">Timed steps, the words to say, and a rakʿah counter</div>
        </div>
        <PlayCircle size={40} className="shrink-0" />
      </Link>

      <Section title="Guides">
        <div className="grid gap-3 sm:grid-cols-2">
          {GUIDES.map((g) => (
            <Link key={g.id} to={`/pray/${g.id}`} onClick={() => play('tap')} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 transition hover:-translate-y-0.5 hover:shadow-md">
              <div className={cx('grid shrink-0 place-items-center rounded-2xl bg-brand-soft', kid ? 'h-16 w-16 text-4xl' : 'h-12 w-12 text-2xl')}>{g.emoji}</div>
              <div className="min-w-0 flex-1">
                <div className="font-bold leading-tight">{g.title}</div>
                <div className="text-xs text-muted">{g.desc}</div>
                <div className="mt-0.5 text-[11px] text-muted">{g.steps.length} steps</div>
              </div>
              {done.includes(g.id) && <span className="grid h-6 w-6 place-items-center rounded-full bg-ok text-white"><Check size={14} strokeWidth={3} /></span>}
            </Link>
          ))}
        </div>
      </Section>

      <Section title="The five daily prayers">
        <div className="overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[480px] text-sm">
            <thead className="bg-surface-2 text-left text-xs uppercase tracking-wide text-muted">
              <tr><th className="px-3 py-2">Prayer</th><th className="px-3 py-2">Sunnah before</th><th className="px-3 py-2 text-center">Farḍ</th><th className="px-3 py-2">Sunnah after</th></tr>
            </thead>
            <tbody>
              {RAKAH_TABLE.map((r) => (
                <tr key={r.prayer} className="border-t border-line align-top">
                  <td className="px-3 py-2 font-semibold">{r.prayer}{r.note && <div className="mt-0.5 text-[11px] font-normal text-muted">{r.note}</div>}</td>
                  <td className="px-3 py-2">{r.before}</td>
                  <td className="px-3 py-2 text-center"><span className="inline-grid h-7 w-7 place-items-center rounded-full bg-brand text-sm font-bold text-brand-ink">{r.fard}</span></td>
                  <td className="px-3 py-2">{r.after}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted">Sunnah muʾakkadah = regularly practised by the Prophet ﷺ. Counts follow the common positions of the four madhhabs; ask a local scholar for your school's details.</p>
      </Section>

      <Card className="grid grid-cols-4 gap-2 text-center sm:grid-cols-8">
        {(['qiyam', 'ruku', 'itidal', 'sujood', 'jalsah', 'tashahhud', 'salamR', 'dua'] as const).map((p) => (
          <div key={p} className="flex flex-col items-center"><Figure posture={p} size={56} /><span className="text-[10px] capitalize text-muted">{p.replace('salamR', 'salām')}</span></div>
        ))}
      </Card>
    </div>
  )
}
