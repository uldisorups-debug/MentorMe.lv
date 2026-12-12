/**
 * Publiskās saites profilā: Instagram, Facebook, LinkedIn, mājaslapa.
 *
 * Bez importiem, lai to var testēt atsevišķi. Cilvēki saites ieraksta
 * dažādi: "@vards", "instagram.com/vards", pilnu saiti ar ?igsh=...
 * Visu to pieņemam un saglabājam vienā formā, pilnu https:// saiti.
 */

export const SOCIAL_KINDS = ['instagram', 'facebook', 'linkedin', 'website'] as const
export type SocialKind = (typeof SOCIAL_KINDS)[number]

export const SOCIAL_COLUMNS = {
  instagram: 'instagram_url',
  facebook: 'facebook_url',
  linkedin: 'linkedin_url',
  website: 'website_url',
} as const satisfies Record<SocialKind, string>

export type SocialValues = {
  instagram_url: string | null
  facebook_url: string | null
  linkedin_url: string | null
  website_url: string | null
}

export type SocialResult = { url: string | null; error: string | null }

const MAX_LENGTH = 300
const INSTAGRAM_HANDLE = /^[a-zA-Z0-9._]{1,30}$/
const FACEBOOK_NAME = /^[a-zA-Z0-9.\-]{3,80}$/

/** Pievieno https://, ja cilvēks ierakstīja tikai "vietne.lv". */
function withScheme(value: string): string {
  return /^https?:\/\//i.test(value) ? value : `https://${value}`
}

function parse(value: string): URL | null {
  try {
    const url = new URL(withScheme(value))
    if (!url.hostname.includes('.') || /\s/.test(value)) return null
    return url
  } catch {
    return null
  }
}

function hostIs(url: URL, domain: string): boolean {
  const host = url.hostname.toLowerCase()
  return host === domain || host.endsWith(`.${domain}`)
}

/** Bez sekotāju parametriem (?igsh=, ?utm_...) un bez # gala. */
function clean(url: URL): string {
  url.search = ''
  url.hash = ''
  return url.toString()
}

function instagram(value: string): SocialResult {
  const handle = value.replace(/^@/, '')
  if (INSTAGRAM_HANDLE.test(handle)) {
    return { url: `https://www.instagram.com/${handle}/`, error: null }
  }
  const url = parse(value)
  if (!url || !hostIs(url, 'instagram.com')) {
    return { url: null, error: 'errInstagram' }
  }
  const name = url.pathname.split('/').filter(Boolean)[0] ?? ''
  if (!INSTAGRAM_HANDLE.test(name)) return { url: null, error: 'errInstagram' }
  return { url: `https://www.instagram.com/${name}/`, error: null }
}

function facebook(value: string): SocialResult {
  if (FACEBOOK_NAME.test(value) && !/facebook|fb\.com/i.test(value)) {
    return { url: `https://www.facebook.com/${value}`, error: null }
  }
  const url = parse(value)
  if (!url || !(hostIs(url, 'facebook.com') || hostIs(url, 'fb.com'))) {
    return { url: null, error: 'errFacebook' }
  }
  if (url.pathname === '/' || url.pathname === '') return { url: null, error: 'errFacebook' }
  // profile.php?id=... ir vienīgais gadījums, kur parametrs ir vajadzīgs
  if (url.pathname.startsWith('/profile.php')) {
    const id = url.searchParams.get('id')
    if (!id || !/^\d+$/.test(id)) return { url: null, error: 'errFacebook' }
    return { url: `https://www.facebook.com/profile.php?id=${id}`, error: null }
  }
  url.protocol = 'https:'
  url.hostname = 'www.facebook.com'
  return { url: clean(url), error: null }
}

function linkedin(value: string): SocialResult {
  const url = parse(value)
  if (!url || !hostIs(url, 'linkedin.com')) return { url: null, error: 'errLinkedin' }
  if (!/^\/(in|company|school|showcase)\/[^/]+/.test(url.pathname)) {
    return { url: null, error: 'errLinkedin' }
  }
  url.protocol = 'https:'
  url.hostname = 'www.linkedin.com'
  return { url: clean(url), error: null }
}

function website(value: string): SocialResult {
  const url = parse(value)
  if (!url || !['http:', 'https:'].includes(url.protocol)) {
    return { url: null, error: 'errWebsite' }
  }
  // Sociālos tīklus lūdzam ierakstīt savos laukos, lai pogai ir pareizā ikona
  if (['instagram.com', 'facebook.com', 'fb.com', 'linkedin.com'].some((d) => hostIs(url, d))) {
    return { url: null, error: 'errWebsiteSocial' }
  }
  return { url: url.toString(), error: null }
}

/**
 * Sakārto un pārbauda vienu saiti. Tukšs lauks nav kļūda: tad saites
 * vienkārši nav. Kļūda ir tulkojuma atslēga redaktora vārdnīcā.
 */
export function normalizeSocial(kind: SocialKind, raw: string): SocialResult {
  const value = raw.trim()
  if (value === '') return { url: null, error: null }
  if (value.length > MAX_LENGTH) return { url: null, error: 'errLinkTooLong' }
  const result =
    kind === 'instagram'
      ? instagram(value)
      : kind === 'facebook'
        ? facebook(value)
        : kind === 'linkedin'
          ? linkedin(value)
          : website(value)
  if (result.url && result.url.length > MAX_LENGTH) return { url: null, error: 'errLinkTooLong' }
  return result
}

export type SocialLink = { kind: SocialKind; url: string; label: string }

/** Instagram pogai rādām @vārdu, mājaslapai tikai domēnu. */
export function socialLabel(kind: SocialKind, url: string): string {
  try {
    const parsed = new URL(url)
    if (kind === 'instagram') {
      const name = parsed.pathname.split('/').filter(Boolean)[0]
      return name ? `@${name}` : 'Instagram'
    }
    if (kind === 'website') return parsed.hostname.replace(/^www\./, '')
  } catch {
    // Nederīga saite datubāzē nenonāk, bet pogai vajag vismaz nosaukumu
  }
  return kind === 'facebook' ? 'Facebook' : kind === 'linkedin' ? 'LinkedIn' : url
}

/** Profila saites tādā secībā, kādā tās rāda. Tukšās izlaižam. */
export function socialLinks(values: Partial<SocialValues>): SocialLink[] {
  return SOCIAL_KINDS.flatMap((kind) => {
    const url = values[SOCIAL_COLUMNS[kind]]
    if (!url || !/^https?:\/\//.test(url)) return []
    return [{ kind, url, label: socialLabel(kind, url) }]
  })
}
