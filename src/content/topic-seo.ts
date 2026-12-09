/**
 * Atslēgvārdu karte tēmu, nozaru un vietu lapām. Šeit latviski, angļu un
 * krievu karte ir topic-seo-en.ts un topic-seo-ru.ts.
 *
 * Šablons "Attiecības: mentori, kouči un kursi Latvijā" neatbilst tam, ko
 * cilvēki raksta Google. Meklē "attiecību koučs", "pārdošanas kursi",
 * "meditācijas nodarbības". Search Console (2026. gada decembris):
 * "biznesa mentors" 73. vietā, "pārdošanas apmācības" 92., "biznesa
 * koučings" 76. Konkurenti (Superprof, GetaPro) virsrakstā liek tieši
 * meklēto frāzi, pilsētu un "cenas".
 *
 * title: līdz ~46 rakstzīmēm, lai pietiek vietas " | MentorMe.lv".
 * h1: tas pats vai īsāks, bez zīmola.
 * description: teikums pēc speciālistu skaita; skaitli pievieno pats.
 *
 * Kas šeit nav, tam paliek vispārīgais šablons no messages/lv.json.
 */

import { TOPIC_SEO_EN } from './topic-seo-en.ts'
import { TOPIC_SEO_RU } from './topic-seo-ru.ts'

export type TopicSeo = {
  title: string
  h1: string
  /** Apraksta turpinājums pēc "N speciālisti: " */
  description: string
}

