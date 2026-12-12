import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { alternateLanguages, localePath } from '@/i18n/routing'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import {
  BadgeCheck,
  CalendarCheck,
  Compass,
  Eye,
  Languages,
  MapPin,
  ShieldCheck,
  Sparkles,
  Video,
} from 'lucide-react'
import { CoachAvatar } from '@/components/coach-avatar'
import { ContactDialog } from '@/components/contact-dialog'
import { CultureMatch } from '@/components/culture-match'
import { LinkButton } from '@/components/link-button'
import { ProfileViewTracker } from '@/components/profile-view-tracker'
import { OwnerEditButton } from '@/components/owner-edit-button'
import { ReviewForm } from '@/components/review-form'
import { SocialLinkButtons } from '@/components/social-link-buttons'
import { socialLinks } from '@/lib/social-links'
import { ReviewList } from '@/components/review-list'
import { StarRating } from '@/components/star-rating'
import { Badge } from '@/components/ui/badge'
import { assembleProfileDetails, qualificationKey } from '@/lib/coaches'
import { loadCoachPage } from '@/lib/coach-profile'
import { loadGroupNames, loadRegionName, loadSphereNames } from '@/lib/taxonomy'
import { firstFitting, fitDescription, ogLocale, titleWithBrand } from '@/lib/seo-title'
import { bioLinks, cleanText, linkifyBio } from '@/lib/linkify'
import { SITE_URL } from '@/lib/supabase/config'
import { jsonLdHtml } from '@/lib/json-ld'
import { Link } from '@/i18n/navigation'
import { CoachCard } from '@/components/coach-card'
import { loadTaxonomy } from '@/lib/taxonomy'
import { loadPublishedCards } from '@/lib/topics'
import { nicheToSphereMap, similarCoaches, topicPath } from '@/lib/topic-index'
import { priceAmount } from '@/lib/price-text'
import { EventGrid } from '@/components/upcoming-events'
import { listCoachEvents } from '@/lib/events'
import { todayInRiga, upcomingEvents } from '@/lib/event-utils'

/** Tēmas un nozares, kurām nav savas lapas — tās ir atkritne, ne joma */
const NO_TOPIC_PAGE = new Set(['cits', 'cits-prasme'])

/*
 * Diena, ne minūte. Agrāk katra profila lapa tika pārbūvēta ik pēc 60
 * sekundēm, ja to kāds (arī Google vai cits robots) atvēra, — katra
 * pārbūve ir ISR ieraksts Vercel, un bezmaksas plānā to ir 200 000
 * mēnesī. Svaigums tagad nāk no revalidatePublicPages(): profila
 * saglabāšana, atsauksme, publicēšana atsvaidzina uzreiz. Diena ir tikai
 * drošības tīkls tam, kas mainās bez mūsu ziņas (skatījumu skaitītājs).
 */
// Nedēļa: izmaiņas atsvaidzina revalidateProfile/revalidatePost uzreiz
export const revalidate = 604800

/*
 * Tukšs saraksts: profili netiek būvēti izvietošanas brīdī, bet pirmajā
 * apmeklējumā. Agrāk katrs izvietojums pārbūvēja visus profilus visās
 * trīs valodās, un aktīvas izstrādes dienā tas bija tūkstoši ierakstu.
 */
