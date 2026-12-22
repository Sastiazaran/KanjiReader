import { describe, expect, it } from 'vitest'
import { buildReadingHint } from './reading-hint'
import { analyzeReading } from './reading-type'
import type { KanjiRecord } from '../types/data'

function makeKanji(
  literal: string,
  onyomi: string[],
  kunyomi: string[],
): KanjiRecord {
  return {
    id: literal.codePointAt(0)!,
    kanji: literal,
    meaning: literal,
    meaningEn: literal,
    keyword: literal,
    onyomi,
    kunyomi,
    strokes: 4,
    grade: 1,
    frequency: 100,
    jlpt: 'N5',
    components: [],
    componentParts: [],
    story: '',
    radical: null,
    radicalMeaning: null,
    hasMedia: false,
  }
}

const SHO = makeKanji('食', ['ショク'], ['た.べる'])
const HI = makeKanji('火', ['カ'], ['ひ'])
const YAMA = makeKanji('山', ['サン'], ['やま'])

describe('pista de pronunciación', () => {
  it('el hiragana pegado apunta a kun y no dice la lectura', () => {
    const analysis = analyzeReading(SHO, '食べる', 'たべる')
    const hint = buildReadingHint({
      expression: '食べる',
      reading: 'たべる',
      target: '食',
      answerReading: analysis.readingInWord,
      meaning: 'comer',
      analysis,
      pool: [SHO],
      revealKind: true,
    })

    expect(hint.meaning).toBe('comer')
    expect(hint.nudge).toMatch(/hiragana pegado/)
    expect(hint.nudge).toMatch(/kun/)
    const shown = hint.parts.map((part) => part.reading).join('')
    expect(shown).not.toContain('た')
    expect(hint.parts.find((part) => part.char === '食')?.masked).toBe(true)
  })

  it('en un compuesto enseña la lectura del otro kanji y tapa la respuesta', () => {
    const analysis = analyzeReading(YAMA, '火山', 'かざん')
    const hint = buildReadingHint({
      expression: '火山',
      reading: 'かざん',
      target: '山',
      answerReading: analysis.readingInWord,
      meaning: 'volcán',
      analysis,
      pool: [HI, YAMA],
      revealKind: true,
    })

    expect(hint.nudge).toMatch(/juntos/)
    expect(hint.nudge).toMatch(/on/)
    const fire = hint.parts.find((part) => part.char === '火')
    const mountain = hint.parts.find((part) => part.char === '山')
    expect(fire?.reading).toBe('か')
    expect(mountain?.masked).toBe(true)
    expect(mountain?.reading).toBeNull()
    expect(JSON.stringify(hint)).not.toContain(analysis.readingInWord)
  })

  it('si la respuesta es on o kun, la pista no lo dice', () => {
    const analysis = analyzeReading(YAMA, '山', 'やま')
    const hint = buildReadingHint({
      expression: '山',
      reading: 'やま',
      target: '山',
      answerReading: 'やま',
      meaning: 'montaña',
      analysis,
      pool: [YAMA],
      revealKind: false,
    })

    expect(hint.nudge).toBeNull()
    expect(hint.parts).toEqual([])
    expect(JSON.stringify(hint)).not.toContain('やま')
  })
})
