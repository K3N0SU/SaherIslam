import { describe, expect, it } from 'vitest'
import { editOps, hasHarakat, similarity, skeleton, words } from './normalize'
import { alignWords } from './align'

describe('editOps', () => {
  it('returns the Levenshtein distance and an edit script', () => {
    const r = editOps('kitten', 'sitting')
    expect(r.distance).toBe(3)
    expect(r.ops.filter((o) => o.op !== 'eq')).toHaveLength(3)
  })

  it('handles empty strings', () => {
    expect(editOps('', 'abc').distance).toBe(3)
    expect(similarity('', '')).toBe(1)
  })
})

describe('skeleton and words', () => {
  it('strips harakat and unifies alef forms', () => {
    expect(skeleton('أَحَدٌ')).toBe('احد')
    expect(hasHarakat('أَحَدٌ')).toBe(true)
    expect(hasHarakat('احد')).toBe(false)
  })

  it('drops tokens that contain no Arabic letters', () => {
    expect(words('قُلْ  ۝ هُوَ 1')).toEqual(['قُلْ', 'هُوَ'])
  })
})

describe('alignWords', () => {
  const expected = ['قل', 'هو', 'الله', 'احد'].map((text, i) => ({ key: `112:1:${i + 1}`, text, forms: [text] }))

  it('reports words that were said but are not in the ayah', () => {
    const r = alignWords(expected, ['قل', 'هو', 'الله', 'الله', 'احد'].map((text) => ({ text })))
    expect(r.words.every((w) => w.heard)).toBe(true)
    expect(r.extras).toHaveLength(1)
  })

  it('marks every word missing when nothing was heard', () => {
    const r = alignWords(expected, [])
    expect(r.words.map((w) => w.heard)).toEqual([null, null, null, null])
  })
})
