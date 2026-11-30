import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { CoachCard } from '@/components/coach-card'
import { LinkButton } from '@/components/link-button'
import { ROLE_PAGES } from '@/content/role-pages'
import { jsonLdHtml } from '@/lib/json-ld'
import type { Role } from '@/lib/role-match'
import { ogLocale } from '@/lib/seo-title'
import { SITE_URL } from '@/lib/supabase/config'
import { topicPath } from '@/lib/topic-index'
import { loadRolePage } from '@/lib/topics'

/**
 * "Mentori Latvijā" un "Kouči Latvijā": viena veidne abām lapām.
 *
 * Teksts ir latviski visās valodās, tāpēc canonical vienmēr norāda uz
 * latviešu adresi un hreflang nav: tā ir viena lapa, ne trīs tulkojumi.
 */
export async function roleMetadata(role: Role, locale: string): Promise<Metadata> {
  const page = ROLE_PAGES[role]
  const { coaches } = await loadRolePage(role, locale)
  const description = page.description(coaches.length)
  return {
    title: { absolute: `${page.title} | MentorMe.lv` },
    description,
    alternates: { canonical: page.path },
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
  const page = ROLE_PAGES[role]
  const [{ coaches, index, nicheNames, regionNames }, t] = await Promise.all([
    loadRolePage(role, locale),
    getTranslations({ locale, namespace: 'Topics' }),
  ])

  const pageUrl = `${SITE_URL}${page.path}`
  const topicCounts = new Map(index.groups.map((g) => [g.slug, g.count]))
  const topics = page.topics.filter(([slug]) => (topicCounts.get(slug) ?? 0) > 0)

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: page.h1,
      description: page.description(coaches.length),
      url: pageUrl,
      inLanguage: 'lv',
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
      mainEntity: page.faq.map(([q, a]) => ({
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
      <p className="mt-5 max-w-3xl leading-relaxed text-mist">{page.lead(coaches.length)}</p>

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

        <h2 className="mt-12 font-display text-2xl">Biežāk uzdotie jautājumi</h2>
        <dl className="mt-6 flex flex-col gap-5">
          {page.faq.map(([q, a]) => (
            <div key={q}>
              <dt className="font-medium">{q}</dt>
              <dd className="mt-1.5 leading-relaxed text-mist">{a}</dd>
            </div>
          ))}
        </dl>

        <h2 className="mt-12 font-display text-2xl">Raksti</h2>
        <ul className="mt-4 flex flex-col gap-2 text-sm">
          {page.posts.map(([slug, title]) => (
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
            <h2 className="font-display text-xl">Pēc vietas</h2>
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
          Skaties arī:{' '}
          <Link prefetch={false} href={page.other.path} className="text-gold hover:underline">
            {page.other.label}
          </Link>
          {' · '}
          <Link prefetch={false} href="/" className="text-gold hover:underline">
            visi profili
          </Link>
        </p>
      </div>

      <section className="mt-14 rounded-2xl border border-hairline bg-surface p-8 text-center">
        <h2 className="font-display text-2xl">Tev pieder zināšanas?</h2>
        <p className="mx-auto mt-3 max-w-xl text-mist">{t('ctaBody')}</p>
        <LinkButton href="/auth/login?next=%2Fdashboard%2Fprofile" className="mt-6 h-11 px-6">
          {t('ctaButton')}
        </LinkButton>
      </section>
    </div>
  )
}