export async function generateStaticParams(): Promise<{ locale: string; slug: string }[]> {
  return []
}

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/[slug]'>): Promise<Metadata> {
  const { slug, locale } = await params
  const [page, categoryNames] = await Promise.all([
    loadCoachPage(slug),
    loadGroupNames(locale),
  ])
  const t = await getTranslations('Coach')

  if (!page) return { title: t('notFoundTitle') }

  const { coach } = page
  const tagline = coach.tagline ?? t('metaFallbackTagline')
  const qualKeyForMeta = qualificationKey(coach.qualification)

  // Google nogriež virsrakstu ap 60 rakstzīmēm, un layout pieliek
  // vēl " | MentorMe.lv". Ja tagline ir gara, ņemam tēmu un pilsētu,
  // tad tikai tēmu, un tikai tad sertifikātu.
  const nicheLabel = coach.niches
    .map((niche) => categoryNames[niche])
    .find((label): label is string => !!label)
  const generatedTitle = firstFitting(
    (part) => t('metaTitle', { name: coach.full_name, tagline: part }),
    [
      tagline,
      nicheLabel && coach.city ? `${nicheLabel}, ${coach.city}` : null,
      nicheLabel,
      qualKeyForMeta ? t(qualKeyForMeta) : null,
      t('metaFallbackTagline'),
    ],
    46
  )

  /*
   * Budžets pēc tā, cik vietas atliek. Google apraksta rādīšanu griež ap
   * 155–160 rakstzīmēm; vārds un CTA teikums ir fiksēti, tāpēc saturīgajai
   * daļai paliek tas, kas pāri. Fiksēts skaitlis te neder — "AirBnb bizness
   * no A līdz Z" aizņem divreiz vairāk nekā "Inese Stade".
   */
  const frameLength = t('metaDescriptionRich', {
    name: coach.full_name,
    details: '',
  }).length
  const details = assembleProfileDetails({
    tagline,
    niches: coach.niches,
    categoryNames,
    city: coach.city,
    maxLength: Math.max(40, 158 - frameLength),
  })
  const generatedDescription = t('metaDescriptionRich', {
    name: coach.full_name,
    details,
  })

  /*
   * Ko meistars ierakstījis pats, tas iet pirmais. Cilvēks zina labāk
   * par mums, pēc kā viņu meklē — mūsu ģenerētais variants ir tikai
   * tas, kas paliek, ja viņš neko nav rakstījis.
   */
  const title = coach.meta_title?.trim() || generatedTitle
  // Arī paša ierakstītais: virsraksts līdz 60 zīmēm, apraksts līdz 160
  const description = fitDescription(coach.meta_description?.trim() || generatedDescription)

  return {
    title: titleWithBrand(title),
    description,
    /*
     * Katra valodas versija norāda uz sevi, ne uz latviešu. Agrāk /en/x
     * teica "īstā ir /x" — un Google dokumentācija tieši to aizliedz:
     * canonical uz citu valodu kopā ar hreflang ir pretrunīgi signāli,
     * un tad Google hreflang ignorē. Sākumlapa to jau darīja pareizi.
     */
    alternates: {
      canonical: localePath(locale, `/${coach.slug}`),
      languages: alternateLanguages(`/${coach.slug}`),
    },
    openGraph: { title, description, type: 'profile', locale: ogLocale(locale) },
  }
}

const FORMAT_KEYS = {
  remote: 'formatRemote',
  in_person: 'formatInPerson',
  hybrid: 'formatHybrid',
} as const

/** Tādā secībā, kādā tie prasa arvien vairāk laika. */
const EXPERIENCE_KEYS = {
  experience: 'expExperience',
  masterclass: 'expMasterclass',
  course: 'expCourse',
  retreat: 'expRetreat',
} as const

const LANGUAGE_LABELS: Record<string, string> = {
  lv: 'Latviešu',
  en: 'Angļu',
  ru: 'Krievu',
}


