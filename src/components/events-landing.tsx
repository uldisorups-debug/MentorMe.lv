import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { CalendarPlus, CalendarX, Info, Plus } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { localePath, pageAlternates } from '@/i18n/routing'
import { CoachAvatar } from '@/components/coach-avatar'
import { ContactDialog } from '@/components/contact-dialog'
import { EventCard, KIND_ICONS, KIND_LABEL_KEYS } from '@/components/event-card'
import { EventFilter, type FilterItem } from '@/components/event-filter'
import { LinkButton } from '@/components/link-button'
import { OwnerEditButton } from '@/components/owner-edit-button'
import { listPublicEvents, loadEvent, type EventDetail } from '@/lib/events'
import {
  EVENT_KINDS,
  KIND_SEGMENTS,
  countryName,
  durationDays,
  eventJsonLd,
  eventMonths,
  formatDay,
  formatEventDates,
  googleCalendarUrl,
  isEnded,
  keepIndexed,
  pastEvents,
  placeLabel,
  priceLabel,
  registrationOpen,
  shortTime,
  todayInRiga,
  upcomingEvents,
  type EventCardData,
} from '@/lib/event-utils'
import { jsonLdHtml } from '@/lib/json-ld'
import { cleanText, linkifyBio } from '@/lib/linkify'
import { fitDescription, ogLocale, titleWithBrand } from '@/lib/seo-title'
import { SITE_URL } from '@/lib/supabase/config'
import type { ExperienceKind } from '@/types/database'

const TAB_KEYS = {
  masterclass: 'tabMasterclass',
  course: 'tabCourse',
  retreat: 'tabRetreat',
  experience: 'tabExperience',
} as const

const url = (locale: string, path: string) => `${SITE_URL}${localePath(locale, path)}`

function whereOf(event: EventCardData): FilterItem['where'] {
  if (event.attendance === 'online') return 'online'
  return event.country === 'LV' ? 'lv' : 'abroad'
}

/* =========================================================
 * Saraksts: /pasakumi un /pasakumi/retriti utt.
 * ========================================================= */

export async function eventsListingMetadata(
  locale: string,
  kind: ExperienceKind | null
): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'Events' })
  const events = await listPublicEvents()
  const today = todayInRiga()
  const upcoming = upcomingEvents(kind ? events.filter((e) => e.kind === kind) : events, today)
  const path = kind ? `/pasakumi/${KIND_SEGMENTS[kind]}` : '/pasakumi'
  const title = kind ? t(`kindTitles.${kind}`) : t('metaTitle')
  const description = fitDescription(kind ? t(`kindMeta.${kind}`) : t('metaDescription'))

  return {
    title: titleWithBrand(title),
    description,
    alternates: pageAlternates(locale, path),
    // Tukšs saraksts Google neko nedod; saites uz pasākumiem paliek
    ...(upcoming.length === 0 ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title,
      description,
      type: 'website',
      locale: ogLocale(locale),
      images: upcoming.find((e) => e.image_url)?.image_url
        ? [{ url: upcoming.find((e) => e.image_url)!.image_url! }]
        : [{ url: `/${locale}/opengraph-image`, width: 1200, height: 630 }],
    },
  }
}

