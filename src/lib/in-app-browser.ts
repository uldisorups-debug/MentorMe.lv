/**
 * Lietotņu iekšējie pārlūki (Instagram, Facebook, LinkedIn u.c.).
 *
 * Saite no Instagram ziņas atveras Instagram pārlūkā, nevis Safari vai
 * Chrome. Google tajos pieteikšanos bloķē pavisam ("disallowed_useragent"),
 * un cilvēks domā, ka salūzusi mūsu lapa. Pēc lietotāja aģenta to var
 * pazīt jau serverī, pirms lapa vispār ielādējusies.
 *
 * Tīrā daļa bez Next, lai to var pārbaudīt testos.
 */

const APPS: [RegExp, string][] = [
  [/Instagram/i, 'Instagram'],
  [/FBAN|FBAV|FB_IAB|FBIOS|FB4A/i, 'Facebook'],
  [/LinkedInApp/i, 'LinkedIn'],
  [/musical_ly|BytedanceWebview|TikTok/i, 'TikTok'],
  [/Snapchat/i, 'Snapchat'],
  [/Pinterest/i, 'Pinterest'],
  [/\bLine\//i, 'LINE'],
]

/** Lietotnes nosaukums vai null, ja tas ir parasts pārlūks. */
export function inAppBrowser(userAgent: string | null | undefined): string | null {
  if (!userAgent) return null
  for (const [pattern, name] of APPS) {
    if (pattern.test(userAgent)) return name
  }
  return null
}

export function isAndroid(userAgent: string | null | undefined): boolean {
  return !!userAgent && /Android/i.test(userAgent)
}

/**
 * Android saite, kas atver to pašu adresi Chrome.
 * iOS tādas uzticamas saites nav, tur paliek norāde "Atvērt pārlūkā".
 */
export function chromeIntentUrl(url: string): string | null {
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:') return null
    return `intent://${parsed.host}${parsed.pathname}${parsed.search}#Intent;scheme=https;package=com.android.chrome;end`
  } catch {
    return null
  }
}
