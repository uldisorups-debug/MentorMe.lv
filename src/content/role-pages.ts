import type { Role } from '@/lib/role-match'

/**
 * Lapas "Mentori Latvijā" un "Kouči Latvijā".
 *
 * Search Console (2026. gada novembris): pēc "mentori latvija" un
 * "kouči latvija" MentorMe.lv nebija pirmajās desmit lapās. Vietnē nebija
 * nevienas lapas, kuras virsraksts un H1 būtu tieši šie vārdi:
 * sākumlapa ir par visu, nozares lapa saucas "Koučings un mentorings".
 * Šīs divas lapas atbild tieši uz šo vaicājumu: saraksts ar visiem
 * attiecīgajiem profiliem, īss ceļvedis un jautājumi ar atbildēm.
 *
 * Teksts ir tikai latviski: tieši tā šos vārdus meklē.
 */

/** Latviešu skaitlis: 1, 21, 31 mentors; 2, 11, 27 mentori. */
function count(n: number, one: string, many: string): string {
  return `${n} ${n % 10 === 1 && n % 100 !== 11 ? one : many}`
}

export type RolePage = {
  path: string
  /** <title>, līdz ~60 rakstzīmēm */
  title: string
  description: (count: number) => string
  h1: string
  lead: (count: number) => string
  guideTitle: string
  guide: string[]
  /** Tēmas, pa kurām sadalīt: [slug, nosaukums] */
  topics: [string, string][]
  faq: [string, string][]
  posts: [string, string][]
  /** Otra lapa saitei "skaties arī" */
  other: { path: string; label: string }
  /** Valoda, kurā ir šie teksti */
  lang: string
  /** Virsraksti un saites, kas lapā nav tēmas teksts */
  labels: {
    faq: string
    posts: string
    byPlace: string
    seeAlso: string
    allProfiles: string
    ctaTitle: string
  }
}

const LABELS_LV: RolePage['labels'] = {
  faq: 'Biežāk uzdotie jautājumi',
  posts: 'Raksti',
  byPlace: 'Pēc vietas',
  seeAlso: 'Skaties arī:',
  allProfiles: 'visi profili',
  ctaTitle: 'Tev pieder zināšanas?',
}

