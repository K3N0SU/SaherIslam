import type { Alignment, AlignedWord } from './align'
import type { Strictness } from '../firebase/data'
import type { TajweedRule } from '../quran/tajweed'
import { hasHarakat, similarity, withHarakat } from './normalize'

export type MistakeKind = 'missed' | 'wrong-word' | 'letter' | 'harakah' | 'madd-short' | 'extra'
export interface Mistake {
  kind: MistakeKind
  wordKey?: string
  word?: string
  heard?: string
  letters?: { expected: string; heard: string }
  rule?: string
  message: string
  tip?: string
  severity: 'major' | 'minor'
}
export interface WordVerdict { key: string; state: 'ok' | 'warn' | 'err' | 'missed' }
export interface Report {
  accuracy: number
  stars: number
  verdicts: WordVerdict[]
  mistakes: Mistake[]
  ruleErrors: Record<string, number>
  checklist: { rule: string; words: string[] }[]
}

interface Level { okSim: number; warnSim: number; letters: boolean; harakah: boolean; durations: boolean; maddTolerance: number; label: string }
export const LEVELS: Record<Strictness, Level> = {
  kids: { okSim: 0.5, warnSim: 0.35, letters: false, harakah: false, durations: false, maddTolerance: 1, label: 'Kids · gentle: checks that each word is there' },
  beginner: { okSim: 0.72, warnSim: 0.5, letters: true, harakah: false, durations: false, maddTolerance: 1, label: 'Beginner: words + clear letter mix-ups' },
  intermediate: { okSim: 0.85, warnSim: 0.6, letters: true, harakah: true, durations: true, maddTolerance: 0.4, label: 'Intermediate: + vowels (harakat) and long madd length' },
  advanced: { okSim: 0.95, warnSim: 0.75, letters: true, harakah: true, durations: true, maddTolerance: 0.5, label: 'Advanced: strict, every letter, vowel and long madd counts' },
}

const CONFUSIONS: Record<string, string> = {
  'حه': 'ح comes from the MIDDLE of the throat with a breathy friction (like fogging glass while tightening the throat). ه is a soft, open breath from the deepest part of the throat.',
  'اع': 'ع comes from the middle of the throat: squeeze the throat and let the voice flow. Don\'t replace it with a plain vowel or hamzah.',
  'ءع': 'ع is voiced and continuous from the middle of the throat; ء is a clean catch at the deepest point of the throat.',
  'قك': 'ق is from the very back of the tongue touching the soft palate (deep and heavy). ك is a bit further forward and light.',
  'سص': 'ص is the heavy sister of س: raise the back of the tongue (itbaq) so it sounds full. Same whistle (safir), more depth.',
  'تط': 'ط is heavy: tongue tip on the gum ridge AND the back of the tongue raised, with a qalqalah bounce on sukun. ت is light.',
  'دض': 'ض comes from the side of the tongue against the upper molars, heavy and extended. It is not a د.',
  'ذز': 'ذ: tongue tip lightly between the teeth. ز: tongue tip behind the lower teeth with a whistle.',
  'ذظ': 'ظ is the heavy ذ: tongue tip between the teeth plus a raised back of the tongue.',
  'زظ': 'ظ: tongue tip between the teeth, heavy. ز: whistled from behind the teeth.',
  'ثس': 'ث: let the tongue tip peek between the teeth with soft air. س: tongue behind the teeth with a whistle.',
  'غخ': 'Both are from the top of the throat. غ is voiced (gargle-like), خ is voiceless (a raspy breath).',
  'هخ': 'خ is from the top of the throat with friction; ه is a soft breath from the deepest point.',
  'كخ': 'خ is a continuous rasp from the upper throat; ك is a light stop with the back of the tongue.',
  'جي': 'ج: middle of the tongue presses the hard palate firmly with a qalqalah bounce on sukun.',
  'تث': 'ث: tongue tip between the teeth. ت: tongue tip on the gum ridge behind the upper teeth.',
  'دذ': 'ذ: tongue tip between the teeth, continuous. د: a stop at the gum ridge.',
  'نم': 'م is from the lips; ن is the tongue tip at the gum ridge. Both carry ghunnah when doubled.',
  'لر': 'ر: tongue tip near the gum ridge, a little rolled but not trilled. ل: side of the tongue.',
}
const pairKey = (a: string, b: string) => [a, b].sort().join('')


const RULE_NAMES: Partial<Record<TajweedRule, string>> = {
  madda_normal: 'Natural madd (2 counts)', madda_permissible: 'Madd ʿaarid / leen (2, 4 or 6)', madda_obligatory: 'Madd muttasil (4–5 counts)', madda_necessary: 'Madd laazim (6 counts)',
  ghunnah: 'Ghunnah (2 counts)', ikhafa: 'Ikhfa', ikhafa_shafawi: 'Ikhfa shafawi', iqlab: 'Iqlab', idgham_ghunnah: 'Idgham with ghunnah', idgham_shafawi: 'Idgham shafawi',
  idgham_wo_ghunnah: 'Idgham without ghunnah', qalaqah: 'Qalqalah', laam_shamsiyah: 'Lam shamsiyyah (silent lam)', ham_wasl: 'Hamzat al-wasl', slnt: 'Silent letter',
}

export interface WordMeta {
  rules: TajweedRule[]
  qariMs?: number
}

