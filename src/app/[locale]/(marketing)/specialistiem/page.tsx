import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { LinkButton } from '@/components/link-button'
import { jsonLdHtml } from '@/lib/json-ld'
import { ogLocale } from '@/lib/seo-title'
import { SITE_URL } from '@/lib/supabase/config'
import { loadPublishedCards } from '@/lib/topics'

/**
 * Lapa speciālistiem: kā atrast klientus koučam, mentoram un
 * privātskolotājam.
 *
 * Divi uzdevumi. Pirmkārt, tā atbild uz to, ko speciālisti paši meklē
 * Google ("kā atrast klientus koučam", "kā kļūt par mentoru",
 * "privātskolotāja darbs"), un ved uz reģistrāciju. Otrkārt, tā
 * paskaidro, kāpēc profils MentorMe.lv ir izdevīgs: jo vairāk
 * speciālistu, jo labākas tēmu lapas, jo vairāk klientu.
 *
 * Teksts ir latviski visās valodās, tāpēc canonical vienmēr ir šī adrese.
 */

export const revalidate = 86400

const PATH = '/specialistiem'
const TITLE = 'Kā atrast klientus koučam, mentoram un privātskolotājam'
const H1 = 'Kā atrast klientus: koučiem, mentoriem un privātskolotājiem'
const DESCRIPTION =
  'Kā koučam, mentoram, privātskolotājam vai meistaram atrast pirmos klientus Latvijā: 7 praktiski soļi un bezmaksas profils MentorMe.lv bez komisijas.'
const REGISTER = '/auth/login?next=%2Fdashboard%2Fprofile'

const STEPS: [string, string][] = [
  [
    'Nosauc vienu skaidru jomu',
    'Cilvēks meklē "biznesa koučs Rīgā" vai "angļu valodas privātskolotājs", nevis "dažādas konsultācijas". Profila virsrakstā un pirmajā teikumā pasaki, kam tu palīdzi un ar ko. Plašs piedāvājums Google un klientam izskatās kā neviens.',
  ],
  [
    'Parādi cenu',
    'Profils ar redzamu cenu iegūst vairāk uzticības nekā "cena pēc vienošanās". Klients var uzreiz saprast, vai tu der viņa budžetam, un raksta jau gatavs sadarbībai. Ja nezini, cik prasīt, paskaties mūsu cenu datus.',
  ],
  [
    'Savāc pirmās atsauksmes',
    'Palūdz trim līdz pieciem esošajiem klientiem uzrakstīt atsauksmi tavā profilā. Atsauksmes ir pirmais, ko jauns klients izlasa, un tās palīdz arī Google saprast, ka tavs profils ir dzīvs.',
  ],
  [
    'Raksti par to, ko proti',
    'Viens noderīgs raksts par tavu klientu problēmu strādā gadiem: to atrod Google, to citē AI rīki, un lasītājs nonāk tavā profilā. Pārbaudītiem autoriem saite uz viņu mājaslapu rakstā ir pilnvērtīga.',
  ],
  [
    'Saliec saites uz savu profilu',
    'Ieliec saiti uz savu MentorMe.lv profilu Instagram un LinkedIn aprakstā un e-pasta parakstā. Tā cilvēki, kas tevi jau pazīst, var tevi ieteikt citiem ar vienu saiti.',
  ],
  [
    'Piedāvā īsu iepazīšanās sarunu',
    'Bezmaksas 15 līdz 20 minūšu saruna noņem lielāko šķērsli: bailes maksāt svešam cilvēkam. Pēc tās klients jau zina, vai jums sanāk sadarboties.',
  ],
  [
    'Sadarbojies ar citiem speciālistiem',
    'Koučs un psihologs, grāmatvedis un biznesa mentors, privātskolotājs un psihologs viens otram nodod klientus, kuriem vajag ko citu. Dalies ar kolēģiem un lūdz viņus ieteikt tevi.',
  ],
]

const FAQ: [string, string][] = [
  [
    'Cik maksā profils MentorMe.lv?',
    'Profils ir bez maksas. Mēs neņemam arī komisiju no tavām nodarbībām vai konsultācijām.',
  ],
  [
    'Kā klienti ar mani sazinās?',
    'Tieši. Klients redz tavus kontaktus (e-pastu, WhatsApp, Telegram, Instagram vai citu kanālu) un raksta tev pats. Kontaktus redz tikai reģistrēti lietotāji, tāpēc tie nenonāk pie surogātpasta sūtītājiem.',
  ],
  [
    'Kam der MentorMe.lv profils?',
    'Koučiem, mentoriem, privātskolotājiem, pasniedzējiem, meistariem un cilvēkiem ar dzīves pieredzi, kuri māca citus: individuāli, grupās, kursos, meistarklasēs vai retrītos.',
  ],
  [
    'Ko nozīmē pārbaudīts profils?',
    'Pārbaudītu profilu esam apskatījuši paši. Tam blakus ir atzīme, un saites uz tavu mājaslapu aprakstā un rakstos ir klikšķināmas un pilnvērtīgas.',
  ],
  [
    'Vai varu rakstīt rakstus MentorMe.lv blogā?',
    'Jā. Katrs ar profilu var rakstīt rakstus par savu jomu. Raksts ir redzams blogā, autora profilā un tēmu lapās, un tas ved lasītājus pie tevis.',
  ],
]

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/specialistiem'>): Promise<Metadata> {
  const { locale } = await params
  return {
    title: { absolute: TITLE },
    description: DESCRIPTION,
    alternates: { canonical: PATH },
    openGraph: {
      title: TITLE,
      description: DESCRIPTION,
      type: 'website',
      locale: ogLocale(locale),
      images: [{ url: `/${locale}/opengraph-image`, width: 1200, height: 630 }],
    },
  }
}

