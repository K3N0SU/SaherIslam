
const DIACRITICS = /[ؐ-ًؚ-ٰٟۖ-ۭ࣓-ࣿ]/g
const TATWEEL = /ـ/g

export function skeleton(s: string): string {
  return s
    .replace(DIACRITICS, '')
    .replace(TATWEEL, '')
    .replace(/[ٱأإآٲٳ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ی/g, 'ي')
    .replace(/ک/g, 'ك')
    .replace(/ة/g, 'ه')
    .replace(/[ؤ]/g, 'و')
    .replace(/[ئ]/g, 'ي')
    .replace(/ء/g, '')
    .replace(/[^ء-ي]/g, '')
}

export function withHarakat(s: string): string {
  return s
    .replace(/[ؐ-ؚۖ-ٰۭ]/g, '')
    .replace(TATWEEL, '')
    .replace(/[ٱأإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^ء-يً-ْ ]/g, '')
}

export const hasHarakat = (s: string) => /[ً-ْ]/.test(s)

export const words = (s: string) => s.split(/\s+/).map((w) => w.trim()).filter((w) => skeleton(w).length > 0)

export function editOps(a: string, b: string) {
  const A = [...a], B = [...b]
  const n = A.length, m = B.length
  const d: number[][] = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)))
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1))
  const ops: { op: 'eq' | 'sub' | 'del' | 'ins'; a?: string; b?: string }[] = []
  let i = n, j = m
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1)) {
      ops.push({ op: A[i - 1] === B[j - 1] ? 'eq' : 'sub', a: A[i - 1], b: B[j - 1] }); i--; j--
    } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) { ops.push({ op: 'del', a: A[i - 1] }); i-- }
    else { ops.push({ op: 'ins', b: B[j - 1] }); j-- }
  }
  return { distance: d[n][m], ops: ops.reverse() }
}

export function similarity(a: string, b: string) {
  if (!a && !b) return 1
  const { distance } = editOps(a, b)
  return 1 - distance / Math.max([...a].length, [...b].length)
}
