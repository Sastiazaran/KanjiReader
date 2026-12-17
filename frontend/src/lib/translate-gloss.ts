/**
 * Pasa una glosa de Kanji alive (inglés, a veces con etiqueta [n.] / [v.t.])
 * a una frase corta en español.
 */
import { GLOSS_EXTRA } from './gloss-extra'
import { GLOSS_LEX, MASCULINE_A, type GlossEntry, type GlossPos } from './gloss-lexicon'

/** Frases hechas: el orden inglés no se traduce palabra por palabra. */
const EXACT: Record<string, string> = {
  'a.m': 'de la mañana',
  'p.m': 'de la tarde',
  'u.s.a': 'Estados Unidos',
  'b.c.e': 'antes de la era común',
  'c.e': 'era común',
  'h.p': 'caballos de vapor',
  kyuushuu: 'Kyushu',
  'rice field': 'campo de arroz',
  'paddy field': 'arrozal',
  paddy: 'arrozal',
  'rural area': 'zona rural',
  'rice planting': 'plantación de arroz',
  'new year': 'Año Nuevo',
  "new year's day": 'Año Nuevo',
  'go out': 'salir',
  'go sightseeing': 'hacer turismo',
  'one person': 'una persona',
  'one time': 'una vez',
  'first time': 'primera vez',
  'graduate school': 'posgrado',
  'beauty salon': 'peluquería',
  'rainy season': 'temporada de lluvias',
  'ebb tide': 'marea baja',
  'field glasses': 'prismáticos',
  'company employee': 'empleado',
  'on the head': 'de la cabeza',
  "o'clock": 'en punto',
  oclock: 'en punto',
}

/** Números que en español van delante del nombre. */
const NUMBER: Record<string, GlossEntry> = {
  one: { es: 'un', pos: 'adj', fem: 'una' },
  two: { es: 'dos', pos: 'adj' },
  three: { es: 'tres', pos: 'adj' },
  four: { es: 'cuatro', pos: 'adj' },
  five: { es: 'cinco', pos: 'adj' },
  six: { es: 'seis', pos: 'adj' },
  seven: { es: 'siete', pos: 'adj' },
  eight: { es: 'ocho', pos: 'adj' },
  nine: { es: 'nueve', pos: 'adj' },
  ten: { es: 'diez', pos: 'adj' },
  hundred: { es: 'cien', pos: 'adj' },
  thousand: { es: 'mil', pos: 'adj' },
}

/** Izquierda/derecha son adjetivos cuando acompañan a un nombre. */
const SIDE: Record<string, GlossEntry> = {
  left: { es: 'izquierdo', pos: 'adj', fem: 'izquierda' },
  right: { es: 'derecho', pos: 'adj', fem: 'derecha' },
  upper: { es: 'superior', pos: 'adj' },
  lower: { es: 'inferior', pos: 'adj' },
  inner: { es: 'interior', pos: 'adj' },
  outer: { es: 'exterior', pos: 'adj' },
}

/**
 * El léxico guarda el sustantivo. Si la glosa dice [v.t.], hace falta el verbo.
 */
const AS_VERB: Record<string, string> = {
  love: 'amar',
  train: 'entrenar',
  escape: 'escapar',
  limit: 'limitar',
  study: 'estudiar',
  live: 'vivir',
  request: 'pedir',
  warm: 'calentar',
  restrict: 'restringir',
  prepare: 'preparar',
  deal: 'tratar',
  settle: 'resolver',
  gather: 'reunir',
  appear: 'aparecer',
  include: 'incluir',
  remove: 'quitar',
  expand: 'ampliar',
  construct: 'construir',
  collect: 'recoger',
  fix: 'arreglar',
  shoot: 'disparar',
  bear: 'soportar',
  mix: 'mezclar',
  adjust: 'ajustar',
  thank: 'agradecer',
  compete: 'competir',
  cooperate: 'cooperar',
  reduce: 'reducir',
  restrain: 'contener',
  dissolve: 'disolver',
  decline: 'rechazar',
  arrange: 'arreglar',
  create: 'crear',
  deny: 'negar',
  depend: 'depender',
  succeed: 'tener éxito',
  pray: 'rezar',
  regulate: 'regular',
  establish: 'establecer',
  exist: 'existir',
  violate: 'violar',
  exceed: 'superar',
  evade: 'evadir',
  entrust: 'confiar',
  reflect: 'reflexionar',
  prosper: 'prosperar',
  excel: 'sobresalir',
  adapt: 'adaptar',
  seize: 'apoderarse',
  melt: 'derretir',
  destroy: 'destruir',
  omit: 'omitir',
  exempt: 'eximir',
  oppress: 'oprimir',
  suppress: 'suprimir',
  presume: 'suponer',
  mediate: 'mediar',
  replenish: 'reponer',
}

