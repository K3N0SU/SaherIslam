import { describe, expect, it } from 'vitest'
import { skeleton, similarity } from './normalize'
import { alignWords, type ExpectedWord } from './align'
import { analyze } from './analyze'
import { parseTajweed } from '../quran/tajweed'

const exp = (words: [string, string?][]): ExpectedWord[] =>
  words.map(([u, im], i) => ({ key: `1:1:${i + 1}`, text: u, forms: im ? [u, im] : [u] }))

const FATIHA_1 = exp([['بِسْمِ'], ['ٱللَّهِ', 'اللَّهِ'], ['ٱلرَّحْمَـٰنِ', 'الرَّحْمَنِ'], ['ٱلرَّحِيمِ', 'الرَّحِيمِ']])

describe('normalize', () => {
  it('reduces Uthmani and plain spellings to the same skeleton', () => {
    expect(skeleton('ٱلرَّحْمَـٰنِ')).toBe(skeleton('الرحمن'))
    expect(skeleton('ٱلصَّلَوٰةَ')).toBe('الصلوه')
    expect(similarity(skeleton('الصلاة'), skeleton('ٱلصَّلَوٰةَ'))).toBeGreaterThan(0.6)
  })
})

describe('alignment + analysis', () => {
  it('perfect recitation scores 3 stars', () => {
    const al = alignWords(FATIHA_1, 'بسم الله الرحمن الرحيم'.split(' ').map((text) => ({ text })))
    const r = analyze(al, 'advanced', {}, { hypHasHarakat: false })
    expect(r.mistakes).toHaveLength(0)
    expect(r.stars).toBe(3)
  })
  it('detects a skipped word', () => {
    const al = alignWords(FATIHA_1, 'بسم الله الرحيم'.split(' ').map((text) => ({ text })))
    const r = analyze(al, 'beginner', {}, { hypHasHarakat: false })
    expect(r.verdicts.find((v) => v.key === '1:1:3')?.state).toBe('missed')
  })
  it('flags ح/ه confusion with a makhraj tip at beginner level', () => {
    const al = alignWords(FATIHA_1, 'بسم الله الرهمن الرحيم'.split(' ').map((text) => ({ text })))
    const r = analyze(al, 'beginner', {}, { hypHasHarakat: false })
    const m = r.mistakes.find((x) => x.kind === 'letter')
    expect(m?.letters).toEqual({ expected: 'ح', heard: 'ه' })
    expect(m?.tip).toMatch(/throat/)
  })
  it('kids level stays lenient on small letter slips', () => {
    const al = alignWords(FATIHA_1, 'بسم الله الرهمن الرحيم'.split(' ').map((text) => ({ text })))
    expect(analyze(al, 'kids', {}, { hypHasHarakat: false }).stars).toBe(3)
  })
  it('flags a short madd when word timing is available', () => {
    const heard = [
      { text: 'بسم', start: 0, end: 0.6 }, { text: 'الله', start: 0.6, end: 1.4 },
      { text: 'الرحمن', start: 1.4, end: 1.8 }, { text: 'الرحيم', start: 1.8, end: 3.2 },
    ]
    const meta = {
      '1:1:1': { rules: [], qariMs: 600 }, '1:1:2': { rules: [], qariMs: 800 },
      '1:1:3': { rules: ['madda_necessary' as const], qariMs: 1100 }, '1:1:4': { rules: [], qariMs: 1300 },
    }
    const r = analyze(alignWords(FATIHA_1, heard), 'intermediate', meta, { hypHasHarakat: false })
    expect(r.mistakes.some((m) => m.kind === 'madd-short' && m.wordKey === '1:1:3')).toBe(true)
  })
})

describe('tajweed parser', () => {
  it('splits Quran.com markup into coloured word segments', () => {
    const w = parseTajweed('بِسْمِ <tajweed class=ham_wasl>ٱ</tajweed>للَّهِ <span class=end>١</span>')
    expect(w).toHaveLength(2)
    expect(w[1][0]).toEqual({ text: 'ٱ', rule: 'ham_wasl' })
  })
})
