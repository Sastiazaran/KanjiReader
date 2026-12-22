/**
 * Pistas de las preguntas «¿cómo suena este kanji aquí?». Dicen el significado,
 * la lectura de los otros caracteres y la forma de la palabra, y callan la
 * lectura que hay que adivinar.
 */
import type { KanjiRecord } from '../types/data'
import { isKanaChar } from './kana'
import { analyzeReading, type ReadingAnalysis } from './reading-type'

export interface HintChar {
  char: string
  /** Lectura del carácter. Null si no se muestra (el kanji preguntado, o kana). */
  reading: string | null
  /** El kanji de la pregunta: se ve el carácter, no cómo suena. */
  masked: boolean
}

export interface ReadingHint {
  meaning: string | null
  parts: HintChar[]
  /** Regla de la forma de la palabra, sin la lectura concreta. */
  nudge: string | null
}

function nudgeFor(analysis: ReadingAnalysis): string | null {
  const { kind, shape } = analysis
  if (kind === 'special') {
    return 'Esta palabra tiene lectura propia: la regla de siempre no basta.'
  }
  if (kind !== 'on' && kind !== 'kun') return null

  if (kind === 'kun' && (shape === 'okurigana' || shape === 'mixed')) {
    return 'Lleva hiragana pegado → kun.'
  }
  if (kind === 'kun' && shape === 'alone') {
    return 'Va solo, como palabra → kun.'
  }
  if (kind === 'on' && (shape === 'compound' || shape === 'mixed')) {
    return 'Varios kanji juntos → on.'
  }
  if (kind === 'on' && shape === 'alone') {
    return 'Va solo, pero esta palabra viene del chino → on.'
  }
  if (kind === 'kun') return 'Aquí guarda la lectura japonesa (kun).'
  return 'Aquí usa la lectura china (on).'
}

/**
 * Arma la pista de una palabra. La lectura del kanji preguntado no aparece.
 *
 * @param expression - Palabra escrita (p. ej. `食べる`)
 * @param reading - Lectura completa de la palabra
 * @param target - Kanji cuya lectura se pregunta
 * @param answerReading - Lectura que es la respuesta; no se muestra
 * @param meaning - Significado en español, si se conoce
 * @param analysis - Análisis on/kun de esa palabra
 * @param pool - Resto de kanji, para rotular los otros caracteres
 * @param revealKind - Si es false, no se dice «on» ni «kun» (eso sería la respuesta)
 */
export function buildReadingHint(input: {
  expression: string
  reading: string
  target: string
  answerReading: string | null
  meaning: string | null
  analysis: ReadingAnalysis
  pool: KanjiRecord[]
  revealKind: boolean
}): ReadingHint {
  const parts = [...input.expression].map((char): HintChar => {
    if (char === input.target) return { char, reading: null, masked: true }
    if (isKanaChar(char)) return { char, reading: null, masked: false }
    const other = input.pool.find((kanji) => kanji.kanji === char)
    const otherReading = other
      ? analyzeReading(other, input.expression, input.reading).readingInWord
      : null
    const safe =
      otherReading && otherReading !== input.answerReading ? otherReading : null
    return { char, reading: safe, masked: false }
  })

  const showParts =
    parts.length > 1 || parts.some((part) => part.reading != null)

  return {
    meaning: input.meaning,
    parts: showParts ? parts : [],
    nudge: input.revealKind ? nudgeFor(input.analysis) : null,
  }
}
