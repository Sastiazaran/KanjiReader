import { describe, expect, it } from 'vitest'
import {
  PRACTICE_PARAM,
  readCardIndex,
  searchForCard,
  searchForFullLesson,
} from './lesson-nav'

describe('índice de kanji en la lección', () => {
  it('lee el kanji de la query y lo recorta al tamaño de la etapa', () => {
    expect(readCardIndex('?k=2', 6)).toBe(2)
    expect(readCardIndex('k=2', 6)).toBe(2)
    expect(readCardIndex('?k=9', 6)).toBe(5)
    expect(readCardIndex('?k=-1', 6)).toBe(0)
    expect(readCardIndex('', 6)).toBe(0)
    expect(readCardIndex('?k=foo', 6)).toBe(0)
  })

  it('avanza aunque se vuelva de la ficha con el mismo ?k=', () => {
    // Abrir y cerrar la ficha dejaba la lección en ?k=2. El siguiente kanji
    // tiene que ser 3, no quedarse en el mismo.
    expect(searchForCard('?k=2', 3, 6)).toBe('?k=3')
    expect(readCardIndex(searchForCard('?k=2', 3, 6), 6)).toBe(3)
  })

  it('la primera carta no escribe k=0 y no borra otros parámetros', () => {
    const back = searchForCard(`?${PRACTICE_PARAM}=1&k=1`, 0, 6)
    const params = new URLSearchParams(back.slice(1))
    expect(params.get('k')).toBeNull()
    expect(params.get(PRACTICE_PARAM)).toBe('1')
  })

  it('repetir solo la práctica no pierde el índice al pasar de carta', () => {
    const next = searchForCard(`?${PRACTICE_PARAM}=1&k=2`, 3, 6)
    const params = new URLSearchParams(next.slice(1))
    expect(params.get('k')).toBe('3')
    expect(params.get(PRACTICE_PARAM)).toBe('1')
  })

  it('volver a la lección completa quita la práctica y el índice', () => {
    expect(searchForFullLesson('?practica=1&k=4')).toBe('')
  })
})
