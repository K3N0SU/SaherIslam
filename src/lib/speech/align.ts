import { editOps, similarity, skeleton } from './normalize'

export interface ExpectedWord {
  key: string
  text: string
  forms: string[]
}
export interface HypWord { text: string; start?: number; end?: number }

export interface AlignedWord {
  expected: ExpectedWord
  heard: HypWord | null
  sim: number
  letterOps: ReturnType<typeof editOps>['ops'] | null
}
export interface Alignment { words: AlignedWord[]; extras: HypWord[] }

export function alignWords(expected: ExpectedWord[], heard: HypWord[]): Alignment {
  const E = expected.map((e) => e.forms.map(skeleton))
  const H = heard.map((h) => skeleton(h.text))
  const n = E.length, m = H.length
  const GAP = 0.8
  const sim = (i: number, j: number) => Math.max(...E[i].map((f) => similarity(f, H[j])))
  const S: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0))
  const T: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0))
  for (let i = 1; i <= n; i++) { S[i][0] = i * GAP; T[i][0] = 1 }
  for (let j = 1; j <= m; j++) { S[0][j] = j * GAP; T[0][j] = 2 }
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) {
      const diag = S[i - 1][j - 1] + (1 - sim(i - 1, j - 1)) * 1.6
      const up = S[i - 1][j] + GAP
      const left = S[i][j - 1] + GAP
      const best = Math.min(diag, up, left)
      S[i][j] = best
      T[i][j] = best === diag ? 0 : best === up ? 1 : 2
    }
  const out: AlignedWord[] = []
  const extras: HypWord[] = []
  let i = n, j = m
  while (i > 0 || j > 0) {
    const t = i > 0 && j > 0 ? T[i][j] : i > 0 ? 1 : 2
    if (t === 0) {
      const forms = E[i - 1]
      const h = H[j - 1]
      let bestF = forms[0], bestS = -1
      for (const f of forms) { const s = similarity(f, h); if (s > bestS) { bestS = s; bestF = f } }
      out.push({ expected: expected[i - 1], heard: heard[j - 1], sim: bestS, letterOps: bestS < 1 ? editOps(bestF, h).ops : null })
      i--; j--
    } else if (t === 1) {
      out.push({ expected: expected[i - 1], heard: null, sim: 0, letterOps: null }); i--
    } else {
      extras.push(heard[j - 1]); j--
    }
  }
  return { words: out.reverse(), extras: extras.reverse() }
}
