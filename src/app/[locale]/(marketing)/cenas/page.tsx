import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { LinkButton } from '@/components/link-button'
import { jsonLdHtml } from '@/lib/json-ld'
import { euroRange, MAX_SESSION_PRICE, MIN_SAMPLE, priceStats, type PriceStats } from '@/lib/price-stats'
import { ogLocale } from '@/lib/seo-title'
import { SITE_URL } from '@/lib/supabase/config'
import { nicheToSphereMap, topicPath } from '@/lib/topic-index'
import { loadPricePage } from '@/lib/topics'
import { specialists } from '@/content/topic-seo'

/**
 * Kouču, mentoru un privātskolotāju cenas Latvijā: skaitļi no mūsu pašu
 * profiliem.
 *
 * Uz "cik maksā koučs" Google un AI rīki labprāt atbild ar konkrētiem
 * skaitļiem un avotu. Pārējie avoti ir viena kouča cenu lapa vai sens
 * raksts; šeit ir dati no visiem profiliem, kas atjaunojas paši.
 *
 * Teksts ir latviski visās valodās, tāpēc canonical vienmēr ir /cenas,
 * tāpat kā /mentori un /kouci.
 */

// Profila saglabāšana lapu atsvaidzina uzreiz (revalidate-paths); diena ir drošības tīkls
export const revalidate = 86400

const PATH = '/cenas'
const H1 = 'Cik maksā koučs, mentors un privātskolotājs Latvijā'

type Row = { label: string; href: string; stats: PriceStats }

async function loadRows(locale: string) {
  const { all, kouci, mentori, taxonomy } = await loadPricePage(locale)
  const sphereOf = nicheToSphereMap(taxonomy)

  const total = priceStats(all)
  const roles: Row[] = [
    { label: 'Kouči', href: '/kouci', stats: priceStats(kouci) },
    { label: 'Mentori', href: '/mentori', stats: priceStats(mentori) },
  ]
  const spheres: Row[] = taxonomy.spheres
    .map((sphere) => ({
      label: sphere.label,
      href: topicPath('nozare', sphere.value),
      stats: priceStats(all.filter((c) => c.niches.some((n) => sphereOf[n] === sphere.value))),
    }))
    .filter((row) => row.stats.priced >= MIN_SAMPLE)
    .sort((a, b) => b.stats.priced - a.stats.priced)
  const groups: Row[] = taxonomy.groups
    .map((group) => ({
      label: group.label,
      href: topicPath('tema', group.value),
      stats: priceStats(all.filter((c) => c.niches.includes(group.value))),
    }))
    .filter((row) => row.stats.priced >= MIN_SAMPLE)
    .sort((a, b) => b.stats.priced - a.stats.priced)

  return { total, roles, spheres, groups }
}

function eur(value: number | null): string {
  return value === null ? '-' : `${value} €`
}

function summary(total: PriceStats, kouci: PriceStats, mentori: PriceStats): string {
  // Ja datubāze nav atbildējusi, labāk vispārīgs teikums nekā "maksā -"
  if (total.median === null) {
    return 'Cenu nosaka pats speciālists, un tā ir redzama katrā MentorMe.lv profilā.'
  }
  const parts = [
    `MentorMe.lv profilos viena konsultācija vai nodarbība visbiežāk maksā ${euroRange(total.low, total.high)}, mediāna ir ${eur(total.median)}.`,
  ]
  if (kouci.median !== null && mentori.median !== null) {
    parts.push(`Kouča sesijas sākumcenas mediāna ir ${eur(kouci.median)}, mentora ${eur(mentori.median)}.`)
  }
  if (total.free > 0) {
    parts.push(`${specialists(total.free)} piedāvā konsultācijas vai dalās pieredzē bez maksas.`)
  }
  return parts.join(' ')
}

