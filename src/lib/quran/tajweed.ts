export type TajweedRule =
  | 'ham_wasl' | 'slnt' | 'laam_shamsiyah' | 'madda_normal' | 'madda_permissible' | 'madda_obligatory' | 'madda_necessary'
  | 'qalaqah' | 'ikhafa' | 'ikhafa_shafawi' | 'iqlab' | 'idgham_ghunnah' | 'idgham_wo_ghunnah' | 'idgham_shafawi'
  | 'idgham_mutajanisayn' | 'idgham_mutaqaribayn' | 'ghunnah'

export interface TSeg { text: string; rule: TajweedRule | null }
export type TWord = TSeg[]

export function parseTajweed(html: string): TWord[] {
  const body = html.replace(/<span class=end>.*?<\/span>/g, '').trim()
  const segs: TSeg[] = []
  const re = /<tajweed class=([a-z_]+)>(.*?)<\/tajweed>|([^<]+)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(body))) {
    if (m[1]) segs.push({ text: m[2], rule: m[1] as TajweedRule })
    else if (m[3]) segs.push({ text: m[3], rule: null })
  }
  const words: TWord[] = [[]]
  for (const s of segs) {
    const parts = s.text.split(' ')
    parts.forEach((p, i) => {
      if (i > 0) words.push([])
      if (p) words[words.length - 1].push({ text: p, rule: s.rule })
    })
  }
  return words.filter((w) => w.length)
}

export interface RuleInfo { key: string; name: string; arabic: string; color: string; short: string; rules: TajweedRule[] }

export const RULES: RuleInfo[] = [
  { key: 'silent', name: 'Silent letters', arabic: 'لا يُنطق', color: 'var(--tj-silent)', short: 'Written but not pronounced (hamzat al-wasl when joined, lam shamsiyyah, silent alif/waw).', rules: ['ham_wasl', 'slnt', 'laam_shamsiyah'] },
  { key: 'madd2', name: 'Natural madd (2)', arabic: 'مد طبيعي', color: 'var(--tj-madd2)', short: 'Stretch for 2 counts.', rules: ['madda_normal'] },
  { key: 'madd246', name: 'Permissible madd (2·4·6)', arabic: 'مد جائز', color: 'var(--tj-madd246)', short: 'Madd ʿaarid / leen — 2, 4 or 6 counts when stopping.', rules: ['madda_permissible'] },
  { key: 'madd45', name: 'Obligatory madd (4–5)', arabic: 'مد واجب متصل', color: 'var(--tj-madd45)', short: 'Madd muttasil — hamzah after a madd letter in the same word; 4–5 counts.', rules: ['madda_obligatory'] },
  { key: 'madd6', name: 'Necessary madd (6)', arabic: 'مد لازم', color: 'var(--tj-madd6)', short: 'Madd laazim — always 6 counts.', rules: ['madda_necessary'] },
  { key: 'ghunnah', name: 'Ghunnah', arabic: 'غنة', color: 'var(--tj-ghunnah)', short: 'Nasal sound of noon/meem with shaddah — 2 counts.', rules: ['ghunnah'] },
  { key: 'ikhfa', name: 'Ikhfa', arabic: 'إخفاء', color: 'var(--tj-ikhfa)', short: 'Hide the noon/meem sound with ghunnah before certain letters.', rules: ['ikhafa', 'ikhafa_shafawi'] },
  { key: 'iqlab', name: 'Iqlab', arabic: 'إقلاب', color: 'var(--tj-iqlab)', short: 'Noon sakinah / tanween before ب turns into a meem with ghunnah.', rules: ['iqlab'] },
  { key: 'idghamG', name: 'Idgham with ghunnah', arabic: 'إدغام بغنة', color: 'var(--tj-idgham-g)', short: 'Merge into ي ن م و with nasalisation.', rules: ['idgham_ghunnah', 'idgham_shafawi'] },
  { key: 'idgham', name: 'Idgham without ghunnah', arabic: 'إدغام بلا غنة', color: 'var(--tj-idgham)', short: 'Merge fully into ل or ر (and similar-letter merges).', rules: ['idgham_wo_ghunnah', 'idgham_mutajanisayn', 'idgham_mutaqaribayn'] },
  { key: 'qalqalah', name: 'Qalqalah', arabic: 'قلقلة', color: 'var(--tj-qalqalah)', short: 'Echo/bounce on ق ط ب ج د when they have sukoon.', rules: ['qalaqah'] },
]
export const ruleInfo = (r: TajweedRule | null) => (r ? RULES.find((x) => x.rules.includes(r)) ?? null : null)