export const TOPIC_SEO: Record<string, TopicSeo> = {
  // Koučings
  'nozare/koucings': {
    title: 'Koučings un mentorings Latvijā',
    h1: 'Koučings un mentorings Latvijā',
    description: 'dzīves, biznesa, vadītāju un karjeras kouči un mentori Rīgā un attālināti. Redzama cena un sertifikācija, sazinies tieši, bez komisijas.',
  },
  'tema/kouc-dzive': {
    title: 'Dzīves koučs Rīgā un Latvijā: cenas un profili',
    h1: 'Dzīves koučs Rīgā un Latvijā',
    description: 'dzīves koučings mērķiem, pārmaiņām un pašizaugsmei. Sesijas klātienē Rīgā vai attālināti, redzama cena un sertifikācija. Sazinies tieši.',
  },
  'tema/kouc-bizness': {
    title: 'Biznesa koučs un biznesa koučings Latvijā',
    h1: 'Biznesa koučs un biznesa koučings',
    description: 'biznesa koučings uzņēmējiem un vadītājiem: stratēģija, izaugsme, komanda un lēmumi. Klātienē Rīgā vai attālināti, redzama cena.',
  },
  'tema/kouc-vadiba': {
    title: 'Vadītāju koučings un vadības koučs Latvijā',
    h1: 'Vadītāju koučings Latvijā',
    description: 'vadītāju koučings jauniem un pieredzējušiem vadītājiem: komanda, deleģēšana, sarunas un lēmumi. Redzama cena, sazinies tieši.',
  },
  'tema/attiecibas': {
    title: 'Attiecību koučs un pāru konsultācijas Latvijā',
    h1: 'Attiecību koučs un pāru konsultācijas',
    description: 'attiecību kouči un konsultanti pāriem un ģimenēm: komunikācija, krīzes un uzticēšanās. Klātienē vai attālināti, redzama cena.',
  },
  'tema/mental': {
    title: 'Mentālā veselība: atbalsts stresam un izdegšanai',
    h1: 'Atbalsts stresam, izdegšanai un mentālajai veselībai',
    description: 'kouči un speciālisti stresam, izdegšanai, pašvērtējumam un ieradumiem. Redzama izglītība un cena, konsultācijas klātienē vai online.',
  },
  'tema/garigs': {
    title: 'Garīgā izaugsme un pašizziņa: skolotāji un kouči',
    h1: 'Garīgā izaugsme un pašizziņa',
    description: 'skolotāji un kouči pašizziņai, meditācijai un garīgajai izaugsmei. Individuālas sesijas, grupas un retrīti Latvijā un online.',
  },
  'tema/vecaki': {
    title: 'Vecāku un ģimenes koučs Latvijā',
    h1: 'Vecāku un ģimenes koučs',
    description: 'atbalsts vecākiem un ģimenēm: audzināšana, attiecības ar bērniem un ģimenes pārmaiņas. Redzama cena, sazinies tieši.',
  },
  'tema/emocionala-inteligence': {
    title: 'Emocionālā inteliģence: kouči un treneri',
    h1: 'Emocionālās inteliģences kouči un treneri',
    description: 'emocionālās inteliģences treniņi un koučings: emociju vadība, empātija un saskarsme darbā un ģimenē.',
  },

  // Bizness un nauda
  'nozare/nauda': {
    title: 'Biznesa mentori, konsultanti un kursi Latvijā',
    h1: 'Bizness un finanses: mentori un konsultanti',
    description: 'biznesa mentori, finanšu, mārketinga un pārdošanas konsultanti uzņēmējiem. Redzama cena un pieredze, sazinies tieši.',
  },
  'tema/bizness': {
    title: 'Biznesa mentors Latvijā: uzņēmējiem un vadītājiem',
    h1: 'Biznesa mentors uzņēmējiem un vadītājiem',
    description: 'biznesa mentori ar pieredzi uzņēmējdarbībā, vadībā un izaugsmē. Konsultācijas klātienē Rīgā vai attālināti, redzama cena.',
  },
  'tema/uznemuma-sakums': {
    title: 'Kā sākt biznesu: mentori jaunajiem uzņēmējiem',
    h1: 'Mentori jaunajiem uzņēmējiem',
    description: 'mentori un konsultanti, kas palīdz sākt savu biznesu: ideja, uzņēmuma reģistrācija, cenas, pirmie klienti un nodokļi.',
  },
  'tema/marketings': {
    title: 'Mārketinga konsultants un mārketinga mentors',
    h1: 'Mārketinga konsultanti un mentori',
    description: 'mārketinga konsultanti un mentori mazajiem uzņēmumiem: stratēģija, reklāma, sociālie tīkli un klientu piesaiste.',
  },
  'tema/markeitngs-socialo-tiklu-marketings-maksas-reklamas': {
    title: 'Sociālo tīklu mārketings: kursi un konsultanti',
    h1: 'Sociālo tīklu mārketings un maksas reklāmas',
    description: 'sociālo tīklu mārketinga kursi un konsultācijas: Facebook, Instagram un TikTok reklāmas, saturs un klientu piesaiste.',
  },
  'tema/pardosana': {
    title: 'Pārdošanas kursi un apmācības: treneri Latvijā',
    h1: 'Pārdošanas kursi un pārdošanas apmācības',
    description: 'pārdošanas treneri un konsultanti: pārdošanas sarunas, klientu piesaiste un komandas apmācības uzņēmumiem.',
  },
  'tema/finanses': {
    title: 'Finanšu konsultants un finanšu mentors Latvijā',
    h1: 'Finanšu konsultanti un mentori',
    description: 'finanšu konsultanti uzņēmējiem un privātpersonām: naudas plūsma, budžets, investīcijas un finanšu plānošana.',
  },
  'tema/gramatvediba': {
    title: 'Grāmatvedības kursi un grāmatvedības konsultants',
    h1: 'Grāmatvedības kursi un konsultācijas',
    description: 'grāmatvedības kursi un konsultācijas mazajiem uzņēmumiem un pašnodarbinātajiem: nodokļi, uzskaite un atskaites.',
  },
  'tema/karjera': {
    title: 'Karjeras konsultants un karjeras koučs Latvijā',
    h1: 'Karjeras konsultants un karjeras koučs',
    description: 'karjeras konsultanti un kouči: profesijas maiņa, darba meklēšana, CV un darba intervijas. Redzama cena, sazinies tieši.',
  },
  'tema/projektu-un-procesu-vadiba': {
    title: 'Projektu vadība: mentori un konsultanti',
    h1: 'Projektu un procesu vadības mentori',
    description: 'projektu un procesu vadības mentori un konsultanti: plānošana, komandas darbs un procesu sakārtošana uzņēmumā.',
  },
  'tema/digitala-satura-veidosana-biznesam': {
    title: 'Satura veidošana biznesam: kursi un mentori',
    h1: 'Digitālā satura veidošana biznesam',
    description: 'kursi un mentori satura veidošanai: video, foto un teksti sociālajiem tīkliem un mājaslapai.',
  },

  // Tehnoloģijas
  'nozare/tehnologijas': {
    title: 'IT kursi, MI apmācības un tehnoloģiju mentori',
    h1: 'IT kursi, MI apmācības un tehnoloģiju mentori',
    description: 'programmēšanas, mākslīgā intelekta, mājaslapu un digitālo rīku pasniedzēji un konsultanti. Klātienē vai online.',
  },
  'tema/mi': {
    title: 'Mākslīgā intelekta apmācības un MI konsultanti',
    h1: 'Mākslīgā intelekta (MI) apmācības un konsultanti',
    description: 'MI apmācības darbiniekiem un uzņēmumiem: ChatGPT, Copilot, automatizācija un MI ieviešana ikdienas darbā.',
  },
  'tema/programmesana': {
    title: 'Programmēšanas kursi un privātstundas online',
    h1: 'Programmēšanas kursi un privātstundas',
    description: 'programmēšanas pasniedzēji un mentori iesācējiem un profesionāļiem. Privātstundas online vai klātienē, redzama cena.',
  },
  'tema/web': {
    title: 'Mājaslapu izstrāde: kursi un konsultanti',
    h1: 'Mājaslapu izstrāde: kursi un konsultanti',
    description: 'mājaslapu izstrādes pasniedzēji un konsultanti: WordPress, e-veikals, SEO un mājaslapa savam biznesam.',
  },
  'tema/automatizacijas-risinajumi': {
    title: 'Biznesa procesu automatizācija: konsultanti',
    h1: 'Biznesa procesu automatizācija',
    description: 'automatizācijas konsultanti uzņēmumiem: atkārtotu darbu automatizācija, MI rīki un procesu sakārtošana.',
  },
  'tema/m365': {
    title: 'Excel un Microsoft 365 apmācības',
    h1: 'Excel un Microsoft 365 apmācības',
    description: 'Excel, Word, Teams un Microsoft 365 apmācības darbiniekiem un individuāli. Klātienē vai online.',
  },
  'tema/digitalie-riki': {
    title: 'Digitālo rīku apmācības darbam',
    h1: 'Digitālo rīku apmācības darbam',
    description: 'apmācības Excel, Microsoft 365, Google rīkos un projektu vadības programmās darbiniekiem un uzņēmumiem.',
  },

  // Skola un valodas
  'nozare/skola': {
    title: 'Privātskolotāji un privātstundas Latvijā',
    h1: 'Privātskolotāji un privātstundas',
    description: 'privātskolotāji skolēniem un pieaugušajiem: sagatavošana eksāmeniem, mācīšanās prasmes un privātstundas klātienē vai online.',
  },
  'tema/macisanas-prasmes': {
    title: 'Mācīšanās prasmes: privātskolotāji skolēniem',
    h1: 'Mācīšanās prasmes skolēniem un studentiem',
    description: 'pasniedzēji, kas palīdz iemācīties mācīties: koncentrēšanās, plānošana un sagatavošanās eksāmeniem.',
  },
  'nozare/valodas': {
    title: 'Valodu privātskolotāji un sarunvalodas nodarbības',
    h1: 'Valodu privātskolotāji un sarunvaloda',
    description: 'valodu pasniedzēji: angļu, itāļu, korejiešu valoda un sarunvalodas prakse. Privātstundas klātienē vai online.',
  },
  'tema/val-angļu': {
    title: 'Angļu valodas privātskolotājs un privātstundas',
    h1: 'Angļu valodas privātskolotājs',
    description: 'angļu valodas privātstundas pieaugušajiem un skolēniem: sarunvaloda, darba angļu valoda un eksāmeni. Klātienē vai online.',
  },
  'tema/val-sarunvaloda': {
    title: 'Sarunvalodas nodarbības: runā brīvi svešvalodā',
    h1: 'Sarunvalodas nodarbības',
    description: 'sarunvalodas prakse ar pasniedzēju: pārvari bailes runāt un trenē valodu reālās sarunās. Online vai klātienē.',
  },

  // Garīgums un psiholoģija
  'nozare/garigums': {
    title: 'Garīgā izaugsme, meditācija un pašizziņa Latvijā',
    h1: 'Garīgā izaugsme un pašizziņa',
    description: 'meditācijas, elpošanas un pašizziņas prakšu vadītāji: individuālas sesijas, grupas un retrīti Latvijā un online.',
  },
  'tema/meditacija': {
    title: 'Meditācijas nodarbības un skolotāji Latvijā',
    h1: 'Meditācijas nodarbības un apzinātība',
    description: 'meditācijas un apzinātības (mindfulness) skolotāji iesācējiem un pieredzējušiem. Nodarbības klātienē Rīgā vai online.',
  },
  'tema/elposana': {
    title: 'Elpošanas prakses un elpošanas nodarbības',
    h1: 'Elpošanas prakses un nodarbības',
    description: 'elpošanas prakšu vadītāji: elpošanas vingrinājumi stresam, atjaunošanās un labsajūtai. Individuāli vai grupās.',
  },
  'tema/numerologija': {
    title: 'Numeroloģija un pašizziņas konsultācijas',
    h1: 'Numeroloģija un pašizziņas sistēmas',
    description: 'numeroloģijas un simbolisko pašizziņas sistēmu konsultanti: individuālas konsultācijas un kursi.',
  },
  'nozare/psihologija': {
    title: 'Psihologi un psihoterapeiti Latvijā',
    h1: 'Psihologi, psihoterapeiti un konsultanti',
    description: 'psihologi, psihoterapeiti un konsultanti: individuālas konsultācijas klātienē vai online. Redzama izglītība un cena.',
  },
  'tema/psihologs': {
    title: 'Psihologs Latvijā: konsultācijas klātienē un online',
    h1: 'Psihologa konsultācijas',
    description: 'psihologa konsultācijas klātienē vai online. Profilā redzama izglītība, pieeja un cena.',
  },
  'tema/psihoterapija': {
    title: 'Psihoterapeits Latvijā: psihoterapija un konsultācijas',
    h1: 'Psihoterapija un psihoterapeiti',
    description: 'psihoterapeiti individuālam un pāru darbam. Profilā redzama izglītība, pieeja un cena.',
  },

  // Pieredze, māksla, skaistums
  'nozare/pieredze': {
    title: 'Mentori, kas dalās savā dzīves pieredzē',
    h1: 'Dzīves pieredze: mentori, kas dalās pieredzē',
    description: 'cilvēki, kas dalās savā pieredzē: pārmaiņas, izdzīvošana, ceļojumi un dzīves pagrieziena punkti.',
  },
  'tema/parmainas': {
    title: 'Atbalsts dzīves pārmaiņās: kouči un mentori',
    h1: 'Atbalsts dzīves pārmaiņās',
    description: 'kouči un mentori dzīves pārmaiņu laikam: profesijas maiņa, šķiršanās, pārcelšanās un jauns sākums.',
  },
  'nozare/maksla': {
    title: 'Mākslas nodarbības un radošās meistarklases',
    h1: 'Mākslas nodarbības un radošās meistarklases',
    description: 'mākslas, zīmēšanas, glezniecības un video pasniedzēji: privātstundas, kursi un meistarklases.',
  },
  'tema/radosa': {
    title: 'Radošuma nodarbības un meistarklases Latvijā',
    h1: 'Radošuma nodarbības un meistarklases',
    description: 'radošuma pasniedzēji un meistari: nodarbības, kursi un meistarklases pieaugušajiem un bērniem.',
  },
  'tema/zimesana': {
    title: 'Zīmēšanas nodarbības un privātstundas',
    h1: 'Zīmēšanas nodarbības',
    description: 'zīmēšanas pasniedzēji iesācējiem un pieredzējušiem: privātstundas, kursi un meistarklases.',
  },
  'nozare/skaistums': {
    title: 'Skaistumkopšanas, friziera un grima kursi',
    h1: 'Skaistumkopšanas, friziera un grima kursi',
    description: 'skaistumkopšanas, kosmetoloģijas, friziera un grima meistari, kas māca: kursi, meistarklases un apmācības.',
  },
  'tema/skaistumkopsana': {
    title: 'Skaistumkopšanas kursi un meistarklases',
    h1: 'Skaistumkopšanas kursi un meistarklases',
    description: 'skaistumkopšanas meistari, kas māca: kursi iesācējiem, meistarklases un individuālas apmācības.',
  },
  'tema/kosmetologija': {
    title: 'Kosmetoloģijas kursi un apmācības Latvijā',
    h1: 'Kosmetoloģijas kursi un apmācības',
    description: 'kosmetoloģijas kursi un apmācības: procedūras, higiēna un darbs ar klientiem. Klātienē Latvijā.',
  },

  'nozare/sports': {
    title: 'Personīgie treneri un sporta treneri Latvijā',
    h1: 'Personīgie treneri un sporta treneri',
    description: 'personīgie treneri, skriešanas un cīņas mākslu treneri: individuāli un grupu treniņi klātienē un online.',
  },
  'tema/sports': {
    title: 'Fitnesa treneri: individuāli treniņi un grupas',
    h1: 'Fitnesa un sporta treneri',
    description: 'fitnesa un sporta treneri: individuāli treniņi, mazas grupas un treniņu plāni klātienē un online.',
  },

  // Vietas
  'vieta/riga': {
    title: 'Kouči, mentori un privātskolotāji Rīgā',
    h1: 'Kouči, mentori un privātskolotāji Rīgā',
    description: 'kouči, mentori, privātskolotāji un meistari Rīgā. Konsultācijas, privātstundas un kursi klātienē, redzama cena.',
  },
  'vieta/visa-latvija': {
    title: 'Kouči un mentori online visā Latvijā',
    h1: 'Kouči, mentori un pasniedzēji visā Latvijā',
    description: 'kouči, mentori un pasniedzēji, kas strādā visā Latvijā un attālināti. Konsultācijas un privātstundas online.',
  },
  'vieta/pieriga': {
    title: 'Kouči, mentori un pasniedzēji Pierīgā',
    h1: 'Kouči, mentori un pasniedzēji Pierīgā',
    description: 'kouči, mentori un pasniedzēji Pierīgā: konsultācijas, privātstundas un kursi klātienē un online.',
  },
}

