import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { CoachCard } from '@/components/coach-card'
import { LinkButton } from '@/components/link-button'
import { roleLocales, rolePage } from '@/content/role-pages'
import { localePath } from '@/i18n/routing'
import { jsonLdHtml } from '@/lib/json-ld'
import type { Role } from '@/lib/role-match'
import { fitDescription, ogLocale, titleWithBrand } from '@/lib/seo-title'
import { SITE_URL } from '@/lib/supabase/config'
import { topicPath } from '@/lib/topic-index'
import { loadRolePage } from '@/lib/topics'
import { priceFacts } from '@/lib/price-stats'
import { resolveMergedPosts } from '@/content/merged-posts'

/**
 * "Mentori Latvijā" un "Kouči Latvijā": viena veidne abām lapām.
 *
 * Valodā, kurā lapa ir tulkota, canonical uz sevi un hreflang uz pārējām
 * tulkotajām. Ja tulkojuma nav, teksts ir latviski un canonical norāda uz
 * latviešu adresi: tā ir viena lapa, ne vairākas vienādas.
 */
export async function roleMetadata(role: Role, locale: string): Promise<Metadata> {
  const page = rolePage(role, locale)
  const { coaches } = await loadRolePage(role, locale)
  const description = fitDescription(page.description(coaches.length))
  return {
    // Līdz 60 zīmēm: zīmols tikai, ja ietilpst
    title: titleWithBrand(page.title),
    description,
    alternates:
      page.lang === locale
        ? {
            canonical: localePath(locale, page.path),
            languages: {
              ...Object.fromEntries(roleLocales(role).map((l) => [l, localePath(l, page.path)])),
              'x-default': page.path,
            },
          }
        : { canonical: page.path },
    openGraph: {
      title: page.title,
      description,
      type: 'website',
      locale: ogLocale(locale),
      images: [{ url: `/${locale}/opengraph-image`, width: 1200, height: 630 }],
    },
  }
}

export async function RoleLanding({ role, locale }: { role: Role; locale: string }) {
  const page = rolePage(role, locale)
  const [{ coaches, index, nicheNames, regionNames }, t] = await Promise.all([
    loadRolePage(role, locale),
    getTranslations({ locale, namespace: 'Topics' }),
  ])

  const pageUrl = `${SITE_URL}${localePath(page.lang, page.path)}`
  const topicCounts = new Map(index.groups.map((g) => [g.slug, g.count]))
  const topics = page.topics.filter(([slug]) => (topicCounts.get(slug) ?? 0) > 0)
  // Cenas ievadā un jautājumos: tieši šīs lapas profili, fona profili neskaitās
  const prices = priceFacts(coaches)
  const faq = page.faq(prices)

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: page.h1,
      description: page.description(coaches.length),
      url: pageUrl,
      inLanguage: page.lang,
      isPartOf: { '@id': `${SITE_URL}/#site` },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: coaches.length,
        itemListElement: coaches.map((c, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: `${SITE_URL}/${c.slug}`,
          name: c.full_name,
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'MentorMe.lv', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: page.h1, item: pageUrl },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map(([q, a]) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    },
  ]

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }}
      />

      <nav aria-label={t('breadcrumb')} className="text-sm text-mist">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link prefetch={false} href="/" className="hover:text-cream">
              {t('home')}
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li className="text-cream">{page.h1}</li>
        </ol>
      </nav>

      <h1 className="rule-gold mt-6 font-display text-4xl text-balance sm:text-5xl">
        {page.h1}
      </h1>
      {/* Tieša atbilde pirmajos divos teikumos: kas tas ir un cik maksā */}
      <p className="mt-5 max-w-3xl text-lg leading-relaxed">{page.intro(coaches.length, prices)}</p>
      <p className="mt-3 max-w-3xl leading-relaxed text-mist">{page.lead(coaches.length)}</p>

      {topics.length > 0 && (
        <ul className="mt-8 flex flex-wrap gap-2">
          {topics.map(([slug, label]) => (
            <li key={slug}>
              <Link
                prefetch={false}
                href={topicPath('tema', slug)}
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline px-3 py-1.5 text-sm transition-colors hover:border-gold/40"
              >
                {label}
                <span className="text-xs text-mist">{topicCounts.get(slug)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {coaches.map((coach) => (
          <li key={coach.id} className="grid">
            <CoachCard coach={coach} nicheNames={nicheNames} regionNames={regionNames} />
          </li>
        ))}
      </ul>

      <section className="mt-16 max-w-3xl">
        <h2 className="rule-gold font-display text-2xl">{page.guideTitle}</h2>
        {page.guide.map((paragraph, i) => (
          <p key={i} className="mt-4 leading-relaxed text-mist">
            {paragraph}
          </p>
        ))}

        <h2 className="mt-12 font-display text-2xl">{page.labels.faq}</h2>
        <dl className="mt-6 flex flex-col gap-5">
          {faq.map(([q, a]) => (
            <div key={q}>
              <dt className="font-medium">{q}</dt>
              <dd className="mt-1.5 leading-relaxed text-mist">{a}</dd>
            </div>
          ))}
        </dl>

        <h2 className="mt-12 font-display text-2xl">{page.labels.posts}</h2>
        <ul className="mt-4 flex flex-col gap-2 text-sm">
          {resolveMergedPosts(page.posts).map(([slug, title]) => (
            <li key={slug}>
              <Link prefetch={false} href={`/blog/${slug}`} className="text-gold hover:underline">
                {title} →
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-14 flex flex-col gap-6 border-t border-hairline pt-10">
        {index.regions.length > 0 && (
          <section>
            <h2 className="font-display text-xl">{page.labels.byPlace}</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {index.regions.map((r) => (
                <li key={r.slug}>
                  <Link
                    prefetch={false}
                    href={topicPath('vieta', r.slug)}
                    className="inline-flex rounded-full border border-hairline px-3 py-1.5 text-sm transition-colors hover:border-gold/40"
                  >
                    {r.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <p className="text-sm text-mist">
          {page.labels.seeAlso}{' '}
          <Link prefetch={false} href={page.other.path} className="text-gold hover:underline">
            {page.other.label}
          </Link>
          {' · '}
          <Link prefetch={false} href="/" className="text-gold hover:underline">
            {page.labels.allProfiles}
          </Link>
        </p>
      </div>

      <section className="mt-14 rounded-2xl border border-hairline bg-surface p-8 text-center">
        <h2 className="font-display text-2xl">{page.labels.ctaTitle}</h2>
        <p className="mx-auto mt-3 max-w-xl text-mist">{t('ctaBody')}</p>
        <LinkButton href="/auth/login?next=%2Fdashboard%2Fprofile" className="mt-6 h-11 px-6">
          {t('ctaButton')}
        </LinkButton>
      </section>
    </div>
  )
}
