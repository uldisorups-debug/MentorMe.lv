/**
 * Saites profila aprakstā: teksts -> gabali (teksts vai saite).
 *
 * Tīrā daļa bez React, lai to var pārbaudīt testos. Atpazīst:
 *  - https://… un http://…
 *  - www.…
 *  - domēnu bez prefiksa ar zināmu galotni (annalieckalnina.com, IEBER.LV).
 * Nekad neatzīst e-pastu (info@vizmo.lv) par saiti un neatgriež neko,
 * kas nav http/https: javascript: un līdzīgi nevar nonākt href.
 */

export type BioPart = { text: string } | { text: string; href: string }

/*
 * Neredzamas rakstzīmes, kas iekopējas no telefona vai Mac (saites
 * priekšskatījuma vietā U+FFFC, vārdu savienotājs U+2060 u.c.). Pārlūks
 * U+FFFC rāda kā kastīti "OBJ", un saitē tās padara adresi nederīgu.
 * U+200D (ZWJ) te apzināti nav: tas savieno emocijzīmes (👩‍💻).
 */
const INVISIBLE = /[\u200B\u2060\uFEFF\uFFFC\uFFFD]/g

/** Teksts bez neredzamajām rakstzīmēm. */
export function cleanText(text: string): string {
  return text.replace(INVISIBLE, '')
}

export const TLDS = 'lv|com|eu|net|org|io|ee|lt|de|co|me|info|app|dev|uk|fi|se|no|pl'

const URL_PATTERN = new RegExp(
  `(?:https?://[^\\s<>"]+|www\\.[^\\s<>"]+|\\b[a-z0-9][a-z0-9-]*(?:\\.[a-z0-9-]+)*\\.(?:${TLDS})\\b(?:/[^\\s<>"]*)?)`,
  'gi'
)

/** Pieturzīmes teikuma beigās nepieder pie saites: "skaties vizmo.lv." */
const TRAILING = /[.,;:!?)\]}'"»”]+$/

/** Cik saišu vienā aprakstā pārvērst. Pārējās paliek teksts. */
export const MAX_BIO_LINKS = 5

export function toHref(raw: string): string | null {
  const href = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
  try {
    const url = new URL(href)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
    if (!url.hostname.includes('.')) return null
    return url.toString()
  } catch {
    return null
  }
}

export function linkifyBio(input: string, maxLinks = MAX_BIO_LINKS): BioPart[] {
  const text = cleanText(input)
  const parts: BioPart[] = []
  let last = 0
  let links = 0

  for (const match of text.matchAll(URL_PATTERN)) {
    const start = match.index ?? 0
    let raw = match[0]

    // E-pasta domēns nav saite
    if (start > 0 && text[start - 1] === '@') continue

    const trailing = raw.match(TRAILING)
    if (trailing) raw = raw.slice(0, -trailing[0].length)
    if (!raw) continue

    const href = links < maxLinks ? toHref(raw) : null
    if (!href) continue

    if (start > last) parts.push({ text: text.slice(last, start) })
    parts.push({ text: raw, href })
    last = start + raw.length
    links++
  }

  if (last < text.length) parts.push({ text: text.slice(last) })
  return parts
}

/** Visas saites aprakstā (strukturētajiem datiem, sameAs). */
export function bioLinks(text: string): string[] {
  return [
    ...new Set(
      linkifyBio(text).flatMap((part) => ('href' in part ? [part.href] : []))
    ),
  ]
}
