import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import type { KanjiRecord, SentenceRecord, VocabRecord } from '../types/data'
import { readingSamples } from './reading-samples'

const DATA_DIR = path.join(process.cwd(), 'public/data')

function readData<T>(name: string): T {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, name), 'utf8')) as T
}

/** Huellas de una glosa que se quedó en inglés. «a» suelto es español. */
const ENGLISH = /\b(the|of|and|with|from)\b|\[(?:n|v|adj|adv)/i

describe('cobertura de significados', () => {
  it('cada carta de lectura muestra un significado en español', () => {
    const kanjis = readData<KanjiRecord[]>('kanjis.json')
    const vocab = readData<VocabRecord[]>('vocab.json')
    const sentences = readData<SentenceRecord[]>('sentences.json')
    const vocabBy = new Map<number, VocabRecord[]>()
    const sentenceBy = new Map<number, SentenceRecord[]>()
    for (const word of vocab) {
      const list = vocabBy.get(word.kanjiId) ?? []
      list.push(word)
      vocabBy.set(word.kanjiId, list)
    }
    for (const sentence of sentences) {
      const list = sentenceBy.get(sentence.kanjiId) ?? []
      list.push(sentence)
      sentenceBy.set(sentence.kanjiId, list)
    }

    const empty: string[] = []
    const english: string[] = []
    let shown = 0
    for (const kanji of kanjis) {
      const samples = readingSamples(
        kanji,
        vocabBy.get(kanji.id) ?? [],
        sentenceBy.get(kanji.id) ?? [],
        3,
      )
      for (const sample of samples) {
        shown += 1
        if (!sample.gloss) {
          empty.push(`${kanji.kanji} ${sample.word}|${sample.reading}`)
          continue
        }
        if (ENGLISH.test(sample.gloss)) {
          english.push(`${sample.word} → ${sample.gloss}`)
        }
      }
    }

    expect(shown).toBeGreaterThan(1000)
    expect(empty, empty.slice(0, 12).join('\n')).toEqual([])
    expect(english, english.slice(0, 12).join('\n')).toEqual([])
  })
})
