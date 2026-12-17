/**
 * Significado en español de una palabra japonesa. Primero una traducción
 * fijada (cuando la glosa inglesa es ambigua o no existe) y, si no, la glosa
 * de Kanji alive pasada al español.
 */
import { translateGlossary } from './translate-gloss'

/**
 * Significado de una palabra concreta. La clave es `palabra|lectura` para no
 * confundir glosas iguales: «right» es derecha en 右 y derecho en 権利.
 */
const WORD_ES: Record<string, string> = {
  '右|みぎ': 'derecha',
  '権利|けんり': 'derecho',
  '列車|れっしゃ': 'tren',
  '電車|でんしゃ': 'tren',
  '訓練する|くんれんする': 'entrenar',
  '学ぶ|まなぶ': 'aprender',
  '勉強する|べんきょうする': 'estudiar',
  '住む|すむ': 'vivir',
  '生きる|いきる': 'vivir',
  '生活する|せいかつする': 'vivir',
  '田んぼ|たんぼ': 'campo de arroz',
  '水田|すいでん': 'campo de arroz',
  '田園|でんえん': 'zona rural',
  '田植え|たうえ': 'plantación de arroz',
  '七月|しちがつ': 'julio',
  '下手|へた': 'ser malo en algo',
  '中学|ちゅうがく': 'instituto',
  '今日|きょう': 'hoy',
  '元気|げんき': 'ánimo',
  '入口|いりぐち': 'entrada',
  '内|うち': 'interior',
  '百円|ひゃくえん': 'cien yenes',
  '出口|でぐち': 'salida',
  '十月|じゅうがつ': 'octubre',
  '友|とも': 'amigo',
  '一回|いっかい': 'una vez',
  '女子|じょし': 'chica',
  '子ども|こども': 'niño',
  '左手|ひだりて': 'mano izquierda',
  '一年|いちねん': 'un año',
  '後|あと': 'después',
  '手|て': 'mano',
  '文|ぶん': 'frase',
  '日|ひ': 'sol',
  '日曜日|にちようび': 'domingo',
  '早く|はやく': 'temprano',
  '月|つき': 'luna',
  '一月|いちがつ': 'enero',
  '木|き': 'árbol',
  '正月|しょうがつ': 'Año Nuevo',
  '生活|せいかつ': 'vida cotidiana',
  '王|おう': 'rey',
  '男子|だんし': 'chico',
  '肉|にく': 'carne',
  '色|いろ': 'color',
  '茶|ちゃ': 'té',
  '金|かね': 'dinero',
  '間|あいだ': 'intervalo',
  '三人|さんにん': 'tres personas',
  '千円|せんえん': 'mil yenes',
  '食事|しょくじ': 'comida',
  '仁義|じんぎ': 'justicia y rectitud',
  '類似する|るいじする': 'parecerse',
  '法則|ほうそく': 'ley',
  '功績|こうせき': 'mérito',
  '行動する|こうどうする': 'actuar',
  '勤める|つとめる': 'trabajar',
  '危ない|あぶない': 'peligroso',
  '営む|いとなむ': 'llevar un negocio',
  '国立|こくりつ': 'nacional',
  '堅い|かたい': 'firme',
  '富士山|ふじさん': 'monte Fuji',
  '幕|まく': 'telón',
  '幾ら|いくら': 'cuánto',
  '幾つ|いくつ': 'cuántos',
  '強引な|ごういんな': 'insistente',
  '感謝する|かんしゃする': 'agradecer',
  '上手|じょうず': 'ser bueno en algo',
  '承る|うけたまわる': 'recibir un encargo',
  '抜ける|ぬける': 'salirse',
  '枝葉末節|しようまっせつ': 'detalles sin importancia',
  '演説|えんぜつ': 'discurso',
  '煙幕|えんまく': 'cortina de humo',
  '現代|げんだい': 'época actual',
  '甘味料|かんみりょう': 'edulcorante',
  '畜生|ちくしょう': 'bestia',
  '私鉄|してつ': 'ferrocarril privado',
  '私立|しりつ/わたくしりつ': 'privado',
  '秘訣|ひけつ': 'secreto',
  '童話|どうわ': 'cuento',
  '童心|どうしん': 'inocencia',
  '連続する|れんぞくする': 'seguirse',
  '胃腸|いちょう': 'estómago e intestinos',
  '苦悩する|くのうする': 'angustiarse',
  '菓子屋|かしや': 'confitería',
  '薄利多売|はくりたばい': 'poco margen y mucha venta',
  '表裏|ひょうり': 'delante y detrás',
  '補う|おぎなう': 'completar',
  '諸君|しょくん': 'señoras y señores',
  '謝礼|しゃれい': 'gratificación',
  '賀正|がしょう': 'feliz Año Nuevo',
  '追求する|ついきゅうする': 'perseguir',
  '逃がす|にがす': 'dejar escapar',
  '新鋭|しんえい': 'nuevo y potente',
  '関西|かんさい': 'Kansai',
  '険しい|けわしい': 'empinado',
  '革新的な|かくしんてきな': 'revolucionario',
  '飯|めし': 'comida',
  '御飯|ごはん': 'arroz cocido',
  '飲酒運転|いんしゅうんてん': 'conducir ebrio',
}

function wordKey(word: string, reading: string | null | undefined): string {
  const kana = (reading ?? '').replace(/[.\-·\s]/g, '')
  return `${word}|${kana}`
}

/**
 * Significado corto en español, o null si no hay de dónde sacarlo.
 *
 * @param word - Palabra escrita
 * @param reading - Lectura en kana, si se conoce
 * @param glossary - Glosa inglesa de Kanji alive, si existe
 */
export function spanishWordMeaning(
  word: string,
  reading: string | null | undefined,
  glossary: string | null | undefined,
): string | null {
  const fixed = WORD_ES[wordKey(word, reading)]
  if (fixed) return fixed
  const gloss = glossary?.trim()
  if (!gloss) return null
  const translated = translateGlossary(gloss)
  return translated || null
}
