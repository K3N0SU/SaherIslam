import { useMemo } from 'react'
import { parseTajweed, type TWord } from '../lib/quran/tajweed'
import { toArabicNum, type Verse, type Word } from '../lib/quran/api'
import { useSettings } from '../stores/settings'
import { cx } from './ui'

export type WordState = 'active' | 'ok' | 'err' | 'warn' | 'hidden' | 'hint' | undefined

export function AyahText({
  verse, wordState, onWord, size, tajweed, showEnd = true, wbw, className, hintLetters = 1,
}: {
  verse: Verse
  wordState?: (position: number) => WordState
  onWord?: (w: Word, i: number) => void
  size?: number
  tajweed?: boolean
  showEnd?: boolean
  wbw?: boolean
  className?: string
  hintLetters?: number
}) {
  const st = useSettings()
  const useTj = tajweed ?? st.tajweed
  const tw: TWord[] | null = useMemo(() => (verse.tajweed ? parseTajweed(verse.tajweed) : null), [verse.tajweed])
  const words = verse.words.filter((w) => w.char_type_name === 'word')
  const showWbw = wbw ?? st.wordByWord
  return (
    <div
      className={cx('quran', useTj && 'tj-on', st.tajweedPalette === 'colorblind' && 'tj-cb', className)}
      style={{ fontSize: size ?? st.arabicSize }}
    >
      {words.map((w, i) => {
        const state = wordState?.(w.position)
        const segs = tw && tw.length === words.length ? tw[i] : null
        const inner =
          state === 'hint' ? (
            <span>{firstLetters(w.text_uthmani, hintLetters)}<span className="opacity-30">…</span></span>
          ) : segs ? (
            segs.map((s, j) => <span key={j} className={s.rule ? `tj-${s.rule}` : undefined}>{s.text}</span>)
          ) : (
            w.text_uthmani
          )
        return (
          <span key={w.id} className={cx('inline-flex flex-col items-center align-top', showWbw && 'mx-1 mb-2')}>
            <span
              onClick={() => onWord?.(w, i)}
              className={cx(
                'word',
                state === 'active' && 'word-active',
                state === 'ok' && 'word-ok',
                state === 'err' && 'word-err',
                state === 'warn' && 'word-warn',
                state === 'hidden' && 'word-hidden',
              )}
            >
              {inner}
            </span>
            {showWbw && state !== 'hidden' && (
              <span className="max-w-[8rem] text-center font-sans text-[11px] leading-tight text-muted" dir="ltr">
                {w.transliteration?.text && <span className="block italic">{w.transliteration.text}</span>}
                {w.translation?.text}
              </span>
            )}{' '}
          </span>
        )
      })}
      {showEnd && <span className="ayah-end">﴿{toArabicNum(verse.verse_number)}﴾</span>}
    </div>
  )
}

export function firstLetters(word: string, n: number) {
  let count = 0
  let out = ''
  for (const ch of word) {
    const isMark = /[ً-ٰٟۖ-ۭـ]/.test(ch)
    if (!isMark) {
      if (count === n) break
      count++
    }
    out += ch
  }
  return out
}
