import type { PriceFacts } from '@/lib/price-stats'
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
 * Latviski meklē tieši šos vārdus. Angļu un krievu versija ir zemāk
 * (ROLE_PAGES_EN, ROLE_PAGES_RU), lai /en/mentori un /ru/kouci nebūtu
 * latviešu teksts ar tulkotu izvēlni.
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
  /** Divi teikumi lapas sākumā: kas tas ir un cik maksā (cenas no profiliem) */
  intro: (count: number, prices: PriceFacts) => string
  /** 5 jautājumi; cenas atbildē no pašu profiliem, ne izdomātas */
  faq: (prices: PriceFacts) => [string, string][]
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
    intro: (n, p) =>
      `Mentors ir pieredzējis cilvēks, kurš dalās ar savu pieredzi biznesā, karjerā vai dzīvē un palīdz tev neatkārtot viņa kļūdas. ${
        p
          ? `MentorMe.lv mentora konsultācija visbiežāk maksā ${p.range}, vidēji ${p.median} € par sesiju.`
          : 'Cena katram mentoram redzama profilā, un par to vienojies tieši ar viņu.'
      }`,
    faq: (p) => [
      ['Kas ir mentors?', 'Mentors ir pieredzējis cilvēks, kurš dalās ar savām zināšanām un pieredzi un palīdz citam augt tajā pašā jomā: biznesā, karjerā, vadībā vai profesijā. Atšķirībā no kouča mentors dod padomu un stāsta, ko darītu viņš.'],
      [
        'Cik maksā mentors Latvijā?',
        p
          ? `MentorMe.lv profilos mentora konsultācija visbiežāk maksā ${p.range}, vidēji ${p.median} € par sesiju. Cenu katrs mentors norāda profilā, un MentorMe.lv no tās neņem komisiju.`
          : 'Cenu katrs mentors norāda savā profilā, un par to vienojies tieši ar viņu. MentorMe.lv no cenas neņem komisiju.',
      ],
      ['Kā notiek pirmā tikšanās ar mentoru?', 'Pirmajā sarunā, parasti 30 līdz 60 minūtēs, tu izstāsti, kur esi tagad un ko gribi sasniegt, un mentors pastāsta par savu pieredzi. Jūs vienojaties, cik bieži tiksieties, visbiežāk reizi mēnesī, un ko tu izdarīsi līdz nākamajai reizei.'],
      ['Kā izvēlēties mentoru?', 'Izvēlies cilvēku, kurš pats nesen ir izdarījis to, ko gribi izdarīt tu, piemēram, uzņēmēju no līdzīgas nozares vai vadītāju ar savu komandu. Pirms sadarbības pajautā par konkrētiem rezultātiem un pārliecinies, ka viņa pieredze atbilst tavam mērķim.'],
      ['Vai ar mentoru var tikties tiešsaistē?', 'Jā. Profilā redzams, vai mentors tiekas klātienē Rīgā vai citur Latvijā, tiešsaistē vai abos veidos. Tiešsaistes saruna ir tikpat noderīga un ļauj izvēlēties mentoru no jebkuras pilsētas.'],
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
    intro: (n, p) =>
      `Koučs ar jautājumiem palīdz tev pašam atrast risinājumu, formulēt mērķi un spert konkrētus soļus dzīvē, biznesā vai karjerā. ${
        p
          ? `MentorMe.lv koučinga sesija visbiežāk maksā ${p.range}, vidēji ${p.median} €.`
          : 'Cena katram koučam redzama profilā, un par to vienojies tieši ar viņu.'
      }`,
    faq: (p) => [
      ['Ko dara koučs?', 'Koučs ar jautājumiem palīdz tev pašam atrast risinājumu, formulēt mērķi un spert konkrētus soļus. Ar trauksmi, depresiju vai izdegšanu strādā psihologs, nevis koučs.'],
      [
        'Cik maksā koučs Latvijā?',
        p
          ? `MentorMe.lv profilos koučinga sesija visbiežāk maksā ${p.range}, vidēji ${p.median} €. Biznesa un vadītāju koučings parasti ir dārgāks par dzīves koučingu.`
          : 'Cenu katrs koučs norāda savā profilā. Biznesa un vadītāju koučings parasti ir dārgāks par dzīves koučingu.',
      ],
      ['Kā notiek pirmā koučinga sesija?', 'Pirmā sesija, parasti 45 līdz 60 minūtes, ir iepazīšanās: koučs izjautā par tavu situāciju un mērķi, un jūs vienojaties par sadarbības ritmu, visbiežāk sesija reizi divās nedēļās trīs līdz sešus mēnešus. Daudzi kouči pirms tam piedāvā īsu iepazīšanās sarunu.'],
      ['Kā izvēlēties kouču?', 'Vispirms izvēlies koučinga veidu: dzīves, biznesa, vadītāju vai karjeras. Tad pārbaudi kvalifikāciju, piemēram, ICF sertifikātu (ACC, PCC vai MCC), un pēc iepazīšanās sarunas izvērtē, vai ar šo cilvēku vari runāt atklāti.'],
      ['Vai koučings notiek tiešsaistē?', 'Jā. Lielākā daļa kouču Latvijā strādā gan klātienē, gan tiešsaistē, un tiešsaistes sesija ir tikpat efektīva. Profilā redzams, kā strādā konkrētais koučs.'],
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

/** Angļu skaitlis: 1 mentor; 2 mentors. */
function countEn(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`
}

/** Krievu skaitlis: 1, 21 ментор; 2-4 ментора; 5-20 менторов. */
function countRu(n: number, one: string, few: string, many: string): string {
  const last = n % 10
  const lastTwo = n % 100
  const form =
    last === 1 && lastTwo !== 11
      ? one
      : last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)
        ? few
        : many
  return `${n} ${form}`
}

const LABELS_EN: RolePage['labels'] = {
  faq: 'Frequently asked questions',
  posts: 'Articles',
  byPlace: 'By location',
  seeAlso: 'See also:',
  allProfiles: 'all profiles',
  ctaTitle: 'Do you have knowledge to share?',
}

const LABELS_RU: RolePage['labels'] = {
  faq: 'Часто задаваемые вопросы',
  posts: 'Статьи',
  byPlace: 'По месту',
  seeAlso: 'Смотрите также:',
  allProfiles: 'все профили',
  ctaTitle: 'У вас есть знания?',
}

/** Tulkojumi angliski un krieviski. Kas šeit nav, tam rādās latviešu teksts. */
const ROLE_PAGES_EN: Partial<Record<Role, RolePage>> = {
  mentori: {
    path: '/mentori',
    title: 'Mentors in Latvia: business, career and life mentors',
    description: (n) =>
      `${countEn(n, 'mentor', 'mentors')} in Latvia: business mentors, career and leadership mentors in Riga and online. See prices and experience, contact directly, no commission.`,
    h1: 'Mentors in Latvia',
    lead: (n) =>
      `${countEn(n, 'mentor', 'mentors')} who share their experience in business, leadership, careers and life. Each profile shows the price, experience and whether the mentor meets in person in Riga or elsewhere in Latvia, or online. Write to a mentor directly, with no middleman and no commission.`,
    guideTitle: 'How to choose a mentor',
    guide: [
      'A mentor is someone who has already walked the path you are only starting on and shares what helped them and what they would do differently. Unlike a coach, a mentor gives advice and talks about their own experience.',
      'The best mentor is someone who has done what you want to do, ideally recently. If you are starting a business, look for an entrepreneur from a similar industry. If you want to become a manager, look for someone who leads a team. Before working together, arrange a short introduction and ask about their specific experience.',
      'People usually meet a mentor once a month or as needed. Between conversations you act, and next time you discuss what worked.',
    ],
    topics: [
      ['bizness', 'Business and leadership'],
      ['uznemuma-sakums', 'Starting a business'],
      ['kouc-bizness', 'Business coaching'],
      ['kouc-vadiba', 'Executive coaching'],
      ['karjera', 'Career'],
      ['finanses', 'Finance'],
      ['pardosana', 'Sales'],
      ['marketings', 'Marketing'],
    ],
    intro: (n, p) =>
      `A mentor is an experienced person who shares their experience in business, career or life and helps you avoid their mistakes. ${
        p
          ? `On MentorMe.lv a mentoring session most often costs ${p.range}, ${p.median} € on average.`
          : 'Every mentor shows their price in their profile, and you agree on it directly with them.'
      }`,
    faq: (p) => [
      ['What is a mentor?', 'A mentor is an experienced person who shares their knowledge and experience and helps someone else grow in the same field: business, career, leadership or a profession. Unlike a coach, a mentor gives advice and tells you what they would do.'],
      [
        'How much does a mentor cost in Latvia?',
        p
          ? `In MentorMe.lv profiles a mentoring session most often costs ${p.range}, ${p.median} € on average. Each mentor states their price in their profile, and MentorMe.lv takes no commission.`
          : 'Each mentor states their price in their profile, and you agree on it directly with them. MentorMe.lv takes no commission.',
      ],
      ['How does the first meeting with a mentor work?', 'In the first conversation, usually 30 to 60 minutes, you explain where you are now and what you want to achieve, and the mentor shares their experience. You agree how often to meet, most often once a month, and what you will do before the next meeting.'],
      ['How do I choose a mentor?', 'Choose someone who has recently done what you want to do, for example an entrepreneur from a similar industry or a manager who leads a team. Before you start, ask about specific results and make sure their experience matches your goal.'],
      ['Can I meet a mentor online?', 'Yes. The profile shows whether the mentor meets in person in Riga or elsewhere in Latvia, online or both. An online conversation is just as useful and lets you choose a mentor from any city.'],
    ],
    posts: [
      ['mentoru-programmas-latvija-bezmaksas-mentorings', 'Mentoring programmes in Latvia: free and paid'],
      ['ka-atrast-mentoru', 'How to find a mentor: 7 steps'],
      ['biznesa-mentors-vai-biznesa-koucs', 'Business mentor or business coach'],
      ['ka-sakt-biznesu-latvija-biznesa-mentors', 'How to start a business in Latvia: 7 questions for a business mentor'],
      ['mentoringa-programma-uznemuma', 'A mentoring programme in your company'],
      ['ka-pacelt-cenas-nezaudejot-klientus', 'How to raise prices without losing clients'],
      ['cik-maksa-koucs-mentors-latvija', 'How much a coach or mentor costs in Latvia'],
      ['ka-klut-par-mentoru', 'How to become a mentor and share your experience'],
      ['biznesa-plans-ka-uzrakstit', 'Business plan: how to write one'],
      ['pirmais-darbinieks-mazam-uznemumam', 'Your first employee in a small business'],
      ['ka-prasit-algas-paaugstinajumu', 'How to ask for a pay rise'],
    ],
    other: { path: '/kouci', label: 'Coaches in Latvia' },
    lang: 'en',
    labels: LABELS_EN,
  },
  kouci: {
    path: '/kouci',
    title: 'Coaches in Latvia: life, business and executive coaches',
    description: (n) =>
      `${countEn(n, 'coach', 'coaches')} in Latvia: life coaching, business coaching, executive and career coaching in Riga and online. ICF-certified coaches, prices shown, no commission.`,
    h1: 'Coaches in Latvia',
    lead: (n) =>
      `${countEn(n, 'coach', 'coaches')}: life, business, executive and career coaching. Each profile shows the price, certification and whether sessions take place in person in Riga or elsewhere in Latvia, or online. Write to a coach directly, with no middleman and no commission.`,
    guideTitle: 'How to choose a coach',
    guide: [
      'A coach uses questions to help you understand what you want, see your options and stick to your decisions. A coach does not hand out ready-made answers and does not work with past trauma: that is a psychologist’s job.',
      'First choose the type of coaching. Life coaching suits you if you want clarity and change in your life; business coaching is for business owners; executive coaching is for people who lead others; career coaching is for when you are thinking about changing jobs.',
      'Check the coach’s training. The most widely recognised internationally is ICF certification, with the levels ACC, PCC and MCC. Before working together, book a free introductory call: afterwards it is usually clear whether you can talk openly with this person.',
    ],
    topics: [
      ['kouc-dzive', 'Life coaching'],
      ['kouc-bizness', 'Business coaching'],
      ['kouc-vadiba', 'Executive coaching'],
      ['karjera', 'Career'],
      ['attiecibas', 'Relationships'],
      ['mental', 'Mental health'],
      ['parmainas', 'Life changes'],
    ],
    intro: (n, p) =>
      `A coach uses questions to help you find your own solution, set a goal and take concrete steps in life, business or your career. ${
        p
          ? `On MentorMe.lv a coaching session most often costs ${p.range}, ${p.median} € on average.`
          : 'Every coach shows their price in their profile, and you agree on it directly with them.'
      }`,
    faq: (p) => [
      ['What does a coach do?', 'A coach uses questions to help you find your own solution, set a goal and take concrete steps. Anxiety, depression or burnout are for a psychologist, not a coach.'],
      [
        'How much does a coach cost in Latvia?',
        p
          ? `In MentorMe.lv profiles a coaching session most often costs ${p.range}, ${p.median} € on average. Business and executive coaching usually costs more than life coaching.`
          : 'Each coach states their price in their profile. Business and executive coaching usually costs more than life coaching.',
      ],
      ['How does the first coaching session work?', 'The first session, usually 45 to 60 minutes, is an introduction: the coach asks about your situation and goal, and you agree on a rhythm, most often a session every two weeks for three to six months. Many coaches offer a short introductory call first.'],
      ['How do I choose a coach?', 'First choose the type of coaching: life, business, executive or career. Then check qualifications such as an ICF certificate (ACC, PCC or MCC), and after the introductory call decide whether you can speak openly with this person.'],
      ['Does coaching take place online?', 'Yes. Most coaches in Latvia work both in person and online, and an online session is just as effective. The profile shows how each coach works.'],
    ],
    posts: [
      ['koucings-latvija-veidi', 'Coaching in Latvia: 5 types and which one suits you'],
      ['koucs-kas-tas-ir-un-ka-izveleties-koucu', 'What is a coach and how to choose one'],
      ['dzives-koucs-ka-notiek-pirma-sesija', 'Life coach: what happens in the first session'],
      ['icf-sertifikacija-acc-pcc-mcc', 'ICF certification: ACC, PCC and MCC'],
      ['jauns-vaditajs-vaditaju-koucings', 'New managers and executive coaching'],
      ['ka-klut-par-koucu-latvija', 'How to become a coach in Latvia'],
      ['konflikti-darba-ka-risinat', 'Conflict at work: how to resolve it'],
      ['merku-izvirzisana-smart-merki', 'Goal setting: SMART goals'],
      ['ka-atrast-savu-aicinajumu', 'How to find your calling'],
      ['attiecibu-krize-attiecibu-koucs-vai-paru-terapeits', 'Relationship crisis: relationship coach or couples therapist'],
      ['prokrastinacija-ka-beigt-atlikt-darbus', 'Procrastination: how to finally start'],
      ['ka-celt-pasapzinu-un-pasvertejumu', 'How to build self-confidence and self-esteem'],
      ['ka-deleget-darbu-vaditajam', 'How to delegate work: for managers'],
      ['cik-maksa-koucs-mentors-latvija', 'How much a coach or mentor costs in Latvia'],
    ],
    other: { path: '/mentori', label: 'Mentors in Latvia' },
    lang: 'en',
    labels: LABELS_EN,
  },
}

const ROLE_PAGES_RU: Partial<Record<Role, RolePage>> = {
  mentori: {
    path: '/mentori',
    title: 'Менторы в Латвии: бизнес, карьера и жизнь',
    description: (n) =>
      `${countRu(n, 'ментор', 'ментора', 'менторов')} в Латвии: бизнес-менторы, менторы по карьере и управлению в Риге и онлайн. Видны цена и опыт, связь напрямую, без комиссии.`,
    h1: 'Менторы в Латвии',
    lead: (n) =>
      `${countRu(n, 'ментор', 'ментора', 'менторов')}, которые делятся своим опытом в бизнесе, управлении, карьере и жизни. В каждом профиле видны цена, опыт и то, встречается ли ментор очно в Риге или в другом месте Латвии либо онлайн. Пишите ментору напрямую, без посредника и комиссии.`,
    guideTitle: 'Как выбрать ментора',
    guide: [
      'Ментор является человеком, который уже прошёл путь, который вы только начинаете, и делится тем, что ему помогло и что он сделал бы иначе. В отличие от коуча, ментор даёт советы и рассказывает о своём опыте.',
      'Лучший ментор тот, кто сам сделал то, что хотите сделать вы, и желательно недавно. Если вы начинаете бизнес, ищите предпринимателя из похожей отрасли. Если хотите стать руководителем, ищите человека, который руководит командой. Перед сотрудничеством договоритесь о коротком знакомстве и спросите о конкретном опыте.',
      'С ментором обычно встречаются раз в месяц или по необходимости. Между разговорами вы действуете, а в следующий раз обсуждаете, что получилось.',
    ],
    topics: [
      ['bizness', 'Бизнес и управление'],
      ['uznemuma-sakums', 'Открытие бизнеса'],
      ['kouc-bizness', 'Бизнес-коучинг'],
      ['kouc-vadiba', 'Коучинг руководителей'],
      ['karjera', 'Карьера'],
      ['finanses', 'Финансы'],
      ['pardosana', 'Продажи'],
      ['marketings', 'Маркетинг'],
    ],
    intro: (n, p) =>
      `Ментор является опытным человеком, который делится своим опытом в бизнесе, карьере или жизни и помогает вам не повторять его ошибок. ${
        p
          ? `На MentorMe.lv консультация ментора чаще всего стоит ${p.range}, в среднем ${p.median} € за сессию.`
          : 'Цена каждого ментора указана в профиле, а договариваетесь вы с ним напрямую.'
      }`,
    faq: (p) => [
      ['Кто такой ментор?', 'Ментор является опытным человеком, который делится знаниями и опытом и помогает другому расти в той же сфере: бизнесе, карьере, управлении или профессии. В отличие от коуча, ментор даёт совет и рассказывает, что сделал бы он.'],
      [
        'Сколько стоит ментор в Латвии?',
        p
          ? `В профилях MentorMe.lv консультация ментора чаще всего стоит ${p.range}, в среднем ${p.median} € за сессию. Цену каждый ментор указывает в профиле, а MentorMe.lv не берёт комиссию.`
          : 'Цену каждый ментор указывает в профиле, и вы договариваетесь с ним напрямую. MentorMe.lv не берёт комиссию.',
      ],
      ['Как проходит первая встреча с ментором?', 'На первой встрече, обычно 30-60 минут, вы рассказываете, где находитесь сейчас и чего хотите достичь, а ментор делится своим опытом. Вы договариваетесь, как часто встречаться, чаще всего раз в месяц, и что сделаете до следующей встречи.'],
      ['Как выбрать ментора?', 'Выбирайте человека, который сам недавно сделал то, что хотите сделать вы, например предпринимателя из похожей отрасли или руководителя со своей командой. Перед сотрудничеством спросите о конкретных результатах.'],
      ['Можно ли встречаться с ментором онлайн?', 'Да. В профиле видно, встречается ли ментор очно в Риге или другом городе Латвии, онлайн или в обоих форматах. Онлайн-разговор так же полезен и позволяет выбрать ментора из любого города.'],
    ],
    posts: [
      ['mentoru-programmas-latvija-bezmaksas-mentorings', 'Программы менторства в Латвии: бесплатные и платные'],
      ['ka-atrast-mentoru', 'Как найти ментора: 7 шагов'],
      ['biznesa-mentors-vai-biznesa-koucs', 'Бизнес-ментор или бизнес-коуч'],
      ['ka-sakt-biznesu-latvija-biznesa-mentors', 'Как начать бизнес в Латвии: 7 вопросов бизнес-ментору'],
      ['mentoringa-programma-uznemuma', 'Программа менторства на предприятии'],
      ['ka-pacelt-cenas-nezaudejot-klientus', 'Как поднять цены, не потеряв клиентов'],
      ['cik-maksa-koucs-mentors-latvija', 'Сколько стоит коуч и ментор в Латвии'],
      ['ka-klut-par-mentoru', 'Как стать ментором и делиться опытом'],
      ['biznesa-plans-ka-uzrakstit', 'Бизнес-план: как его написать'],
      ['pirmais-darbinieks-mazam-uznemumam', 'Первый сотрудник в малом бизнесе'],
      ['ka-prasit-algas-paaugstinajumu', 'Как попросить повышения зарплаты'],
    ],
    other: { path: '/kouci', label: 'Коучи в Латвии' },
    lang: 'ru',
    labels: LABELS_RU,
  },
  kouci: {
    path: '/kouci',
    title: 'Коучи в Латвии: лайф-коучи, бизнес-коучи',
    description: (n) =>
      `${countRu(n, 'коуч', 'коуча', 'коучей')} в Латвии: лайф-коучинг, бизнес-коучинг, коучинг руководителей и карьерный коучинг в Риге и онлайн. Сертифицированные коучи ICF, видна цена, без комиссии.`,
    h1: 'Коучи в Латвии',
    lead: (n) =>
      `${countRu(n, 'коуч', 'коуча', 'коучей')}: лайф-коучинг, бизнес-коучинг, коучинг руководителей и карьерный коучинг. В каждом профиле видны цена, сертификация и то, проходят ли сессии очно в Риге или в другом месте Латвии либо онлайн. Пишите коучу напрямую, без посредника и комиссии.`,
    guideTitle: 'Как выбрать коуча',
    guide: [
      'Коуч с помощью вопросов помогает вам самому понять, чего вы хотите, увидеть возможности и придерживаться решений. Коуч не даёт готовых ответов и не работает с травмами прошлого: этим занимается психолог.',
      'Сначала выберите вид коучинга. Лайф-коучинг подходит, если вы хотите ясности и перемен в жизни; бизнес-коучинг для владельца предприятия; коучинг руководителей для тех, кто руководит людьми; карьерный коучинг, если вы думаете о смене работы.',
      'Проверьте подготовку коуча. Самой признанной в мире считается сертификация ICF с уровнями ACC, PCC и MCC. Перед сотрудничеством договоритесь о бесплатном ознакомительном разговоре: после него обычно ясно, можете ли вы говорить с этим человеком откровенно.',
    ],
    topics: [
      ['kouc-dzive', 'Лайф-коучинг'],
      ['kouc-bizness', 'Бизнес-коучинг'],
      ['kouc-vadiba', 'Коучинг руководителей'],
      ['karjera', 'Карьера'],
      ['attiecibas', 'Отношения'],
      ['mental', 'Ментальное здоровье'],
      ['parmainas', 'Жизненные перемены'],
    ],
    intro: (n, p) =>
      `Коуч с помощью вопросов помогает вам самим найти решение, сформулировать цель и сделать конкретные шаги в жизни, бизнесе или карьере. ${
        p
          ? `На MentorMe.lv коучинговая сессия чаще всего стоит ${p.range}, в среднем ${p.median} €.`
          : 'Цена каждого коуча указана в профиле, а договариваетесь вы с ним напрямую.'
      }`,
    faq: (p) => [
      ['Чем занимается коуч?', 'Коуч с помощью вопросов помогает вам самим найти решение, сформулировать цель и сделать конкретные шаги. С тревогой, депрессией или выгоранием работает психолог, а не коуч.'],
      [
        'Сколько стоит коуч в Латвии?',
        p
          ? `В профилях MentorMe.lv коучинговая сессия чаще всего стоит ${p.range}, в среднем ${p.median} €. Бизнес-коучинг и коучинг руководителей обычно дороже лайф-коучинга.`
          : 'Цену каждый коуч указывает в профиле. Бизнес-коучинг и коучинг руководителей обычно дороже лайф-коучинга.',
      ],
      ['Как проходит первая коучинговая сессия?', 'Первая сессия, обычно 45-60 минут, является знакомством: коуч расспрашивает о вашей ситуации и цели, и вы договариваетесь о ритме, чаще всего сессия раз в две недели в течение трёх-шести месяцев. Многие коучи сначала предлагают короткий ознакомительный разговор.'],
      ['Как выбрать коуча?', 'Сначала выберите вид коучинга: лайф, бизнес, для руководителей или карьерный. Затем проверьте квалификацию, например сертификат ICF (ACC, PCC или MCC), и после ознакомительного разговора решите, можете ли вы говорить с этим человеком открыто.'],
      ['Проходит ли коучинг онлайн?', 'Да. Большинство коучей в Латвии работают и очно, и онлайн, а онлайн-сессия так же эффективна. В профиле видно, как работает конкретный коуч.'],
    ],
    posts: [
      ['koucings-latvija-veidi', 'Коучинг в Латвии: 5 видов и какой подходит вам'],
      ['koucs-kas-tas-ir-un-ka-izveleties-koucu', 'Коуч: кто это и как выбрать коуча'],
      ['dzives-koucs-ka-notiek-pirma-sesija', 'Лайф-коуч: как проходит первая сессия'],
      ['icf-sertifikacija-acc-pcc-mcc', 'Сертификация ICF: ACC, PCC и MCC'],
      ['jauns-vaditajs-vaditaju-koucings', 'Новый руководитель и коучинг руководителей'],
      ['ka-klut-par-koucu-latvija', 'Как стать коучем в Латвии'],
      ['konflikti-darba-ka-risinat', 'Конфликты на работе: как их решать'],
      ['merku-izvirzisana-smart-merki', 'Постановка целей: цели SMART'],
      ['ka-atrast-savu-aicinajumu', 'Как найти своё призвание'],
      ['attiecibu-krize-attiecibu-koucs-vai-paru-terapeits', 'Кризис в отношениях: коуч по отношениям или семейный терапевт'],
      ['prokrastinacija-ka-beigt-atlikt-darbus', 'Прокрастинация: как наконец начать'],
      ['ka-celt-pasapzinu-un-pasvertejumu', 'Как повысить уверенность в себе и самооценку'],
      ['ka-deleget-darbu-vaditajam', 'Как делегировать работу: для руководителей'],
      ['cik-maksa-koucs-mentors-latvija', 'Сколько стоит коуч и ментор в Латвии'],
    ],
    other: { path: '/mentori', label: 'Менторы в Латвии' },
    lang: 'ru',
    labels: LABELS_RU,
  },
}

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
