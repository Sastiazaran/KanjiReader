/** Query de la carta de kanji dentro de una etapa (`/etapa/:id?k=2`). */
export const CARD_INDEX_PARAM = 'k'

/** Solo las preguntas de la etapa, sin la explicación (`?practica=1`). */
export const PRACTICE_PARAM = 'practica'

function paramsFrom(search: string): URLSearchParams {
  const raw = search.startsWith('?') ? search.slice(1) : search
  return new URLSearchParams(raw)
}

/**
 * Índice de kanji guardado en la URL. Fuera de rango vuelve al primero o al
 * último, para que un `?k=` viejo no deje la lección en blanco.
 */
export function readCardIndex(search: string, cardCount: number): number {
  const max = Math.max(0, cardCount - 1)
  const parsed = Number(paramsFrom(search).get(CARD_INDEX_PARAM))
  if (!Number.isFinite(parsed) || parsed < 0) return 0
  return Math.min(Math.floor(parsed), max)
}

/**
 * Nueva query al cambiar de kanji. Conserva el resto de parámetros (por
 * ejemplo `practica`) y quita `k` en la primera carta para que la URL no
 * acumule `k=0`.
 */
export function searchForCard(
  search: string,
  index: number,
  cardCount: number,
): string {
  const params = paramsFrom(search)
  const max = Math.max(0, cardCount - 1)
  const clamped = Math.max(0, Math.min(Math.floor(index), max))
  if (clamped <= 0) params.delete(CARD_INDEX_PARAM)
  else params.set(CARD_INDEX_PARAM, String(clamped))
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

/** Quita la marca de «solo preguntas» y vuelve a la primera carta. */
export function searchForFullLesson(search: string): string {
  const params = paramsFrom(search)
  params.delete(PRACTICE_PARAM)
  params.delete(CARD_INDEX_PARAM)
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}