const SKIP = new Set([
  'a',
  'an',
  'the',
  'sb',
  'sth',
  "one's",
  'ones',
])

const FEMININE = new Set([
  'vez',
  'mano',
  'noche',
  'gente',
  'flor',
  'luz',
  'miel',
  'sal',
  'piel',
  'nieve',
  'sangre',
  'suerte',
  'muerte',
  'parte',
  'tarde',
  'clase',
  'calle',
  'ciudad',
  'cruz',
  'foto',
  'moto',
  'radio',
  'cárcel',
  'labor',
  'coliflor',
])

function posFromTag(tag: string): GlossPos | null {
  const t = tag.toLowerCase()
  if (t.startsWith('v')) return 'v'
  if (t.startsWith('n')) return 'n'
  if (t.startsWith('adj')) return 'adj'
  if (t.startsWith('adv')) return 'adv'
  return null
}

function stemCandidates(token: string): string[] {
  const out = [token]
  if (token.endsWith("'s") && token.length > 3) out.push(token.slice(0, -2))
  if (token.endsWith('ies') && token.length > 4) out.push(`${token.slice(0, -3)}y`)
  if (token.endsWith('es') && token.length > 3) {
    out.push(token.slice(0, -2))
    out.push(token.slice(0, -1))
  }
  if (token.endsWith('s') && token.length > 3) out.push(token.slice(0, -1))
  if (token.endsWith('ing') && token.length > 5) {
    out.push(token.slice(0, -3))
    out.push(`${token.slice(0, -3)}e`)
  }
  if (token.endsWith('ed') && token.length > 4) {
    out.push(token.slice(0, -2))
    out.push(token.slice(0, -1))
    if (token.length > 5) out.push(token.slice(0, -3))
  }
  return out
}

function rawEntry(token: string): GlossEntry | null {
  if (GLOSS_EXTRA[token]) return GLOSS_EXTRA[token]
  if (GLOSS_LEX[token]) return GLOSS_LEX[token]
  for (const stem of stemCandidates(token)) {
    if (stem === token) continue
    if (GLOSS_EXTRA[stem]) return GLOSS_EXTRA[stem]
    if (GLOSS_LEX[stem]) return GLOSS_LEX[stem]
  }
  return null
}

function lookup(token: string, hint: GlossPos | null, modifying: boolean): GlossEntry | null {
  if (SKIP.has(token)) return { es: '', pos: 'x' }
  if (token === "o'clock" || token === 'oclock') return { es: 'en punto', pos: 'x' }
  if (/^\d+$/.test(token)) return { es: token, pos: 'n' }

  const ordinal = /^(\d+)(?:st|nd|rd|th)$/.exec(token)
  if (ordinal) return { es: `${ordinal[1]}.º`, pos: 'adj', fem: `${ordinal[1]}.ª` }

  if (modifying && NUMBER[token]) return NUMBER[token]
  if (modifying && SIDE[token]) return SIDE[token]

  if (hint === 'v' && AS_VERB[token]) return { es: AS_VERB[token], pos: 'v' }

  const found = rawEntry(token)
  if (!found) return null
  if (hint === 'v' && found.pos !== 'v' && AS_VERB[token]) {
    return { es: AS_VERB[token], pos: 'v' }
  }
  return found
}

function isFeminineNoun(noun: string): boolean {
  const head = noun.split(/\s+/).pop() ?? noun
  if (MASCULINE_A.has(head)) return false
  if (FEMININE.has(head)) return true
  if (/(?:ión|dad|tud|umbre|ez)$/.test(head)) return true
  return head.endsWith('a')
}

function agree(entry: GlossEntry, feminine: boolean): string {
  if (!feminine) return entry.es
  return entry.fem ?? entry.es
}