export function analyze(al: Alignment, level: Strictness, meta: Record<string, WordMeta>, opts: { hypHasHarakat: boolean; audioSec?: number }): Report {
  const L = LEVELS[level]
  const lastHeard = [...al.words].reverse().find((w) => w.heard)?.heard
  if (lastHeard && opts.audioSec && lastHeard.end != null && opts.audioSec - 0.15 > lastHeard.end) lastHeard.end = opts.audioSec - 0.15
  const mistakes: Mistake[] = []
  const ruleErrors: Record<string, number> = {}
  const bump = (k: string) => (ruleErrors[k] = (ruleErrors[k] ?? 0) + 1)
  const verdicts: WordVerdict[] = []

  const ratioOf = (w: Alignment['words'][number]) =>
    w.heard?.start != null && w.heard?.end != null && meta[w.expected.key]?.qariMs ? ((w.heard.end - w.heard.start) * 1000) / meta[w.expected.key].qariMs! : null
  const ratios = al.words.map(ratioOf).filter((r): r is number => r != null && r > 0).sort((a, b) => a - b)
  const median = ratios.length >= 4 ? ratios[Math.floor(ratios.length / 2)] : null

  let score = 0
  for (const w of al.words) {
    const key = w.expected.key
    if (!w.heard) {
      verdicts.push({ key, state: 'missed' })
      mistakes.push({ kind: 'missed', wordKey: key, word: w.expected.text, message: `Missed the word ${w.expected.text}`, severity: 'major', tip: 'Listen to the qari, then try the ayah again slowly.' })
      bump('word')
      continue
    }
    let state: WordVerdict['state'] = w.sim >= L.okSim ? 'ok' : w.sim >= L.warnSim ? 'warn' : 'err'
    if (state === 'err') {
      mistakes.push({ kind: 'wrong-word', wordKey: key, word: w.expected.text, heard: w.heard.text, message: `Expected ${w.expected.text}, heard ${w.heard.text}`, severity: 'major' })
      bump('word')
    } else if (L.letters && w.sim < 1 && w.letterOps) {
      for (const op of letterIssues(w)) {
        const tip = CONFUSIONS[pairKey(op.expected, op.heard)]
        if (level === 'beginner' && !tip) continue
        mistakes.push({ kind: 'letter', wordKey: key, word: w.expected.text, heard: w.heard.text, letters: op, message: `In ${w.expected.text}: said “${op.heard}” instead of “${op.expected}”`, tip, severity: tip ? 'major' : 'minor' })
        bump('letter')
        state = 'warn'
      }
    }
    if (L.harakah && opts.hypHasHarakat && state === 'ok' && w.sim === 1 && hasHarakat(w.heard.text)) {
      const got = vowels(w.heard.text)
      const best = Math.max(...w.expected.forms.map((f) => similarity(vowels(f), got)))
      if (got.length >= 2 && best < (level === 'advanced' ? 0.8 : 0.65)) {
        mistakes.push({ kind: 'harakah', wordKey: key, word: w.expected.text, heard: w.heard.text, message: `${w.expected.text}: check the vowels (harakat)`, tip: 'Fatha = “a”, kasra = “i”, damma = “u”. A wrong vowel can change the meaning.', severity: 'minor' })
        bump('harakah')
        state = 'warn'
      }
    }
    const m = meta[key]
    const r = ratioOf(w)
    if (L.durations && median && r != null && state !== 'err') {
      const muttasil = /[ءأإؤئٔ]/.test(w.expected.text)
      const madd = m.rules.find((x) => x === 'madda_necessary' || (x === 'madda_obligatory' && muttasil))
      if (madd && r / median < L.maddTolerance) {
        mistakes.push({ kind: 'madd-short', wordKey: key, word: w.expected.text, rule: RULE_NAMES[madd], message: `${w.expected.text}: the madd sounds too short`, tip: `${RULE_NAMES[madd]}. Hold the stretch longer, like the qari.`, severity: 'minor' })
        bump(madd)
        state = 'warn'
      }
    }
    score += state === 'ok' ? 1 : state === 'warn' ? 0.6 : 0.1
    verdicts.push({ key, state })
  }
  if (level !== 'kids') for (const x of al.extras) {
    mistakes.push({ kind: 'extra', heard: x.text, message: `Extra word heard: ${x.text}`, severity: 'minor', tip: 'Make sure you recite only this ayah range.' })
  }
  const accuracy = al.words.length ? Math.max(0, score - (level === 'kids' ? 0 : al.extras.length * 0.25)) / al.words.length : 0
  const stars = accuracy >= 0.95 ? 3 : accuracy >= 0.8 ? 2 : accuracy >= 0.55 ? 1 : 0

  const checklist = new Map<string, string[]>()
  for (const w of al.words) for (const r of meta[w.expected.key]?.rules ?? []) {
    const name = RULE_NAMES[r]
    if (!name || r === 'ham_wasl' || r === 'slnt') continue
    checklist.set(name, [...(checklist.get(name) ?? []), w.expected.text])
  }
  return { accuracy, stars, verdicts, mistakes, ruleErrors, checklist: [...checklist].map(([rule, words]) => ({ rule, words: [...new Set(words)] })) }
}

function letterIssues(w: AlignedWord) {
  const out: { expected: string; heard: string }[] = []
  for (const op of w.letterOps ?? []) if (op.op === 'sub' && op.a && op.b) out.push({ expected: op.a, heard: op.b })
  return out
}

function vowels(s: string) {
  return withHarakat(s).replace(/[^ً-ِ]/g, '')
}
