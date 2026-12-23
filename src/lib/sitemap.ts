import type { MetadataRoute } from 'next'
import { listCoachSlugs } from '@/lib/coach-profile'
import { listPostSlugs } from '@/lib/posts'
import { loadTopicIndex } from '@/lib/topics'
import { topicIndexable, topicPath } from '@/lib/topic-index'
import { topicGuide } from '@/content/topic-guides'
import { roleLocales } from '@/content/role-pages'
import { routing } from '@/i18n/routing'
import { SITE_URL } from '@/lib/supabase/config'
import { listPublicEvents } from '@/lib/events'
import { EVENT_KINDS, KIND_SEGMENTS, keepIndexed, todayInRiga, upcomingEvents } from '@/lib/event-utils'

/** Latviešu paliek uz saknes, pārējām valodām prefikss. */
function url(locale: string, path: string): string {
  const prefix = locale === routing.defaultLocale ? '' : `/${locale}`
  return `${SITE_URL}${prefix}${path === '/' ? '' : path}` || SITE_URL
}

/**
 * Katram ceļam viens ieraksts katrā valodā, un katram ierakstam
 * alternates.languages — tā Google saprot, ka trīs versijas ir viena
 * lapa, nevis trīs dublikāti, kas savā starpā konkurē.
 *
 * lastModified ir īsts datums, nevis "tagad".
 *
 * Agrāk te stāvēja new Date(), tātad katrai adresei katrā ģenerēšanā
 * pienāca "labots tikko". Google to pamana: ja visa vietne katru reizi
 * saucas jauna, bet saturs nemainās, tas šim laukam pārstāj ticēt un
 * sāk to ignorēt. Tad arī tā lapa, kas tiešām ir mainījusies, vairs
 * neko nepasaka.
 */
function entry(
  path: string,
  changeFrequency: 'daily' | 'weekly' | 'monthly',
  priority: number,
  lastModified: Date
): MetadataRoute.Sitemap {
  const languages = {
    ...Object.fromEntries(
      routing.locales.map((locale) => [locale, url(locale, path)])
    ),
    // x-default: kurp sūtīt meklētāju, kura valoda nesakrīt ne ar
    // vienu no trim — uz latviešu, jo tā ir noklusējuma versija.
    'x-default': url(routing.defaultLocale, path),
  }

  return routing.locales.map((locale) => ({
    url: url(locale, path),
    lastModified,
    changeFrequency,
    priority,
    alternates: { languages },
  }))
}

/**
 * Ieraksti tikai tām valodām, kurās lapa tiešām ir: tulkotam rakstam,
 * tēmai ar tulkotu ievadu vai lomas lapai ar tulkojumu. Katrs ieraksts
 * ar hreflang uz pārējām pieejamajām valodām un x-default uz latviešu.
 */
function localized(
  path: string,
  locales: string[],
  changeFrequency: 'daily' | 'weekly' | 'monthly',
  priority: number,
  lastModified: (locale: string) => Date
): MetadataRoute.Sitemap {
  const languages = {
    ...Object.fromEntries(locales.map((locale) => [locale, url(locale, path)])),
    'x-default': url(routing.defaultLocale, path),
  }
  return locales.map((locale) => ({
    url: url(locale, path),
    lastModified: lastModified(locale),
    changeFrequency,
    priority,
    ...(locales.length > 1 ? { alternates: { languages } } : {}),
  }))
}