export default async function CoachProfilePage({
  params,
}: PageProps<'/[locale]/[slug]'>) {
  const { slug, locale } = await params
  setRequestLocale(locale)
  const [page, categoryNames] = await Promise.all([
    loadCoachPage(slug),
    loadGroupNames(locale),
  ])

  if (!page) notFound()

  const [regionName, spheres, allCards, taxonomy, coachEvents] = await Promise.all([
    loadRegionName(page.coach.region_slug, locale),
    loadSphereNames(page.coach.niches, locale),
    loadPublishedCards(),
    loadTaxonomy(locale),
    listCoachEvents(page.coach.id),
  ])
  const upcoming = upcomingEvents(coachEvents, todayInRiga()).slice(0, 4)

  /*
   * Līdzīgi profili — lai profils nav strupceļš. Google no šejienes
   * aiziet uz citiem profiliem, un jauns profils tiek atrasts caur jau
   * indeksētajiem, negaidot sitemap.
   */
  const similar = similarCoaches(
    page.coach,
    allCards,
    nicheToSphereMap(taxonomy)
  )
  const regionNames = Object.fromEntries(
    taxonomy.regions.map((r) => [r.value, r.label])
  )

  const { coach, reviews } = page
  const t = await getTranslations('Coach')
  const tPrice = await getTranslations('Price')
  const tReviews = await getTranslations('Reviews')
  const tCoaches = await getTranslations('Coaches')
  const tTopics = await getTranslations('Topics')
  const tEvents = await getTranslations('Events')
  const profileUrl = `${SITE_URL}${localePath(locale, `/${coach.slug}`)}`
  const social = socialLinks(coach)
  // Paša speciālista profili citur: Google un AI tā sasaista to pašu cilvēku
  const sameAs = [
    ...new Set([
      ...social.map((l) => l.url),
      ...(coach.is_verified && coach.bio ? bioLinks(coach.bio) : []),
    ]),
  ]
  const mainSphere = spheres.find((s) => !NO_TOPIC_PAGE.has(s.value))

  const qualKey = qualificationKey(coach.qualification)
  const price = priceAmount(coach.price_from, coach.price_to)
  const priceText =
    coach.price_tier === 'free'
      ? tPrice('free')
      : price
        ? tPrice(price.key, price.values)
        : tPrice(coach.price_tier)

  /*
   * Strukturētie dati. Rakstiem tie bija, profiliem ne — un tieši profils
   * ir tas, ko šī vietne piedāvā. Bez tā Google redz tekstu ar bildi un
   * pats min, kas tur ir; ar to tas redz cilvēku, viņa amatu, vietu un
   * reitingu.
   *
   * Liekam tikai to, kas tiešām ir. Tukšs lauks shēmā ir sliktāk nekā
   * neviena lauka: tas ir apgalvojums bez seguma.
   */
  const knowsAbout = [
    ...new Set([
      ...coach.niches.map((niche) => categoryNames[niche]).filter(Boolean),
      ...spheres.map((sphere) => sphere.label),
    ]),
  ]
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    // Google ProfilePage ieteiktie lauki — cik svaiga ir informācija
    dateCreated: coach.created_at,
    dateModified: coach.updated_at,
    inLanguage: locale,
    mainEntity: {
      '@type': 'Person',
      name: coach.full_name,
      url: profileUrl,
      ...(coach.tagline ? { jobTitle: coach.tagline } : {}),
      ...(coach.bio ? { description: cleanText(coach.bio) } : {}),
      /*
       * Cilvēka paša profili citur (Instagram, LinkedIn, mājaslapa) un,
       * pārbaudītam profilam, saites no apraksta. Google un AI rīki tā
       * sasaista šo profilu ar to pašu cilvēku citur tīklā.
       */
      ...(sameAs.length > 0 ? { sameAs } : {}),
      ...(coach.avatar_url ? { image: coach.avatar_url } : {}),
      /*
       * Gan konkrētās tēmas ("Biznesa koučings"), gan nozares
       * ("Koučings un mentorings") — AI rīki un Google pēc tām saprot,
       * uz kādu jautājumu šis cilvēks ir atbilde.
       */
      ...(knowsAbout.length > 0 ? { knowsAbout } : {}),
      ...(coach.session_languages.length > 0
        ? { knowsLanguage: coach.session_languages }
        : {}),
      ...(coach.city || regionName
        ? {
            address: {
              '@type': 'PostalAddress',
              addressCountry: 'LV',
              ...(coach.city ? { addressLocality: coach.city } : {}),
              ...(regionName ? { addressRegion: regionName } : {}),
            },
          }
        : {}),
      /*
       * aggregateRating te apzināti nav. Google atsauksmju fragmenti
       * (zvaigznītes) Person tipam nav atļauti — Search Console to
       * atzīmēja kā kritisku kļūdu "Invalid object type for field
       * <parent_node>". Vērtējums paliek redzams lapā, tikai ne shēmā.
       */
    },
  }

  /*
   * Ceļš "Sākums › Nozare › Vārds" — Google to rāda rezultātā adreses
   * vietā, un tas pats pasaka, kurā jomā šis cilvēks ir.
   */
  const crumbs = [
    { name: tTopics('home'), item: `${SITE_URL}${localePath(locale, '/')}` },
    ...(mainSphere
      ? [
          {
            name: mainSphere.label,
            item: `${SITE_URL}${localePath(locale, topicPath('nozare', mainSphere.value))}`,
          },
        ]
      : []),
    { name: coach.full_name, item: profileUrl },
  ]
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      ...c,
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml([jsonLd, breadcrumbLd]) }}
      />
      <ProfileViewTracker slug={coach.slug} />

      {/* ---------- Hero ---------- */}
      <section className="border-b border-hairline px-6 py-12">
        <div className="mx-auto max-w-5xl">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <LinkButton
              href="/#kouci"
              variant="ghost"
              size="sm"
              className="-ml-2 text-mist hover:text-cream"
            >
              ← {t('backToList')}
            </LinkButton>
            <OwnerEditButton coachUserId={coach.user_id} />
          </div>

          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <CoachAvatar
              name={coach.full_name}
              url={coach.avatar_url}
              px={96}
              className="rounded-2xl"
            />

            <div className="min-w-0 flex-1">
              <h1 className="flex flex-wrap items-center gap-2 font-display text-3xl sm:text-4xl">
                {coach.full_name}
                {coach.is_verified && (
                  <BadgeCheck
                    className="size-6 text-gold"
                    aria-label={tCoaches('verified')}
                  />
                )}
              </h1>

              {coach.tagline && (
                <p className="mt-2 text-lg text-mist text-balance">
                  {coach.tagline}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-1.5">
                {coach.niches.map((niche) =>
                  NO_TOPIC_PAGE.has(niche) ? (
                    <Badge key={niche} variant="outline" className="text-mist">
                      {categoryNames[niche] ?? niche}
                    </Badge>
                  ) : (
                    // Saite uz tēmas lapu — tīkla pamats: katrs profils
                    // norāda uz savām tēmām, katra tēma uz saviem profiliem
                    <Link prefetch={false} key={niche} href={topicPath('tema', niche)}>
                      <Badge
                        variant="outline"
                        className="text-mist transition-colors hover:border-gold/40 hover:text-cream"
                      >
                        {categoryNames[niche] ?? niche}
                      </Badge>
                    </Link>
                  )
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                {coach.avg_rating !== null && (
                  <span className="flex items-center gap-2">
                    <StarRating value={coach.avg_rating} />
                    <span className="font-medium">
                      {coach.avg_rating.toFixed(1)}
                    </span>
                    <span className="text-mist">
                      {tCoaches('reviews', { count: coach.review_count })}
                    </span>
                  </span>
                )}
                {coach.profile_views > 0 && (
                  <span className="flex items-center gap-1.5 text-mist">
                    <Eye className="size-3.5" />
                    {t('views', { count: coach.profile_views })}
                  </span>
                )}
              </div>

              <SocialLinkButtons links={social} websiteLabel={t('website')} className="mt-5" />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Saturs ---------- */}
      <div className="mx-auto grid max-w-5xl gap-10 px-6 py-12 lg:grid-cols-[1fr_20rem] lg:gap-14">
        <div className="flex flex-col gap-10">
          {coach.bio && (
            <section>
              <h2 className="font-display text-2xl">{t('about')}</h2>
              <div className="mt-4 flex flex-col gap-4 leading-relaxed text-mist">
                {/*
                  Saites aprakstā ir klikšķināmas tikai pārbaudītiem profiliem
                  (ķeksītis, ko liek administrators). Tad tās ir pilnvērtīgas
                  saites: cilvēku esam pārbaudījuši. Nepārbaudītiem paliek
                  teksts, lai reģistrēties tikai saites dēļ nebūtu jēgas.
                */}
                {coach.bio.split('\n\n').map((paragraph, index) => (
                  <p key={index}>
                    {coach.is_verified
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
            </section>
          )}


          {/* Konkrēti datumi pārdod labāk nekā "rīkoju meistarklases" */}
          <EventGrid events={upcoming} title={tEvents('profileTitle')} showOrganizer={false} />

          <CultureMatch
            books={coach.books_top}
            movies={coach.movies_top}
            music={coach.music_top}
          />

          <section id="atsauksmes" className="border-t border-hairline pt-10">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-2xl">{tReviews('title')}</h2>
              {coach.avg_rating !== null && (
                <span className="text-sm text-mist">
                  {tReviews('averageOf', { rating: coach.avg_rating.toFixed(1) })}
                </span>
              )}
            </div>

            <ReviewList reviews={reviews} />
            <ReviewForm coachId={coach.id} coachUserId={coach.user_id} />
          </section>
        </div>

        {/* ---------- Sānu bloks ---------- */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-hairline bg-surface p-6">
            <p className="text-xs tracking-widest text-mist uppercase">
              {t('priceLabel')}
            </p>
            <p className="mt-1 font-display text-2xl text-gold">{priceText}</p>

            <div className="mt-5 flex flex-col gap-2">
              {/* Ziņa ir pamata darbība — tā ir vienmēr */}
              <ContactDialog coachId={coach.id} coachName={coach.full_name} />

              {/* Kalendārs tikai tiem, kas to pievienojuši */}
              {coach.calendly_url && (
                <LinkButton
                  href={coach.calendly_url}
                  variant="outline"
                  className="h-11 w-full gap-2 text-sm"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <CalendarCheck className="size-4" />
                  {t('bookCall')}
                </LinkButton>
              )}
            </div>

            <dl className="mt-6 flex flex-col gap-4 border-t border-hairline pt-5 text-sm">
              {qualKey && (
                <div>
                  <dt className="flex items-center gap-1.5 text-xs text-mist">
                    <ShieldCheck className="size-3.5" />
                    {t('qualification')}
                  </dt>
                  <dd className="mt-1">
                    {t(qualKey)}
                    {coach.cert_note && (
                      <span className="mt-0.5 block text-xs text-mist">
                        {coach.cert_note}
                      </span>
                    )}
                    <span
                      className={
                        coach.is_verified
                          ? 'mt-0.5 block text-xs text-gold'
                          : 'mt-0.5 block text-xs text-mist'
                      }
                    >
                      {coach.is_verified
                        ? t('certVerified')
                        : t('certUnverified')}
                    </span>
                  </dd>
                </div>
              )}

              {/* Nulle gadu nav pieredze — tāda rinda profilā tikai kaitē */}
              {coach.years_experience !== null && coach.years_experience > 0 && (
                <div>
                  <dt className="text-xs text-mist">{t('experience')}</dt>
                  <dd className="mt-1">
                    {t('experienceValue', { years: coach.years_experience })}
                  </dd>
                </div>
              )}

              {/*
                No šejienes uz leju — tieši tas, pēc kā cilvēku atlasa
                filtrā, un tajos pašos vārdos. Ja profilā to nav, meklētājs
                neredz, kāpēc viņš šo cilvēku atrada.
              */}
              {spheres.length > 0 && (
                <div>
                  <dt className="flex items-center gap-1.5 text-xs text-mist">
                    <Compass className="size-3.5" />
                    {t('sphere')}
                  </dt>
                  <dd className="mt-1">
                    {spheres.map((s, i) => (
                      <span key={s.value}>
                        {i > 0 && ', '}
                        {NO_TOPIC_PAGE.has(s.value) ? (
                          s.icon ? `${s.icon} ${s.label}` : s.label
                        ) : (
                          <Link prefetch={false}
                            href={topicPath('nozare', s.value)}
                            className="underline decoration-hairline underline-offset-4 hover:text-gold"
                          >
                            {s.icon ? `${s.icon} ${s.label}` : s.label}
                          </Link>
                        )}
                      </span>
                    ))}
                  </dd>
                </div>
              )}

              <div>
                <dt className="flex items-center gap-1.5 text-xs text-mist">
                  <Video className="size-3.5" />
                  {t('format')}
                </dt>
                <dd className="mt-1">{t(FORMAT_KEYS[coach.teaching_format])}</dd>
              </div>

              {(regionName || coach.city) && (
                <div>
                  <dt className="flex items-center gap-1.5 text-xs text-mist">
                    <MapPin className="size-3.5" />
                    {t('place')}
                  </dt>
                  <dd className="mt-1">
                    {coach.city}
                    {coach.city && regionName && ', '}
                    {regionName && coach.region_slug && (
                      <Link prefetch={false}
                        href={topicPath('vieta', coach.region_slug)}
                        className="underline decoration-hairline underline-offset-4 hover:text-gold"
                      >
                        {regionName}
                      </Link>
                    )}
                  </dd>
                </div>
              )}

              <div>
                <dt className="flex items-center gap-1.5 text-xs text-mist">
                  <Languages className="size-3.5" />
                  {t('languages')}
                </dt>
                <dd className="mt-1">
                  {coach.session_languages
                    .map((code) => LANGUAGE_LABELS[code] ?? code)
                    .join(', ')}
                </dd>
              </div>

              {coach.experience_kinds.length > 0 && (
                <div>
                  <dt className="flex items-center gap-1.5 text-xs text-mist">
                    <Sparkles className="size-3.5" />
                    {t('experienceKind')}
                  </dt>
                  <dd className="mt-1">
                    {/* Secība no EXPERIENCE_KEYS, ne no masīva — citādi
                        divos profilos tie paši vārdi stāvētu citādi */}
                    {(
                      Object.keys(EXPERIENCE_KEYS) as (keyof typeof EXPERIENCE_KEYS)[]
                    )
                      .filter((kind) => coach.experience_kinds.includes(kind))
                      .map((kind) => t(EXPERIENCE_KEYS[kind]))
                      .join(', ')}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="border-t border-hairline px-6 py-12">
          <div className="mx-auto max-w-5xl">
            <h2 className="font-display text-2xl">{tTopics('similarTitle')}</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((other) => (
                <div key={other.id} className="grid">
                  <CoachCard
                    coach={other}
                    nicheNames={categoryNames}
                    regionNames={regionNames}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