export async function EventsListing({
  locale,
  kind,
}: {
  locale: string
  kind: ExperienceKind | null
}) {
  const t = await getTranslations('Events')
  const events = await listPublicEvents()
  const today = todayInRiga()
  const scoped = kind ? events.filter((e) => e.kind === kind) : events
  const upcoming = upcomingEvents(scoped, today)
  const past = pastEvents(scoped, today).slice(0, 6)
  const path = kind ? `/pasakumi/${KIND_SEGMENTS[kind]}` : '/pasakumi'
  const heading = kind ? t(`kindTitles.${kind}`) : t('title')
  const lead = kind ? t(`kindLeads.${kind}`) : t('lead')
  const faq = t.raw('faq') as [string, string][]
  const counts = Object.fromEntries(
    EVENT_KINDS.map((k) => [k, upcomingEvents(events.filter((e) => e.kind === k), today).length])
  ) as Record<ExperienceKind, number>

  const crumbs = [
    { name: t('home'), path: '/' },
    { name: t('events'), path: '/pasakumi' },
    ...(kind ? [{ name: t(TAB_KEYS[kind]), path }] : []),
  ]

  /*
   * Saraksts ar adresēm, ceļš un jautājumi. Katram pasākumam pilnie Event
   * dati ir viņa paša lapā; sarakstā pietiek ar ItemList, lai Google un AI
   * rīki zina, kur katrs ir.
   */
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: heading,
      description: lead,
      url: url(locale, path),
      inLanguage: locale,
      isPartOf: { '@id': `${SITE_URL}/#site` },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: upcoming.length,
        itemListElement: upcoming.slice(0, 50).map((event, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: `${event.title} (${formatEventDates(event, 'lv')})`,
          url: `${SITE_URL}/pasakumi/${event.slug}`,
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        item: url(locale, c.path),
      })),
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

  const items: FilterItem[] = upcoming.map((event) => ({
    id: event.id,
    where: whereOf(event),
    months: eventMonths(event.starts_on, event.ends_on),
    node: <EventCard event={event} today={today} />,
  }))

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />

      <Breadcrumbs crumbs={crumbs} label={t('breadcrumb')} />

      <h1 className="rule-gold mt-6 font-display text-4xl text-balance sm:text-5xl">{heading}</h1>
      <p className="mt-5 max-w-3xl leading-relaxed text-mist">{lead}</p>

      <nav aria-label={t('events')} className="mt-8 flex flex-wrap gap-2">
        <Link
          prefetch={false}
          href="/pasakumi"
          aria-current={kind === null ? 'page' : undefined}
          className={tabClass(kind === null)}
        >
          {t('kindAll')}
        </Link>
        {EVENT_KINDS.map((k) => {
          const Icon = KIND_ICONS[k]
          return (
            <Link
              prefetch={false}
              key={k}
              href={`/pasakumi/${KIND_SEGMENTS[k]}`}
              aria-current={kind === k ? 'page' : undefined}
              className={tabClass(kind === k)}
            >
              <Icon aria-hidden="true" className="size-3.5" />
              {t(TAB_KEYS[k])}
              {counts[k] > 0 && <span className="text-xs text-mist/70">{counts[k]}</span>}
            </Link>
          )
        })}
      </nav>

      {upcoming.length > 0 && (
        <p className="mt-8 text-sm text-mist">{t('countUpcoming', { count: upcoming.length })}</p>
      )}

      {upcoming.length > 0 ? (
        <div className="mt-4">
          <EventFilter
            items={items}
            locale={locale}
            labels={{
              filterLabel: t('filterLabel'),
              all: t('filterAll'),
              lv: t('filterLatvia'),
              abroad: t('filterAbroad'),
              online: t('filterOnline'),
              monthLabel: t('monthLabel'),
              allMonths: t('allMonths'),
              noMatch: t('noMatch'),
            }}
          />
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-hairline px-6 py-12 text-center">
          <CalendarX aria-hidden="true" className="mx-auto size-8 text-mist" />
          <h2 className="mt-4 font-display text-2xl">{t('emptyTitle')}</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-mist">{t('emptyText')}</p>
        </div>
      )}

      <OrganizerCta
        title={t('organizerCtaTitle')}
        text={t('organizerCtaText')}
        button={t('organizerCtaButton')}
      />

      {past.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-2xl">{t('pastTitle')}</h2>
          <ul className="mt-4 flex flex-col divide-y divide-hairline rounded-2xl border border-hairline">
            {past.map((event) => (
              <li key={event.id}>
                <Link
                  prefetch={false}
                  href={`/pasakumi/${event.slug}`}
                  className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 py-3 text-sm hover:text-gold"
                >
                  <span>{event.title}</span>
                  <span className="text-mist">
                    {formatEventDates(event, locale)} · {placeLabel(event, locale, t('online'))}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-14 max-w-3xl">
        <h2 className="font-display text-2xl">{t('faqTitle')}</h2>
        <dl className="mt-6 flex flex-col gap-6">
          {faq.map(([q, a]) => (
            <div key={q}>
              <dt className="font-medium">{q}</dt>
              <dd className="mt-1.5 leading-relaxed text-mist">{a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}

function tabClass(active: boolean): string {
  return [
    'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-colors',
    active ? 'border-gold/50 bg-gold/15 text-cream' : 'border-hairline text-mist hover:text-cream',
  ].join(' ')
}

function Breadcrumbs({ crumbs, label }: { crumbs: { name: string; path: string }[]; label: string }) {
  return (
    <nav aria-label={label} className="text-sm text-mist">
      <ol className="flex flex-wrap items-center gap-1.5">
        {crumbs.map((c, i) => (
          <li key={c.path} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden="true">›</span>}
            {i === crumbs.length - 1 ? (
              <span className="text-cream">{c.name}</span>
            ) : (
              <Link prefetch={false} href={c.path} className="hover:text-cream">
                {c.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function OrganizerCta({ title, text, button }: { title: string; text: string; button: string }) {
  return (
    <section className="mt-14 flex flex-col gap-5 rounded-2xl border border-gold/25 bg-gold/[0.06] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
      <div className="max-w-2xl">
        <h2 className="font-display text-2xl">{title}</h2>
        <p className="mt-2 leading-relaxed text-mist">{text}</p>
      </div>
      <LinkButton href="/dashboard/pasakumi" className="h-11 shrink-0 gap-2">
        <Plus className="size-4" />
        {button}
      </LinkButton>
    </section>
  )
}

/* =========================================================
 * Pasākuma lapa: /pasakumi/<slug>
 * ========================================================= */

function detailTitle(event: EventDetail, locale: string, onlineLabel: string): string {
  const dates = formatEventDates(event, locale, { short: true })
  const place = placeLabel(event, locale, onlineLabel)
  const options = [`${event.title}, ${dates}, ${place}`, `${event.title}, ${dates}`, event.title]
  return options.find((o) => o.length <= 60) ?? event.title
}

export async function eventDetailMetadata(slug: string, locale: string): Promise<Metadata> {
  const event = await loadEvent(slug)
  const t = await getTranslations({ locale, namespace: 'Events' })
  if (!event) return { title: t('notFound'), robots: { index: false } }

  const title = detailTitle(event, locale, t('online'))
  const description = fitDescription(event.summary || event.description)
  const today = todayInRiga()

  return {
    title: titleWithBrand(title),
    description,
    /*
     * Apraksts ir viens, organizatora valodā, tāpēc canonical vienmēr uz
     * latviešu adresi: /en un /ru versija ir tā pati lapa ar tulkotu izvēlni.
     */
    alternates: { canonical: `/pasakumi/${event.slug}` },
    ...(keepIndexed(event, today) ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      title: event.title,
      description,
      type: 'website',
      locale: ogLocale(locale),
      images: event.image_url
        ? [{ url: event.image_url, alt: event.title }]
        : [{ url: `/${locale}/opengraph-image`, width: 1200, height: 630 }],
    },
  }
}

export async function EventDetailPage({ slug, locale }: { slug: string; locale: string }) {
  const event = await loadEvent(slug)
  if (!event) notFound()

  const t = await getTranslations('Events')
  const today = todayInRiga()
  const all = await listPublicEvents()
  const ended = isEnded(event, today)
  const open = registrationOpen(event, today)
  const Icon = KIND_ICONS[event.kind]
  const eventUrl = `${SITE_URL}/pasakumi/${event.slug}`
  const organizerPath = event.organizer ? `/${event.organizer.slug}` : null
  const country = countryName(event.country, locale)
  const place = placeLabel(event, locale, t('online'))
  const dates = formatEventDates(event, locale)
  const time = shortTime(event.start_time)
  const price = priceLabel(event, t('free'))
  const days = durationDays(event)

  const others = upcomingEvents(
    all.filter((e) => e.id !== event.id && e.organizer?.id === event.organizer?.id),
    today
  ).slice(0, 3)
  const similar = upcomingEvents(
    all.filter(
      (e) =>
        e.id !== event.id &&
        e.organizer?.id !== event.organizer?.id &&
        (e.kind === event.kind || e.niches.some((n) => event.niches.includes(n)))
    ),
    today
  ).slice(0, 3)

  /*
   * Jautājumi un atbildes no pasākuma datiem. Tieši šādus pārus AI rīki
   * citē kā gatavu atbildi uz "kad notiek...", "cik maksā...".
   */
  const faq: [string, string][] = [
    [
      t('qWhen', { title: event.title }),
      time ? t('aWhenTime', { dates, time }) : t('aWhen', { dates }),
    ],
    [
      t('qWhere'),
      event.attendance === 'online'
        ? t('aWhereOnline')
        : t('aWhere', { place: [event.venue?.trim(), place].filter(Boolean).join(', ') }),
    ],
    [
      t('qPrice'),
      price === null
        ? t('aPriceUnknown')
        : event.price_from === 0 && (event.price_to ?? 0) === 0
          ? t('aFree')
          : t('aPrice', { price }),
    ],
    [
      t('qApply'),
      [
        t('aApply', { name: event.organizer?.full_name ?? 'MentorMe.lv' }),
        event.register_by && open ? t('aApplyBy', { date: formatDay(event.register_by, locale) }) : null,
      ]
        .filter(Boolean)
        .join(' '),
    ],
  ]

  const crumbs = [
    { name: t('home'), path: '/' },
    { name: t('events'), path: '/pasakumi' },
    { name: t(TAB_KEYS[event.kind]), path: `/pasakumi/${KIND_SEGMENTS[event.kind]}` },
    { name: event.title, path: `/pasakumi/${event.slug}` },
  ]

  const jsonLd = [
    eventJsonLd(event, {
      url: eventUrl,
      organizerUrl: organizerPath ? `${SITE_URL}${organizerPath}` : null,
      locale,
      today,
      countryLabel: countryName(event.country, 'lv'),
      fallbackImage: `${SITE_URL}/lv/opengraph-image`,
    }),
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        item: url(locale, c.path),
      })),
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

  const facts: [string, string][] = [
    [t('factKind'), t(KIND_LABEL_KEYS[event.kind])],
    [t('factWhen'), time ? `${dates}, ${t('timeAt', { time })}` : dates],
    ...(days > 1 ? [[t('factDuration'), t('durationDays', { count: days })] as [string, string]] : []),
    [t('factWhere'), event.attendance === 'online' ? t('online') : [event.venue?.trim(), place].filter(Boolean).join(', ')],
    [t('factPrice'), price ?? t('priceUnknown')],
    ...(event.register_by
      ? [[t('factRegister'), t('registerUntil', { date: formatDay(event.register_by, locale) })] as [string, string]]
      : []),
    ...(event.capacity ? [[t('factCapacity'), t('capacityValue', { count: event.capacity })] as [string, string]] : []),
    ...(event.languages.length > 0
      ? [[
          t('factLanguage'),
          event.languages
            .map((l) => new Intl.DisplayNames([locale], { type: 'language' }).of(l) ?? l)
            .join(', '),
        ] as [string, string]]
      : []),
  ]

  const notice = event.is_cancelled
    ? t('cancelledNote')
    : ended
      ? t('endedNote')
      : event.is_sold_out
        ? t('soldOutNote')
        : !open
          ? t('closedNote')
          : null

  const verified = event.organizer?.is_verified === true
  const paragraphs = event.description.split(/\n\s*\n/).filter((p) => p.trim() !== '')
  const calendarLink = googleCalendarUrl(event, `${event.summary}\n\n${eventUrl}`, country)

  const applyCard = (
    <div className="rounded-2xl border border-hairline bg-surface p-6">
      <p className="text-xs tracking-widest text-mist uppercase">{t('factPrice')}</p>
      <p className="mt-1 font-display text-2xl text-gold">{price ?? t('priceUnknown')}</p>
      <p className="mt-3 text-sm text-mist">{dates}</p>
      <p className="text-sm text-mist">{place}</p>

      {event.organizer && !ended && !event.is_cancelled && (
        <div className="mt-5 flex flex-col gap-2">
          <ContactDialog coachId={event.organizer.id} coachName={event.organizer.full_name} />
          <p className="text-xs leading-relaxed text-mist">{t('applyHint')}</p>
          <a
            href={calendarLink}
            target="_blank"
            rel="noopener nofollow"
            className="mt-2 inline-flex items-center gap-2 text-sm text-mist hover:text-cream"
          >
            <CalendarPlus className="size-4" />
            {t('addToCalendar')}
          </a>
        </div>
      )}
    </div>
  )

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs crumbs={crumbs} label={t('breadcrumb')} />
        {/* Organizators no publiskās lapas tiek tieši uz redaktoru */}
        <OwnerEditButton
          coachUserId={event.organizer?.user_id ?? null}
          href={`/dashboard/pasakumi/${event.id}`}
          label="editEvent"
        />
      </div>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_21rem] lg:gap-14">
        <article className="min-w-0">
          {event.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={event.image_url}
              alt={event.title}
              width={1600}
              height={900}
              fetchPriority="high"
              className="aspect-[16/9] w-full rounded-2xl border border-hairline object-cover"
            />
          )}

          <p className="mt-6 flex items-center gap-2 text-sm text-gold">
            <Icon aria-hidden="true" className="size-4" />
            {t(KIND_LABEL_KEYS[event.kind])}
          </p>
          <h1 className="mt-2 font-display text-4xl text-balance sm:text-5xl">{event.title}</h1>
          {event.summary && <p className="mt-4 text-lg leading-relaxed text-mist">{event.summary}</p>}

          {notice && (
            <p className="mt-6 flex gap-2.5 rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm leading-relaxed">
              <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold" />
              {notice}
            </p>
          )}

          {/* Galvenie fakti: tie paši, ko meklē "kad, kur, cik" */}
          <dl className="mt-8 grid gap-x-8 gap-y-4 rounded-2xl border border-hairline bg-surface p-6 sm:grid-cols-2">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-mist">{label}</dt>
                <dd className="mt-1">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 lg:hidden">{applyCard}</div>

          {paragraphs.length > 0 && (
            <section className="mt-10">
              <h2 className="font-display text-2xl">{t('about')}</h2>
              <div className="mt-4 flex flex-col gap-4 leading-relaxed text-mist">
                {paragraphs.map((paragraph, index) => (
                  <p key={index} className="whitespace-pre-line">
                    {verified
                      ? linkifyBio(paragraph).map((part, i) =>
                          'href' in part ? (
                            <a
                              key={i}
                              href={part.href}
                              target="_blank"
                              rel="noopener"
                              className="break-words text-gold underline-offset-2 hover:underline"
                            >
                              {part.text}
                            </a>
                          ) : (
                            part.text
                          )
                        )
                      : cleanText(paragraph)}
                  </p>
                ))}
              </div>
              {locale !== 'lv' && <p className="mt-4 text-xs text-mist">{t('languageNote')}</p>}
            </section>
          )}

          <section className="mt-12">
            <h2 className="font-display text-2xl">{t('faqTitle')}</h2>
            <dl className="mt-6 flex flex-col gap-5">
              {faq.map(([q, a]) => (
                <div key={q}>
                  <dt className="font-medium">{q}</dt>
                  <dd className="mt-1.5 leading-relaxed text-mist">{a}</dd>
                </div>
              ))}
            </dl>
          </section>
        </article>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          {/* Telefonā šī pati kaste ir uzreiz aiz faktiem */}
          <div className="hidden lg:block">{applyCard}</div>
          {event.organizer && (
            <div className="mt-4 rounded-2xl border border-hairline bg-surface p-6">
              <p className="text-xs tracking-widest text-mist uppercase">{t('organizer')}</p>
              <Link
                prefetch={false}
                href={`/${event.organizer.slug}`}
                className="mt-3 flex items-center gap-3 hover:text-gold"
              >
                <CoachAvatar name={event.organizer.full_name} url={event.organizer.avatar_url} px={48} />
                <span className="min-w-0">
                  <span className="block font-medium">{event.organizer.full_name}</span>
                  {event.organizer.tagline && (
                    <span className="line-clamp-2 text-sm text-mist">{event.organizer.tagline}</span>
                  )}
                </span>
              </Link>
              <LinkButton href={`/${event.organizer.slug}`} variant="outline" className="mt-4 h-9 w-full">
                {t('viewProfile')}
              </LinkButton>
            </div>
          )}
        </aside>
      </div>

      {others.length > 0 && event.organizer && (
        <section className="mt-16">
          <h2 className="font-display text-2xl">
            {t('moreFromOrganizer', { name: event.organizer.full_name })}
          </h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((other) => (
              <li key={other.id} className="grid">
                <EventCard event={other} today={today} showOrganizer={false} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-2xl">{t('similar')}</h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((other) => (
              <li key={other.id} className="grid">
                <EventCard event={other} today={today} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-12">
        <Link prefetch={false} href="/pasakumi" className="text-sm text-gold hover:underline">
          ← {t('allEvents')}
        </Link>
      </p>
    </div>
  )
}