/** Visas sitemap adreses. XML no tām taisa src/app/sitemap.xml/route.ts. */
export async function sitemapEntries(): Promise<MetadataRoute.Sitemap> {
  const [coaches, posts, topics, events] = await Promise.all([
    listCoachSlugs(),
    listPostSlugs(),
    loadTopicIndex(routing.defaultLocale),
    listPublicEvents(),
  ])
  const today = todayInRiga()
  const upcoming = upcomingEvents(events, today)
  const eventsModified = new Date(
    upcoming.map((e) => new Date(e.updated_at).getTime()).reduce((a, b) => Math.max(a, b), 0) || Date.now()
  )

  /*
   * Saraksta lapas ir tik jaunas, cik jaunākais ieraksts tajās. Ja vēl
   * nav neviena, ņemam šodienu — tukšai vietnei datums neko nemaina.
   */
  const newest = [...coaches, ...posts]
    .map((row) => new Date(row.updatedAt).getTime())
    .reduce((a, b) => Math.max(a, b), 0)
  const listsModified = newest > 0 ? new Date(newest) : new Date()

  // Statiskās lapas mainās tikai tad, kad mēs pašas tās pārrakstām
  const staticModified = new Date('2026-09-29')

  return [
    ...entry('/', 'daily', 1, listsModified),
    ...entry('/blog', 'daily', 0.9, listsModified),
    // Valodās, kurās lapa ir tulkota
    ...localized('/mentori', roleLocales('mentori'), 'daily', 0.9, () => listsModified),
    ...localized('/kouci', roleLocales('kouci'), 'daily', 0.9, () => listsModified),
    /*
     * Pasākumi. Saraksts un veidu lapas ir tulkotas (ievads, jautājumi),
     * tāpēc visās valodās; tikai tās, kurās ir gaidāmi pasākumi, citādi
     * lapā ir noindex. Pasākuma lapa ir organizatora valodā, tāpēc tikai
     * latviešu adrese, un 60 dienas pēc beigām tā no sitemap pazūd.
     */
    ...(upcoming.length > 0 ? entry('/pasakumi', 'daily', 0.8, eventsModified) : []),
    ...EVENT_KINDS.filter((kind) => upcoming.some((e) => e.kind === kind)).flatMap((kind) =>
      entry(`/pasakumi/${KIND_SEGMENTS[kind]}`, 'daily', 0.7, eventsModified)
    ),
    ...events
      .filter((event) => keepIndexed(event, today))
      .map((event) => ({
        url: url(routing.defaultLocale, `/pasakumi/${event.slug}`),
        lastModified: new Date(event.updated_at),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      })),
    { url: url(routing.defaultLocale, '/cenas'), lastModified: listsModified, changeFrequency: 'weekly' as const, priority: 0.8 },
    { url: url(routing.defaultLocale, '/specialistiem'), lastModified: new Date('2026-12-03'), changeFrequency: 'monthly' as const, priority: 0.6 },
    ...entry('/ka-tas-darbojas', 'monthly', 0.7, staticModified),
    ...entry('/kontakti', 'monthly', 0.3, staticModified),
    ...entry('/baneri', 'monthly', 0.2, staticModified),
    ...coaches.flatMap((coach) =>
      // Tikai latviešu adrese, tāpat kā tēmām: profila teksts ir tāds,
      // kādu cilvēks to uzrakstījis, un Search Console angļu un krievu
      // versijas atzīmēja kā dublikātus (9 lapas, 2026-11-19)
      entry(`/${coach.slug}`, 'weekly', 0.8, new Date(coach.updatedAt)).slice(0, 1)
    ),
    /*
     * Tēmu, nozaru un vietu lapas — tikai tās, kurās ir vismaz viens
     * profils. Tās mainās kopā ar profiliem, tāpēc datums ir sarakstu.
     *
     * Tikai latviešu adrese (pirmais ieraksts), ar hreflang uz pārējām.
     * Search Console 2026-11-10: 102 lapas "Discovered - currently not
     * indexed" un 8 "Google chose different canonical". Jaunam domēnam
     * Google dod maz apmeklējumu, un ~140 angļu un krievu tēmu lapas,
     * kurās profilu teksti tāpat ir latviski, tos apēda. Lapas paliek
     * pieejamas un sasaistītas, tikai netiek stumtas priekšā.
     */
    /*
     * Un tikai tās, kuras Google vispār jārāda: vismaz 3 profili vai
     * savs ievada teksts (topicIndexable). Pārējām lapā ir noindex.
     */
    ...[...topics.spheres, ...topics.groups, ...topics.regions]
      .filter((topic) =>
        topicIndexable(
          topic.count,
          topicGuide(topic.kind, topic.slug, routing.defaultLocale) !== null
        )
      )
      .flatMap((topic) =>
        // Angliski un krieviski tikai ar tulkotu ievadu, citādi lapā ir tikai šablons
        localized(
          encodeURI(topicPath(topic.kind, topic.slug)),
          routing.locales.filter(
            (locale) =>
              locale === routing.defaultLocale ||
              topicGuide(topic.kind, topic.slug, locale) !== null
          ),
          'weekly',
          topic.kind === 'tema' ? 0.7 : 0.8,
          () => listsModified
        )
      ),
    /*
     * Raksti latviski un tajās valodās, kurās ir tulkojums. Agrāk
     * /en/blog/x un /ru/blog/x rādīja latviešu tekstu ar angļu vai krievu
     * izvēlni, un Google tos indeksēja kā trīs lapas ar vienu saturu.
     * Netulkots raksts (speciālista) joprojām ir tikai latviešu adrese.
     */
    ...posts.flatMap((post) =>
      localized(
        `/blog/${post.slug}`,
        [routing.defaultLocale, ...post.translations.map((t) => t.locale)],
        'monthly',
        0.7,
        (locale) =>
          new Date(
            post.translations.find((t) => t.locale === locale)?.updatedAt ?? post.updatedAt
          )
      )
    ),
  ]
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** Tas pats XML, ko Next.js uztaisītu no app/sitemap.ts. */
export function sitemapXml(entries: MetadataRoute.Sitemap): string {
  const urls = entries.map((item) => {
    const lines = [`<loc>${escapeXml(item.url)}</loc>`]
    for (const [language, href] of Object.entries(item.alternates?.languages ?? {})) {
      lines.push(
        `<xhtml:link rel="alternate" hreflang="${language}" href="${escapeXml(String(href))}" />`
      )
    }
    if (item.lastModified) {
      lines.push(`<lastmod>${new Date(item.lastModified).toISOString()}</lastmod>`)
    }
    if (item.changeFrequency) lines.push(`<changefreq>${item.changeFrequency}</changefreq>`)
    if (typeof item.priority === 'number') lines.push(`<priority>${item.priority}</priority>`)
    return `<url>\n${lines.join('\n')}\n</url>\n`
  })
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    urls.join('') +
    '</urlset>\n'
  )
}