/**
 * Speciālistu skaits ar pareizo formu valodā.
 * Latviski: 1, 21 speciālists; 2, 11 speciālisti.
 * Krieviski: 1, 21 специалист; 2-4 специалиста; 5-20, 11-14 специалистов.
 */
export function specialists(n: number, locale = 'lv'): string {
  const last = n % 10
  const lastTwo = n % 100
  if (locale === 'en') return `${n} ${n === 1 ? 'specialist' : 'specialists'}`
  if (locale === 'ru') {
    const form =
      last === 1 && lastTwo !== 11
        ? 'специалист'
        : last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)
          ? 'специалиста'
          : 'специалистов'
    return `${n} ${form}`
  }
  return `${n} ${last === 1 && lastTwo !== 11 ? 'speciālists' : 'speciālisti'}`
}

const SEO_BY_LOCALE: Record<string, Record<string, TopicSeo>> = {
  lv: TOPIC_SEO,
  en: TOPIC_SEO_EN,
  ru: TOPIC_SEO_RU,
}

export function topicSeo(
  kind: string,
  slug: string,
  locale: string
): TopicSeo | null {
  return SEO_BY_LOCALE[locale]?.[`${kind}/${slug}`] ?? null
}

/** Apraksts ar skaitu priekšā: "10 speciālisti: dzīves koučings..." */
export function topicSeoDescription(seo: TopicSeo, count: number, locale = 'lv'): string {
  return count > 0
    ? `${specialists(count, locale)}: ${seo.description}`
    : `${seo.description.charAt(0).toUpperCase()}${seo.description.slice(1)}`
}