function faq(total: PriceStats, kouci: PriceStats, mentori: PriceStats): [string, string][] {
  return [
    [
      'Cik maksā koučinga sesija Latvijā?',
      kouci.median !== null
        ? `MentorMe.lv profilos kouča sesijas sākumcenas mediāna ir ${eur(kouci.median)}, visbiežāk ${euroRange(kouci.low, kouci.high)}. Pieredzējuši biznesa un vadītāju kouči prasa vairāk, un paketēm bieži ir atlaide.`
        : 'Cena atkarīga no kouča pieredzes, sertifikācijas un sesijas garuma, un tā ir redzama katrā profilā.',
    ],
    [
      'Cik maksā mentors?',
      mentori.median !== null
        ? `Mentora konsultācijas sākumcenas mediāna ir ${eur(mentori.median)}, visbiežāk ${euroRange(mentori.low, mentori.high)}. Daļa mentoru dalās pieredzē bez maksas, un uzņēmējiem Latvijā ir arī bezmaksas mentoringa programmas.`
        : 'Cena atkarīga no mentora pieredzes un jomas. Daļa mentoru dalās pieredzē bez maksas.',
    ],
    [
      'Vai ir bezmaksas kouči un mentori?',
      total.free > 0
        ? `Jā. MentorMe.lv ${specialists(total.free)} piedāvā konsultācijas vai dalās pieredzē bez maksas. Sākumlapā tos var atlasīt ar budžeta filtru "Bezmaksas".`
        : 'Daļa speciālistu piedāvā bezmaksas iepazīšanās sarunu. Tas ir norādīts profilā.',
    ],
    [
      'Kāpēc cenas tik ļoti atšķiras?',
      'Cenu ietekmē pieredze, sertifikācija, joma, sesijas garums un formāts. Vadītāju koučings un biznesa mentorings parasti maksā vairāk nekā dzīves koučings vai valodas privātstunda.',
    ],
    [
      'Vai MentorMe.lv ņem komisiju?',
      'Nē. Cenu nosaka pats speciālists, un sazināties var tieši, bez starpnieka un bez komisijas.',
    ],
  ]
}

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/cenas'>): Promise<Metadata> {
  const { locale } = await params
  const { total } = await loadRows(locale)
  const year = new Date().getFullYear()
  const title = `Kouču, mentoru un privātskolotāju cenas ${year}`
  const description =
    total.median === null
      ? 'Cik maksā koučs, mentors un privātskolotājs Latvijā: cenas no MentorMe.lv profiliem pa jomām un tēmām.'
      : `Cik maksā koučs, mentors un privātskolotājs Latvijā: mediāna ${eur(total.median)}, visbiežāk ${euroRange(total.low, total.high)} par konsultāciju. Dati no ${total.priced} MentorMe.lv profiliem.`
  return {
    title: { absolute: `${title} | MentorMe.lv` },
    description,
    alternates: { canonical: PATH },
    openGraph: {
      title,
      description,
      type: 'website',
      locale: ogLocale(locale),
      images: [{ url: `/${locale}/opengraph-image`, width: 1200, height: 630 }],
    },
  }
}

