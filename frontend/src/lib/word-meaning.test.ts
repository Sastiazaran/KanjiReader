import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import type { KanjiRecord, SentenceRecord, VocabRecord } from '../types/data'
import { readingSamples } from './reading-samples'
import { spanishWordMeaning } from './word-meaning'
import { translateGlossary } from './translate-gloss'

const DATA_DIR = path.join(process.cwd(), 'public/data')

function readData<T>(name: string): T {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, name), 'utf8')) as T
}

describe('significados en español', () => {
  it('traduce las glosas que se ven en 田', () => {
    expect(translateGlossary('rice field')).toBe('campo de arroz')
    expect(translateGlossary('rural area')).toBe('zona rural')
    expect(spanishWordMeaning('田んぼ', 'たんぼ', 'rice field')).toBe('campo de arroz')
    expect(spanishWordMeaning('水田', 'すいでん', 'rice field')).toBe('campo de arroz')
    expect(spanishWordMeaning('田園', 'でんえん', 'rural area')).toBe('zona rural')
  })

  it('no usa la misma traducción para glosas inglesas ambiguas', () => {
    expect(spanishWordMeaning('右', 'みぎ', 'right')).toBe('derecha')
    expect(spanishWordMeaning('権利', 'けんり', 'right')).toBe('derecho')
    expect(spanishWordMeaning('学ぶ', 'まなぶ', 'study')).toBe('aprender')
    expect(spanishWordMeaning('勉強する', 'べんきょうする', 'study')).toBe('estudiar')
    expect(spanishWordMeaning('列車', 'れっしゃ', 'train')).toBe('tren')
    expect(spanishWordMeaning('訓練する', 'くんれんする', 'train')).toBe('entrenar')
  })

  it('las cartas de lectura de 田 muestran el significado de la palabra', () => {
    const kanjis = readData<KanjiRecord[]>('kanjis.json')
    const vocab = readData<VocabRecord[]>('vocab.json')
    const sentences = readData<SentenceRecord[]>('sentences.json')
    const ta = kanjis.find((kanji) => kanji.kanji === '田')
    expect(ta).toBeTruthy()
    const samples = readingSamples(
      ta!,
      vocab.filter((word) => word.kanjiId === ta!.id),
      sentences.filter((sentence) => sentence.kanjiId === ta!.id),
      3,
    )
    const glosses = samples.map((sample) => sample.gloss)
    expect(glosses).toContain('campo de arroz')
    expect(glosses).toContain('zona rural')
  })
})