export default async function Page({ params }: PageProps<'/[locale]/specialistiem'>) {
  const { locale } = await params
  setRequestLocale(locale)

  const cards = await loadPublishedCards()
  const visible = cards.filter((c) => !c.is_background)
  const views = visible.reduce((sum, c) => sum + (c.profile_views ?? 0), 0)
  const pageUrl = `${SITE_URL}${PATH}`

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: H1,
      description: DESCRIPTION,
      url: pageUrl,
      inLanguage: 'lv',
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
      mainEntity: FAQ.map(([q, a]) => ({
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
          <li className="text-cream">Speciālistiem</li>
        </ol>
      </nav>

      <h1 className="rule-gold mt-6 font-display text-4xl text-balance sm:text-5xl">{H1}</h1>
      <p className="mt-5 leading-relaxed text-cream">
        <strong>Īsā atbilde:</strong> klienti tevi atrod tur, kur viņi meklē: Google, AI rīkos un pēc
        ieteikumiem. Tāpēc vajag skaidru jomu, redzamu cenu, atsauksmes un saites uz tavu profilu.
        MentorMe.lv profils to visu dod vienuviet, bez maksas un bez komisijas.
      </p>

      {visible.length > 0 && (
        <dl className="mt-10 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-hairline bg-surface p-6">
            <dt className="text-sm text-mist">Speciālisti MentorMe.lv</dt>
            <dd className="mt-1 font-display text-4xl">{visible.length}</dd>
          </div>
          <div className="rounded-2xl border border-hairline bg-surface p-6">
            <dt className="text-sm text-mist">Profilu skatījumi kopā</dt>
            <dd className="mt-1 font-display text-4xl">{views}</dd>
          </div>
        </dl>
      )}

      <section className="mt-14">
        <h2 className="font-display text-2xl">7 soļi, kā atrast pirmos klientus</h2>
        <ol className="mt-6 flex flex-col gap-6">
          {STEPS.map(([title, body], i) => (
            <li key={title}>
              <h3 className="font-medium">
                {i + 1}. {title}
              </h3>
              <p className="mt-1.5 leading-relaxed text-mist">{body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-mist">
          Ja nezini, cik prasīt, paskaties{' '}
          <Link prefetch={false} href="/cenas" className="text-gold hover:underline">
            kouču, mentoru un privātskolotāju cenas
          </Link>
          .
        </p>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl">Ko tev dod MentorMe.lv profils</h2>
        <ul className="mt-4 flex list-disc flex-col gap-2 pl-5 leading-relaxed text-mist">
          <li>
            <strong className="text-cream">Bez maksas un bez komisijas.</strong> Klients maksā tev
            tieši.
          </li>
          <li>
            <strong className="text-cream">Tēmu lapas Google.</strong> Tavs profils parādās lapās
            kā &quot;Dzīves koučs Rīgā un Latvijā&quot; vai &quot;Pārdošanas kursi un
            apmācības&quot;, kur klienti salīdzina un izvēlas.
          </li>
          <li>
            <strong className="text-cream">Raksti ar saiti uz tevi.</strong> Tavs raksts ved
            lasītājus uz tavu profilu, un pārbaudītiem autoriem arī uz tavu mājaslapu.
          </li>
          <li>
            <strong className="text-cream">Tiešs kontakts.</strong> Klients raksta tev e-pastā,
            WhatsApp, Telegram vai Instagram, bez starpnieka.
          </li>
          <li>
            <strong className="text-cream">Skatījumi.</strong> Tavā profilā redzams, cik reižu tas
            skatīts, un raksta lapā, cik reižu lasīts raksts.
          </li>
        </ul>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl">Biežāk uzdotie jautājumi</h2>
        <dl className="mt-6 flex flex-col gap-5">
          {FAQ.map(([q, a]) => (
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
            ['/blog/ka-uzrakstit-specialista-profilu', 'Kā uzrakstīt profilu, kas piesaista klientus'],
            ['/blog/ka-pardot-savas-zinasanas', 'Kā pārdot savas zināšanas: konsultācijas, privātstundas un kursi'],
            ['/blog/ka-noteikt-cenu-konsultacijam-privatstundam', 'Kā noteikt cenu konsultācijām un privātstundām'],
            ['/blog/ka-klut-par-koucu-latvija', 'Kā kļūt par kouču Latvijā'],
            ['/blog/ka-klut-par-mentoru', 'Kā kļūt par mentoru un dalīties ar pieredzi'],
            ['/blog/ka-noorganizet-retritu', 'Kā noorganizēt retrītu'],
            ['/blog/ka-novadit-meistarklasi', 'Kā novadīt meistarklasi'],
            ['/blog/ka-klut-par-privatskolotaju-pirmie-skoleni', 'Kā kļūt par privātskolotāju un atrast pirmos skolēnus'],
            ['/blog/ka-pacelt-cenas-nezaudejot-klientus', 'Kā pacelt cenas, nezaudējot klientus'],
            ['/blog/icf-sertifikacija-acc-pcc-mcc', 'ICF sertifikācija: ACC, PCC un MCC'],
            ['/blog/marketings-mazam-uznemumam-maza-budzeta', 'Mārketings ar nelielu budžetu: plāns 90 dienām'],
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
        <h2 className="font-display text-2xl">Izveido savu profilu</h2>
        <p className="mx-auto mt-3 max-w-xl text-mist">
          Aizņem apmēram 10 minūtes. Profilu vari labot jebkurā laikā, un to vari arī paslēpt vai
          noņemt.
        </p>
        <LinkButton href={REGISTER} className="mt-6 h-11 px-6">
          Izveidot profilu bez maksas
        </LinkButton>
      </section>
    </div>
  )
}