export const ROLE_PAGES: Record<Role, RolePage> = {
  mentori: {
    path: '/mentori',
    title: 'Mentori Latvijā: biznesa, karjeras un dzīves mentori',
    description: (n) =>
      `${count(n, 'mentors', 'mentori')} Latvijā: biznesa mentori, karjeras un vadības mentori Rīgā un attālināti. Redzama cena un pieredze, sazinies tieši, bez komisijas.`,
    h1: 'Mentori Latvijā',
    lead: (n) =>
      `${count(n, 'mentors', 'mentori')}, kas dalās ar savu pieredzi biznesā, vadībā, karjerā un dzīvē. Katrā profilā redzama cena, pieredze un tas, vai mentors tiekas klātienē Rīgā vai citur Latvijā, vai attālināti. Raksti mentoram tieši, bez starpnieka un komisijas.`,
    guideTitle: 'Kā izvēlēties mentoru',
    guide: [
      'Mentors ir cilvēks, kurš jau ir nogājis ceļu, ko tu tikai sāc, un dalās ar to, kas viņam palīdzēja un ko viņš darītu citādi. Atšķirībā no kouča mentors dod padomu un stāsta par savu pieredzi.',
      'Labākais mentors ir tas, kurš pats ir izdarījis to, ko tu gribi izdarīt, un vēlams nesen. Ja sāc biznesu, meklē uzņēmēju no līdzīgas nozares. Ja gribi kļūt par vadītāju, meklē cilvēku, kurš vada komandu. Pirms sadarbības sarunā īsu iepazīšanos un pajautā par konkrētu pieredzi.',
      'Ar mentoru parasti tiekas reizi mēnesī vai pēc vajadzības. Starp sarunām tu dari, un nākamajā reizē pārrunājat, kas izdevās.',
    ],
    topics: [
      ['bizness', 'Bizness un vadība'],
      ['uznemuma-sakums', 'Sava uzņēmuma sākšana'],
      ['kouc-bizness', 'Biznesa koučings'],
      ['kouc-vadiba', 'Vadītāju koučings'],
      ['karjera', 'Karjera'],
      ['finanses', 'Finanses'],
      ['pardosana', 'Pārdošana'],
      ['marketings', 'Mārketings'],
    ],
    faq: [
      ['Kas ir mentors?', 'Mentors ir pieredzējis cilvēks, kurš dalās ar savām zināšanām un pieredzi un palīdz citam augt tajā pašā jomā: biznesā, karjerā, vadībā vai profesijā.'],
      ['Ar ko mentors atšķiras no kouča?', 'Mentors dod padomu un stāsta, ko darītu viņš. Koučs ar jautājumiem palīdz tev pašam atrast risinājumu. Ja tev trūkst pieredzes, meklē mentoru; ja zini, kas jādara, bet tas nenotiek, meklē kouču.'],
      ['Cik maksā mentors Latvijā?', 'MentorMe.lv profilos biznesa mentora konsultācija maksā no 29 eiro, visbiežāk ap 90 līdz 100 eiro. Daļa mentoru pirmo sarunu vai visu sadarbību piedāvā bez maksas.'],
      ['Kā atrast mentoru Rīgā?', 'Šajā lapā atlasi vietu "Rīga" vai skaties profilus, kuros norādīts darbs klātienē Rīgā. Daudzi mentori strādā arī attālināti visā Latvijā.'],
      ['Vai mentoru var atrast bez maksas?', 'Jā. Daļa mentoru dalās pieredzē bez maksas, un sākumlapā tos var atlasīt ar budžeta filtru "Bezmaksas".'],
    ],
    posts: [
      ['mentoru-programmas-latvija-bezmaksas-mentorings', 'Mentoru programmas Latvijā: bezmaksas un maksas'],
      ['ka-atrast-mentoru', 'Kā atrast mentoru: 7 soļi'],
      ['biznesa-mentors-vai-biznesa-koucs', 'Biznesa mentors vai biznesa koučs'],
      ['ka-sakt-biznesu-latvija-biznesa-mentors', 'Kā sākt biznesu Latvijā: 7 jautājumi biznesa mentoram'],
      ['mentoringa-programma-uznemuma', 'Mentoringa programma uzņēmumā'],
      ['ka-pacelt-cenas-nezaudejot-klientus', 'Kā pacelt cenas, nezaudējot klientus'],
      ['cik-maksa-koucs-mentors-latvija', 'Cik maksā koučs un mentors Latvijā'],
      ['ka-klut-par-mentoru', 'Kā kļūt par mentoru un dalīties ar pieredzi'],
      ['biznesa-plans-ka-uzrakstit', 'Biznesa plāns: kā to uzrakstīt'],
      ['pirmais-darbinieks-mazam-uznemumam', 'Pirmais darbinieks mazā uzņēmumā'],
      ['ka-prasit-algas-paaugstinajumu', 'Kā prasīt algas paaugstinājumu'],
    ],
    other: { path: '/kouci', label: 'Kouči Latvijā' },
    lang: 'lv',
    labels: LABELS_LV,
  },
  kouci: {
    path: '/kouci',
    title: 'Kouči Latvijā: dzīves, biznesa un vadītāju kouči',
    description: (n) =>
      `${count(n, 'koučs', 'kouči')} Latvijā: dzīves koučs, biznesa koučs, vadītāju un karjeras koučings Rīgā un attālināti. Sertificēti ICF kouči, redzama cena, bez komisijas.`,
    h1: 'Kouči Latvijā',
    lead: (n) =>
      `${count(n, 'koučs', 'kouči')}: dzīves, biznesa, vadītāju un karjeras koučings. Katrā profilā redzama cena, sertifikācija un tas, vai sesijas notiek klātienē Rīgā vai citur Latvijā, vai attālināti. Raksti koučam tieši, bez starpnieka un komisijas.`,
    guideTitle: 'Kā izvēlēties kouču',
    guide: [
      'Koučs ar jautājumiem palīdz tev pašam saprast, ko gribi, ieraudzīt iespējas un turēties pie lēmumiem. Koučs nedod gatavas atbildes un nestrādā ar pagātnes traumām: ar to nodarbojas psihologs.',
      'Vispirms izvēlies koučinga veidu. Dzīves koučings der, ja gribi skaidrību un pārmaiņas dzīvē; biznesa koučings uzņēmuma īpašniekam; vadītāju koučings tiem, kas vada cilvēkus; karjeras koučings, ja domā par darba maiņu.',
      'Pārbaudi kouča apmācību. Starptautiski atzītākā ir ICF sertifikācija ar līmeņiem ACC, PCC un MCC. Pirms sadarbības sarunā bezmaksas iepazīšanās sarunu: pēc tās parasti ir skaidrs, vai ar šo cilvēku vari runāt atklāti.',
    ],
    topics: [
      ['kouc-dzive', 'Dzīves koučings'],
      ['kouc-bizness', 'Biznesa koučings'],
      ['kouc-vadiba', 'Vadītāju koučings'],
      ['karjera', 'Karjera'],
      ['attiecibas', 'Attiecības'],
      ['mental', 'Mentālā veselība'],
      ['parmainas', 'Dzīves pārmaiņas'],
    ],
    faq: [
      ['Ko dara koučs?', 'Koučs ar jautājumiem palīdz tev pašam atrast risinājumu, formulēt mērķi un spert konkrētus soļus. Sadarbība parasti ilgst trīs līdz sešus mēnešus ar sesiju reizi divās nedēļās.'],
      ['Cik maksā koučs Latvijā?', 'MentorMe.lv profilos koučinga sesija maksā no 15 līdz 180 eiro, visbiežāk ap 50 eiro. Biznesa un vadītāju koučings parasti ir dārgāks par dzīves koučingu.'],
      ['Kā atrast sertificētu kouču?', 'Katrā profilā redzama kouča kvalifikācija, un sarakstu var atlasīt pēc sertifikācijas. ICF sertifikātu var pārbaudīt arī ICF publiskajā reģistrā.'],
      ['Vai koučings notiek attālināti?', 'Jā. Lielākā daļa kouču Latvijā strādā gan klātienē, gan tiešsaistē, un attālināta sesija ir tikpat efektīva.'],
      ['Ar ko koučs atšķiras no psihologa?', 'Koučs strādā ar mērķiem un nākotni, psihologs ar emocionālām grūtībām un to cēloņiem. Ja ir trauksme, depresija vai izdegšana, vispirms vajag psihologu.'],
    ],
    posts: [
      ['koucings-latvija-veidi', 'Koučings Latvijā: 5 veidi un kurš tev der'],
      ['koucs-kas-tas-ir-un-ka-izveleties-koucu', 'Koučs: kas tas ir un kā izvēlēties kouču'],
      ['dzives-koucs-ka-notiek-pirma-sesija', 'Dzīves koučs: kā notiek pirmā sesija'],
      ['icf-sertifikacija-acc-pcc-mcc', 'ICF sertifikācija: ACC, PCC un MCC'],
      ['jauns-vaditajs-vaditaju-koucings', 'Jauns vadītājs un vadītāju koučings'],
      ['ka-klut-par-koucu-latvija', 'Kā kļūt par kouču Latvijā'],
      ['konflikti-darba-ka-risinat', 'Konflikti darbā: kā tos risināt'],
      ['merku-izvirzisana-smart-merki', 'Mērķu izvirzīšana: SMART mērķi'],
      ['ka-atrast-savu-aicinajumu', 'Kā atrast savu aicinājumu'],
      ['attiecibu-krize-attiecibu-koucs-vai-paru-terapeits', 'Attiecību krīze: attiecību koučs vai pāru terapeits'],
      ['prokrastinacija-ka-beigt-atlikt-darbus', 'Prokrastinācija: kā beidzot sākt'],
      ['ka-celt-pasapzinu-un-pasvertejumu', 'Kā celt pašapziņu un pašvērtējumu'],
      ['ka-deleget-darbu-vaditajam', 'Kā deleģēt darbu: vadītājiem'],
      ['cik-maksa-koucs-mentors-latvija', 'Cik maksā koučs un mentors Latvijā'],
    ],
    other: { path: '/mentori', label: 'Mentori Latvijā' },
    lang: 'lv',
    labels: LABELS_LV,
  },
}

/** Tulkojumi angliski un krieviski. Kas šeit nav, tam rādās latviešu teksts. */
const ROLE_PAGES_EN: Partial<Record<Role, RolePage>> = {}
const ROLE_PAGES_RU: Partial<Record<Role, RolePage>> = {}

const ROLE_PAGES_BY_LOCALE: Record<string, Partial<Record<Role, RolePage>>> = {
  en: ROLE_PAGES_EN,
  ru: ROLE_PAGES_RU,
}

/** Lomas lapa izvēlētajā valodā vai latviski, ja tulkojuma nav. */
export function rolePage(role: Role, locale: string): RolePage {
  return ROLE_PAGES_BY_LOCALE[locale]?.[role] ?? ROLE_PAGES[role]
}

/** Valodas, kurās lomas lapa ir pieejama: sitemapam un hreflang. */
export function roleLocales(role: Role): string[] {
  return ['lv', ...Object.keys(ROLE_PAGES_BY_LOCALE).filter((l) => ROLE_PAGES_BY_LOCALE[l][role])]
}