function compose(tokens: string[], hint: GlossPos | null): string | null {
  if (tokens.length === 0) return null
  const modifying = tokens.length > 1
  const entries: { token: string; entry: GlossEntry }[] = []
  for (const token of tokens) {
    const entry = lookup(token, entries.length === 0 ? hint : null, modifying)
    if (!entry) return null
    if (!entry.es) continue
    entries.push({ token, entry })
  }
  if (entries.length === 0) return null

  if (entries[0].entry.pos === 'v' || hint === 'v') {
    return entries.map((item) => item.entry.es).join(' ')
  }

  const nounIndexes = entries
    .map((item, index) => (item.entry.pos === 'n' ? index : -1))
    .filter((index) => index >= 0)

  if (nounIndexes.length === 0) {
    return entries.map((item) => item.entry.es).join(' ')
  }

  const onlyNouns = entries.every(
    (item) => item.entry.pos === 'n' || item.entry.pos === 'x',
  )
  if (nounIndexes.length >= 2 && onlyNouns) {
    const head = entries[nounIndexes[nounIndexes.length - 1]].entry.es
    const mods = nounIndexes.slice(0, -1).map((index) => entries[index].entry.es)
    return `${head} de ${mods.join(' ')}`
  }

  const headIdx = nounIndexes[nounIndexes.length - 1]
  const head = entries[headIdx].entry.es
  const feminine = isFeminineNoun(head)
  const before: string[] = []
  const after: string[] = []
  entries.forEach((item, index) => {
    if (index === headIdx) return
    const word =
      item.entry.pos === 'adj' ? agree(item.entry, feminine) : item.entry.es
    const preposed = item.entry.pos === 'adj' && NUMBER[item.token] != null
    if (preposed) before.push(word)
    else after.push(word)
  })
  return [...before, head, ...after].filter(Boolean).join(' ')
}

function translatePhrase(phrase: string, hint: GlossPos | null): string | null {
  const key = phrase
    .toLowerCase()
    .replace(/[.,]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!key) return null
  if (EXACT[key]) return EXACT[key]

  const paren = key.match(/^(.*?)\s*\(([^)]*)\)\s*(.*)$/)
  if (paren && (paren[1].trim() || paren[3].trim())) {
    const main = [paren[1], paren[3]].filter((part) => part.trim()).join(' ')
    const translated = translatePhrase(main, hint)
    const extra = translatePhrase(paren[2], null)
    if (translated && extra) return `${translated} (${extra})`
    if (translated) return translated
  }

  let tokens = key.split(/[\s/]+/).filter(Boolean)
  tokens = tokens.filter((token) => token !== 'a' && token !== 'an' && token !== 'the')
  if (tokens[0] === 'to' && tokens.length > 1) tokens = tokens.slice(1)
  if (tokens.length === 0) return null

  const ofAt = tokens.indexOf('of')
  if (ofAt > 0 && ofAt < tokens.length - 1) {
    const left = compose(tokens.slice(0, ofAt), hint)
    const right = compose(tokens.slice(ofAt + 1), null)
    if (left && right) return `${left} de ${right}`
  }

  return compose(tokens, hint)
}

function sensesOf(raw: string): { text: string; hint: GlossPos | null }[] {
  const chunks = raw.split(/\s*;\s*/)
  const senses: { text: string; hint: GlossPos | null }[] = []
  for (const chunk of chunks) {
    const tag = /\s*\[([^\]]+)\]\s*/.exec(chunk)
    const hint = tag ? posFromTag(tag[1]) : null
    const text = chunk
      .replace(/\[[^\]]*\]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    if (!text) continue
    const bits = text.split(/\s*,\s*/)
    const splittable =
      bits.length > 1 && bits.every((bit) => /^[a-z0-9'’ .-]+$/i.test(bit))
    if (splittable) {
      for (const bit of bits) senses.push({ text: bit.trim(), hint })
    } else {
      senses.push({ text, hint })
    }
  }
  return senses
}

/** Traduce una glosa. Cadena vacía si no se puede decir en español. */
export function translateGlossary(raw: string): string {
  const senses = sensesOf(raw)
  const translated: string[] = []
  for (const sense of senses) {
    const phrase = translatePhrase(sense.text, sense.hint)
    if (phrase) translated.push(phrase)
  }
  return translated.join('; ')
}
