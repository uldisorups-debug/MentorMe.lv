/**
 * Virsrakstu izvēle — tīrā daļa, lai to var pārbaudīt testos.
 */

/**
 * Pirmais variants, kas ietilpst garumā.
 *
 * Profila virsrakstā agrāk, ja tagline bija par garu, nāca kvalifikācija
 * ("Liene Busele — Sertificēts"). Pēc "sertificēts" neviens nemeklē;
 * meklē "biznesa koučs Rīgā". Tāpēc pirms kvalifikācijas — tēma un
 * pilsēta.
 */
export function firstFitting(
  format: (part: string) => string,
  parts: (string | null | undefined)[],
  maxLength: number
): string {
  const options = parts.map((p) => p?.trim()).filter((p): p is string => !!p)
  for (const part of options) {
    const title = format(part)
    if (title.length <= maxLength) return title
  }
  return format(options[options.length - 1] ?? '')
}

/** Gariem virsrakstiem " | MentorMe.lv" vairs neliek: Google tik un tā nogriež. */
export const TITLE_SUFFIX = ' | MentorMe.lv'
export const TITLE_MAX = 60

/**
 * <title> līdz 60 zīmēm. Zīmolu pieliek izkārtojuma veidne, ja ietilpst.
 * Garāku virsrakstu saīsinām: vispirms pie dabiskas robežas (kols,
 * domuzīme, iekava), ja tā atstāj jēgpilnu daļu, citādi pa vārdu
 * robežu. MentorMe.lv rakstiem bez tādas robežas ir ar roku rakstīti
 * īsie virsraksti (content/post-seo-titles.ts). Lapas H1 un Open Graph virsraksts paliek pilns.
 */
export function titleWithBrand(title: string): string | { absolute: string } {
  const clean = title.replace(/\s+/g, ' ').trim()
  if (clean.length + TITLE_SUFFIX.length <= TITLE_MAX) return clean
  return { absolute: shortenTitle(clean, TITLE_MAX) }
}

/** Robežas, pie kurām virsrakstu var nogriezt, nezaudējot jēgu. */
// \u2014 un \u2013: garās domuzīmes, kas ir dažos tulkotos virsrakstos
// Komats nav robeža: "ICF sertifikācija: ko nozīmē ACC, PCC" pārrautu sarakstu
const TITLE_BREAKS = [': ', ' \u2014 ', ' \u2013 ', ' - ', ' (', ' | ', '? ']
/** Īsāka daļa par šo neko neizsaka ("Stress darbā"), tad griežam pa vārdiem. */
const TITLE_MIN_PART = 25
/** Vārdi, ar kuriem virsraksts nedrīkst beigties. */
const DANGLING = new Set([
  'un', 'ar', 'kā', 'vai', 'par', 'uz', 'no', 'pie', 'bez', 'kad', 'kas', 'lai', 'ja', 'un/vai',
  'and', 'or', 'with', 'to', 'for', 'of', 'in', 'on', 'the', 'a', 'an', 'how', 'when', 'what',
  'и', 'или', 'с', 'в', 'во', 'на', 'по', 'для', 'как', 'что', 'когда', 'без', 'к', 'о', 'от', 'за',
])

export function shortenTitle(title: string, max: number): string {
  if (title.length <= max) return title
  let best = ''
  for (const sep of TITLE_BREAKS) {
    let at = title.indexOf(sep)
    while (at !== -1) {
      const part = title.slice(0, at).trim()
      if (part.length <= max && part.length >= TITLE_MIN_PART && part.length > best.length) best = part
      at = title.indexOf(sep, at + 1)
    }
  }
  if (best) return trimEnd(best)
  return wordCut(title, max)
}

/** Līdz `max` zīmēm pa vārdu robežu, bez karājošiem saikļiem un pieturzīmēm. */
function wordCut(text: string, max: number): string {
  const words = text.slice(0, max + 1).split(' ')
  if (text.length > max) words.pop()
  while (words.length > 1 && DANGLING.has(words[words.length - 1].toLowerCase().replace(/[^\p{L}/]/gu, ''))) {
    words.pop()
  }
  return trimEnd(words.join(' ')) || text.slice(0, max)
}

function trimEnd(text: string): string {
  return text.replace(/[\s,;:(\-\u2013\u2014|]+$/u, '').trim()
}

export const DESCRIPTION_MAX = 160
export const DESCRIPTION_MIN = 120

/**
 * Meta apraksts līdz 160 zīmēm. Garāku saīsinām pa veseliem teikumiem,
 * ja tā paliek vismaz 120 zīmes; citādi pa vārdu robežu ar "…".
 * Īsāku neaiztiekam: to labo avota tekstā, ne ar pildvārdiem.
 */
export function fitDescription(text: string | null | undefined): string | undefined {
  const clean = (text ?? '').replace(/\s+/g, ' ').trim()
  if (!clean) return undefined
  if (clean.length <= DESCRIPTION_MAX) return clean
  // Teikuma beigas ir pieturzīme ar atstarpi aiz tās: "MentorMe.lv" nav
  // Bez lookbehind: vecākais Safari to neprot, un šo failu lieto arī pārlūkā
  const parts = clean.split(/([.!?]+)\s+/)
  const sentences: string[] = []
  for (let i = 0; i < parts.length; i += 2) sentences.push(parts[i] + (parts[i + 1] ?? ''))
  let out = ''
  for (const sentence of sentences) {
    const next = out ? `${out} ${sentence}` : sentence
    if (next.length > DESCRIPTION_MAX) break
    out = next
  }
  if (out.length >= DESCRIPTION_MIN) return out
  return `${wordCut(clean, DESCRIPTION_MAX - 1).replace(/[.,;:!?]+$/, '')}…`
}

/** Open Graph grib valodu ar valsti ("lv_LV"), ne tikai "lv". */
export function ogLocale(locale: string): string {
  return { lv: 'lv_LV', en: 'en_US', ru: 'ru_RU' }[locale] ?? 'lv_LV'
}