function PriceTable({ caption, rows }: { caption: string; rows: Row[] }) {
  if (rows.length === 0) return null
  return (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full min-w-[34rem] text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-hairline text-mist">
          <tr>
            <th scope="col" className="py-2 pr-4 font-medium">Joma</th>
            <th scope="col" className="py-2 pr-4 font-medium">Profili ar cenu</th>
            <th scope="col" className="py-2 pr-4 font-medium">Mediāna</th>
            <th scope="col" className="py-2 pr-4 font-medium">Visbiežāk</th>
            <th scope="col" className="py-2 font-medium">Bezmaksas</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.href} className="border-b border-hairline/60">
              <th scope="row" className="py-2.5 pr-4 font-normal">
                <Link prefetch={false} href={row.href} className="text-gold hover:underline">
                  {row.label}
                </Link>
              </th>
              <td className="py-2.5 pr-4">{row.stats.priced}</td>
              <td className="py-2.5 pr-4">{eur(row.stats.median)}</td>
              <td className="py-2.5 pr-4">{euroRange(row.stats.low, row.stats.high)}</td>
              <td className="py-2.5">{row.stats.free}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default async function Page({ params }: PageProps<'/[locale]/cenas'>) {
  const { locale } = await params
  setRequestLocale(locale)

  const { total, roles, spheres, groups } = await loadRows(locale)
  const [kouci, mentori] = [roles[0].stats, roles[1].stats]
  const updated = new Intl.DateTimeFormat('lv', { dateStyle: 'long' }).format(new Date())
  const lead = summary(total, kouci, mentori)
  const questions = faq(total, kouci, mentori)
  const pageUrl = `${SITE_URL}${PATH}`

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: H1,
      description: lead,
      url: pageUrl,
      inLanguage: 'lv',
      dateModified: new Date().toISOString(),
      isPartOf: { '@id': `${SITE_URL}/#site` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'MentorMe.lv', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: H1, item: pageUrl },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: questions.map(([q, a]) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    },
  ]

  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }}
      />

      <nav aria-label="Atrašanās vieta lapā" className="text-sm text-mist">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link prefetch={false} href="/" className="hover:text-cream">
              Sākums
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li className="text-cream">Cenas</li>
        </ol>
      </nav>

      <h1 className="rule-gold mt-6 font-display text-4xl text-balance sm:text-5xl">{H1}</h1>
      <p className="mt-5 leading-relaxed text-cream">
        <strong>Īsā atbilde:</strong> {lead}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-mist">
        Dati no {total.priced} MentorMe.lv profiliem ar norādītu cenu, atjaunoti {updated}.
        Skaitām sākumcenu par vienu konsultāciju vai nodarbību. Kursu un retrītu cenas
        (virs {MAX_SESSION_PRICE} €) šeit nav iekļautas. Rindas rādām tikai tur, kur cena
        norādīta vismaz {MIN_SAMPLE} profilos.
      </p>

      <section className="mt-12">
        <h2 className="font-display text-2xl">Kouču un mentoru cenas</h2>
        <PriceTable caption="Kouču un mentoru cenas" rows={roles} />
      </section>

      {spheres.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl">Cenas pa nozarēm</h2>
          <PriceTable caption="Cenas pa nozarēm" rows={spheres} />
        </section>
      )}

      {groups.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl">Cenas pa tēmām</h2>
          <PriceTable caption="Cenas pa tēmām" rows={groups} />
        </section>
      )}

      <section className="mt-12">
        <h2 className="font-display text-2xl">Kas ietekmē cenu</h2>
        <ul className="mt-4 flex list-disc flex-col gap-2 pl-5 leading-relaxed text-mist">
          <li>
            <strong className="text-cream">Pieredze un sertifikācija.</strong> ICF ACC, PCC un MCC
            kouči un mentori ar ilgu pieredzi savā nozarē prasa vairāk.
          </li>
          <li>
            <strong className="text-cream">Joma.</strong> Vadītāju koučings un biznesa mentorings
            parasti maksā vairāk nekā dzīves koučings vai valodas privātstunda.
          </li>
          <li>
            <strong className="text-cream">Formāts.</strong> Individuāla sesija maksā vairāk nekā
            dalība grupā. Tiešsaistē cena bieži ir tāda pati kā klātienē, bet nav ceļa izdevumu.
          </li>
          <li>
            <strong className="text-cream">Ilgums un paketes.</strong> Sesija ilgst 45 līdz 90
            minūtes, un vairāku sesiju paketēm bieži ir atlaide.
          </li>
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl">Biežāk uzdotie jautājumi</h2>
        <dl className="mt-6 flex flex-col gap-5">
          {questions.map(([q, a]) => (
            <div key={q}>
              <dt className="font-medium">{q}</dt>
              <dd className="mt-1.5 leading-relaxed text-mist">{a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl">Lasi vairāk</h2>
        <ul className="mt-4 flex flex-col gap-2 text-sm">
          {[
            ['/blog/cik-maksa-koucs-mentors-latvija', 'Cik maksā koučs un mentors Latvijā'],
            ['/blog/cik-maksa-privatstundas-riga-latvija', 'Cik maksā privātstundas Rīgā un Latvijā'],
            ['/blog/ka-pacelt-cenas-nezaudejot-klientus', 'Kā pacelt cenas, nezaudējot klientus'],
            ['/kouci', 'Kouči Latvijā'],
            ['/mentori', 'Mentori Latvijā'],
          ].map(([href, label]) => (
            <li key={href}>
              <Link prefetch={false} href={href} className="text-gold hover:underline">
                {label} →
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14 rounded-2xl border border-hairline bg-surface p-8 text-center">
        <h2 className="font-display text-2xl">Esi koučs, mentors vai pasniedzējs?</h2>
        <p className="mx-auto mt-3 max-w-xl text-mist">
          Izveido profilu bez maksas un norādi savu cenu. Tevi atradīs cilvēki, kas meklē tieši to, ko
          tu proti, un sazināsies ar tevi tieši, bez komisijas.
        </p>
        <LinkButton href="/auth/login?next=%2Fdashboard%2Fprofile" className="mt-6 h-11 px-6">
          Izveidot profilu
        </LinkButton>
      </section>
    </div>
  )
}
