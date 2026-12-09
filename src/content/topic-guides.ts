/**
 * Unikāls teksts tēmu, nozaru un vietu lapām.
 *
 * Bez tā visas ~70 tēmu lapas atšķīrās tikai ar vienu vārdu virsrakstā
 * un trim kartītēm. Search Console (2026. gada novembris): "biznesa
 * koučings" 76. vietā, "pārdošanas kursi" 90. vietā. Google tādu lapu
 * redz kā saraksta šablonu, nevis atbildi uz jautājumu.
 *
 * Teksts ir tikai latviski: pēc šiem vārdiem meklē latviski, un tulkots
 * šablons angļu un krievu lapām neko nedotu. Atslēga ir "veids/slug".
 */

import { TOPIC_GUIDES_EN } from './topic-guides-en.ts'
import { TOPIC_GUIDES_RU } from './topic-guides-ru.ts'

export type TopicGuide = {
  title: string
  body: string[]
  faq: [string, string][]
  /** Saistītie raksti: [slug, virsraksts] */
  posts?: [string, string][]
}

const KOUCS_RAKSTS: [string, string] = [
  'koucs-kas-tas-ir-un-ka-izveleties-koucu',
  'Kas ir koučs un kā izvēlēties kouču Latvijā',
]
const CENAS_KOUCS: [string, string] = [
  'cik-maksa-koucs-mentors-latvija',
  'Cik maksā koučs un mentors Latvijā',
]
const CENAS_STUNDAS: [string, string] = [
  'cik-maksa-privatstundas-riga-latvija',
  'Cik maksā privātstundas Rīgā un Latvijā',
]

export const TOPIC_GUIDES: Record<string, TopicGuide> = {
  'nozare/koucings': {
    title: 'Kā izvēlēties kouču vai mentoru',
    body: [
      'Koučs ar jautājumiem palīdz tev pašam nonākt līdz lēmumam un pie tā turēties. Mentors dalās ar savu pieredzi un pasaka, ko viņš darītu tavā vietā. Ja zini, kurp gribi nonākt, bet nezini kā, meklē mentoru. Ja nezini, ko īsti gribi, sāc ar kouču.',
      'Šajā lapā ir biznesa, vadītāju un dzīves kouči, kā arī mentori ar pieredzi savā nozarē. Katrā profilā redzama cena, pilsēta, sertifikācija un tas, vai sesijas notiek klātienē vai attālināti. Lielākā daļa piedāvā īsu iepazīšanās sarunu, pirms vienojaties par sadarbību.',
    ],
    faq: [
      ['Cik maksā koučinga sesija Latvijā?', 'MentorMe.lv profilos koučinga sesija maksā no 15 līdz 180 eiro, visbiežāk ap 50 eiro. Cena atkarīga no kouča sertifikācijas, specializācijas un sesijas garuma.'],
      ['Vai koučam jābūt sertificētam?', 'Likums to neprasa. ICF vai līdzīga sertifikācija parāda, ka koučs ir mācījies un nostrādājis noteiktu stundu skaitu. Sarakstā sertificētos koučus var atlasīt ar filtru.'],
      ['Cik sesiju vajag?', 'Konkrētam mērķim parasti pietiek ar sešām līdz divpadsmit sesijām, vienu reizi divās nedēļās.'],
    ],
    posts: [['jauns-vaditajs-vaditaju-koucings', 'Jauns vadītājs un vadītāju koučings'], KOUCS_RAKSTS, CENAS_KOUCS, ['ka-atrast-mentoru', 'Kā atrast mentoru: 7 soļi'], ['ka-klut-par-koucu-latvija', 'Kā kļūt par kouču Latvijā'], ['merku-izvirzisana-smart-merki', 'Mērķu izvirzīšana: SMART mērķi']],
  },
  'tema/kouc-bizness': {
    title: 'Kad uzņēmējam noder biznesa koučs',
    body: [
      'Biznesa koučings ir regulāras sarunas ar cilvēku, kurš palīdz uzņēmuma īpašniekam vai vadītājam ieraudzīt, kur uzņēmums zaudē laiku un naudu, un nolemt, ko mainīt. Koučs nevada uzņēmumu tavā vietā. Viņš uzdod jautājumus, kurus pats sev neuzdod, un nākamajā reizē pajautā, kas ir izdarīts.',
      'Pie biznesa kouča visbiežāk nāk trīs situācijās: uzņēmums aug ātrāk, nekā īpašnieks paspēj, peļņa stāv uz vietas, vai vadītājs dara visu pats un netiek līdz stratēģijai. Ja vajag konkrētu padomu no cilvēka, kurš tavu nozari pazīst, meklē biznesa mentoru.',
    ],
    faq: [
      ['Cik maksā biznesa koučs?', 'MentorMe.lv profilos biznesa koučinga sesija visbiežāk maksā no 50 līdz 180 eiro. Programmām uzņēmumiem cenu nosaka individuāli.'],
      ['Ar ko biznesa koučs atšķiras no konsultanta?', 'Konsultants izpēta situāciju un iedod gatavu risinājumu. Koučs palīdz tev pašam to atrast un ieviest, tāpēc rezultāts paliek arī pēc sadarbības beigām.'],
      ['Vai biznesa koučings notiek attālināti?', 'Jā, lielākā daļa kouču strādā gan klātienē, gan tiešsaistē. Formāts ir redzams katrā profilā.'],
    ],
    posts: [CENAS_KOUCS, ['ka-sakt-biznesu-latvija-biznesa-mentors', '7 jautājumi biznesa mentoram'], KOUCS_RAKSTS, ['ka-pacelt-cenas-nezaudejot-klientus', 'Kā pacelt cenas, nezaudējot klientus']],
  },
  'tema/kouc-vadiba': {
    title: 'Vadītāju koučings: kam tas domāts',
    body: [
      'Vadītāju koučings ir domāts cilvēkiem, kuri vada komandu un kuru lēmumi ietekmē citus: uzņēmumu vadītājiem, nodaļu vadītājiem un tiem, kas tikko kļuvuši par vadītājiem. Sarunās strādā ar deleģēšanu, sarežģītām sarunām ar darbiniekiem, prioritātēm un paša vadītāja slodzi.',
      'Bieži to apmaksā darba devējs, un tad sadarbības sākumā vienojas par mērķiem trīs pusēm: vadītājs, viņa vadītājs un koučs. Sesiju saturs paliek konfidenciāls.',
    ],
    faq: [
      ['Cik ilgi notiek vadītāju koučings?', 'Parasti no trim līdz sešiem mēnešiem, ar sesiju reizi divās vai trijās nedēļās.'],
      ['Vai jaunam vadītājam vajag kouču?', 'Pirmais gads vadītāja amatā ir brīdis, kad koučs dod visvairāk: jāiemācās vadīt bijušos kolēģus un pārstāt darīt visu pašam.'],
      ['Kā izvēlēties vadītāju kouču?', 'Skaties, vai koučam ir pieredze ar vadītājiem tavā līmenī, un sarunā iepazīšanās sarunu. Pēc 20 minūtēm parasti ir skaidrs, vai ar šo cilvēku sanāk.'],
    ],
    posts: [['jauns-vaditajs-vaditaju-koucings', 'Jauns vadītājs: 7 izaicinājumi pirmajā gadā'], KOUCS_RAKSTS, CENAS_KOUCS, ['ka-deleget-darbu-vaditajam', 'Kā deleģēt darbu'], ['emocionala-inteligence-darba', 'Emocionālā inteliģence darbā'], ['konflikti-darba-ka-risinat', 'Konflikti darbā: kā tos risināt'], ['publiska-runa-ka-parvaret-uztraukumu', 'Publiskā runa: kā pārvarēt uztraukumu'], ['komandas-saliedesana-vaditajam', 'Komandas saliedēšana vadītājam']],
  },
  'tema/kouc-dzive': {
    title: 'Ko dara dzīves koučs',
    body: [
      'Dzīves koučs palīdz tikt skaidrībā par to, ko gribi mainīt, un spert pirmos soļus: darba maiņa, attiecības ar sevi, ieradumi, līdzsvars starp darbu un pārējo dzīvi. Koučs strādā ar tagadni un nākotni. Viņš neārstē un neanalizē pagātni.',
      'Ja ir ilgstoša trauksme, nomāktība vai izdegšana, vispirms vajag psihologu vai ārstu. Koučs noder tad, kad spēks ir, bet trūkst virziena vai disciplīnas.',
    ],
    faq: [
      ['Ar ko dzīves koučs atšķiras no psihologa?', 'Psihologs strādā ar emocionālām grūtībām un to cēloņiem. Koučs strādā ar mērķiem un to, kā pie tiem nonākt.'],
      ['Cik maksā dzīves koučs?', 'MentorMe.lv profilos sesija maksā no 15 eiro, visbiežāk ap 50 eiro. Daļa kouču, kas vēl krāj prakses stundas, strādā bez maksas.'],
      ['Vai var strādāt ar kouču attālināti?', 'Jā. Dzīves koučings tiešsaistē darbojas tikpat labi kā klātienē, un tā var izvēlēties kouču no jebkuras Latvijas vietas.'],
    ],
    posts: [['stress-darba-ka-mazinat', 'Stress darbā: 7 veidi, kā to mazināt'], ['ka-mainit-profesiju-karjeras-maina', 'Kā mainīt profesiju: četri soļi'], ['izdegsana-darba-kouc-vai-psihologs', 'Kad palīdzēs koučs un kad vajag psihologu'], CENAS_KOUCS, ['prokrastinacija-ka-beigt-atlikt-darbus', 'Prokrastinācija: kā beidzot sākt'], ['attiecibu-krize-attiecibu-koucs-vai-paru-terapeits', 'Attiecību krīze: attiecību koučs vai pāru terapeits'], ['ka-celt-pasapzinu-un-pasvertejumu', 'Kā celt pašapziņu un pašvērtējumu'], ['vientuliba-ka-tikt-gala', 'Vientulība: kā ar to tikt galā'], ['ka-atrast-savu-aicinajumu', 'Kā atrast savu aicinājumu'], ['merku-izvirzisana-smart-merki', 'Mērķu izvirzīšana: SMART mērķi']],
  },
  'nozare/nauda': {
    title: 'Biznesa mentori, konsultanti un kursi',
    body: [
      'Šajā lapā ir cilvēki, kas māca un konsultē par uzņēmuma vadību, pārdošanu, mārketingu, finansēm, grāmatvedību un karjeru. Daļa strādā kā mentori un dalās ar savu uzņēmēja pieredzi. Citi vada kursus un apmācības komandām.',
      'Ja tikai sāc, meklē mentoru, kurš pats ir izveidojis uzņēmumu tavā nozarē. Ja uzņēmums jau strādā un vajag sakārtot vienu jomu, piemēram, pārdošanu vai finanšu uzskaiti, meklē šauru speciālistu.',
    ],
    faq: [
      ['Cik maksā biznesa mentors?', 'MentorMe.lv profilos konsultācija maksā no 29 eiro, visbiežāk ap 90 līdz 100 eiro. Daži mentori pirmo sarunu piedāvā bez maksas.'],
      ['Kur atrast mentoru biznesa sākšanai?', 'Atlasi tēmu "Sava uzņēmuma sākšana" un uzraksti tieši cilvēkam, kura pieredze ir vistuvākā tavai idejai.'],
      ['Vai ir apmācības uzņēmuma komandai?', 'Jā. Vairāki pasniedzēji vada pārdošanas, vadības un mārketinga apmācības uzņēmumos. Par saturu un cenu vienojies tieši ar pasniedzēju.'],
    ],
    posts: [['naudas-plusma-mazam-uznemumam', 'Naudas plūsma mazam uzņēmumam'], ['marketings-mazam-uznemumam-maza-budzeta', 'Mārketings mazam uzņēmumam ar nelielu budžetu'], ['ka-sakt-biznesu-latvija-biznesa-mentors', 'Kā sākt biznesu Latvijā: 7 jautājumi mentoram'], CENAS_KOUCS, ['ka-pacelt-cenas-nezaudejot-klientus', 'Kā pacelt cenas, nezaudējot klientus'], ['gramatvediba-mazam-uznemumam-pasam-vai-gramatvedim', 'Grāmatvedība: pašam vai grāmatvedim'], ['biznesa-plans-ka-uzrakstit', 'Biznesa plāns: kā to uzrakstīt']],
  },
  'tema/bizness': {
    title: 'Biznesa vadības mentori un apmācības',
    body: [
      'Biznesa un vadības tēmā ir uzņēmēji, vadītāji un konsultanti, kas palīdz sakārtot uzņēmuma procesus, komandu un stratēģiju. Pie viņiem nāk gan īpašnieki, kuri grib augt, gan vadītāji, kuriem vajag skatu no malas.',
      'Pirms raksti, formulē vienu jautājumu, ko gribi atrisināt. "Kā palielināt apgrozījumu" ir par plašu. "Kāpēc klienti nepērk otro reizi" ir jautājums, uz kuru mentors var atbildēt vienā sarunā.',
    ],
    faq: [
      ['Kā izvēlēties biznesa mentoru?', 'Izvēlies cilvēku, kurš pats ir izdarījis to, ko tu gribi izdarīt, un nesen. Pieredze, kas vecāka par desmit gadiem, strauji mainīgās nozarēs var vairs nederēt.'],
      ['Cik bieži jātiekas ar mentoru?', 'Parasti pietiek ar vienu sarunu mēnesī. Starp sarunām tu dari, un nākamajā reizē pārrunājat, kas sanāca.'],
      ['Vai mentors var palīdzēt ar biznesa plānu?', 'Jā. Mentors neuzrakstīs to tavā vietā, bet pateiks, kuri pieņēmumi tavā plānā nav reāli.'],
    ],
    posts: [['mentoru-programmas-latvija-bezmaksas-mentorings', 'Mentoru programmas Latvijā: bezmaksas un maksas'], ['pardosanas-apmacibas-ka-izveleties-treneri', 'Pārdošanas apmācības: kā izvēlēties treneri'], ['ka-sakt-biznesu-latvija-biznesa-mentors', '7 jautājumi biznesa mentoram'], ['ka-atrast-mentoru', 'Kā atrast mentoru: 7 soļi'], ['ka-pacelt-cenas-nezaudejot-klientus', 'Kā pacelt cenas, nezaudējot klientus'], ['ka-deleget-darbu-vaditajam', 'Kā deleģēt darbu'], ['aukstie-zvani-pardosana-pa-telefonu', 'Aukstie zvani un pārdošana pa telefonu'], ['biznesa-plans-ka-uzrakstit', 'Biznesa plāns: kā to uzrakstīt'], ['pirmais-darbinieks-mazam-uznemumam', 'Pirmais darbinieks mazā uzņēmumā'], ['komandas-saliedesana-vaditajam', 'Komandas saliedēšana vadītājam']],
  },
  'nozare/skola': {
    title: 'Privātskolotāji skolas priekšmetos un eksāmeniem',
    body: [
      'Privātskolotājs palīdz tad, kad klasē temats paskrien garām vai tuvojas eksāmens. Individuālā nodarbībā skolotājs redz, kurā vietā skolēns pazūd, un izskaidro tieši to, nevis visu tēmu no sākuma.',
      'Eksāmenam vislabāk sākt gatavoties vairākus mēnešus iepriekš, ar vienu vai divām nodarbībām nedēļā. Lai aizlāpītu vienu tēmu, bieži pietiek ar divām līdz četrām reizēm. Katrā profilā redzama cena un tas, vai skolotājs māca klātienē vai attālināti.',
    ],
    faq: [
      ['Cik maksā privātstunda?', 'MentorMe.lv profilos privātstunda visbiežāk maksā no 15 līdz 50 eiro. Cena atkarīga no priekšmeta, klases un skolotāja pieredzes.'],
      ['Vai privātskolotājs var mācīt attālināti?', 'Jā. Matemātiku, valodas un citus teorētiskos priekšmetus daudzi māca tiešsaistē ar kopīgu ekrānu.'],
      ['Kā izvēlēties privātskolotāju?', 'Pajautā, kā skolotājs pārbauda, ko skolēns jau prot, un sarunā vienu izmēģinājuma nodarbību, pirms maksā par vairākām.'],
    ],
    posts: [CENAS_STUNDAS, ['privatskolotajs-matematika-centralizetais-eksamens', 'Privātskolotājs matemātikā pirms eksāmena'], ['ka-klut-par-privatskolotaju-pirmie-skoleni', 'Kā kļūt par privātskolotāju'], ['ka-efektivi-macities-eksameniem', 'Kā efektīvi mācīties eksāmeniem'], ['ka-atrast-korepetitoru-privatskolotaju-bernam', 'Kā atrast korepetitoru bērnam'], ['ka-izveleties-profesiju-pec-vidusskolas', 'Kā izvēlēties profesiju pēc vidusskolas']],
  },
  'nozare/tehnologijas': {
    title: 'Mentori un pasniedzēji tehnoloģijās',
    body: [
      'Šeit ir programmētāji, mājaslapu izstrādātāji, mākslīgā intelekta un digitālo rīku pratēji, kas māca individuāli vai vada kursus. Daļa palīdz iesācējiem saprast pamatus, citi strādā ar uzņēmumiem, kas grib ieviest jaunus rīkus.',
      'Programmēšanu visātrāk iemācās, būvējot savu projektu kopā ar cilvēku, kurš to dara ikdienā. Mentors parāda, kur kods ir lieki sarežģīts, un pasaka, ko mācīties nākamo.',
    ],
    faq: [
      ['Cik maksā programmēšanas privātstunda?', 'MentorMe.lv profilos nodarbība tehnoloģiju jomā maksā no 25 eiro, visbiežāk ap 40 eiro.'],
      ['Vai var iemācīties programmēt bez priekšzināšanām?', 'Jā. Ar vienu vai divām nodarbībām nedēļā un regulāru patstāvīgu darbu pirmo vienkāršo projektu var uzbūvēt dažu mēnešu laikā.'],
      ['Kur atrast kādu, kas iemāca lietot mākslīgo intelektu darbā?', 'Atlasi tēmu "Mākslīgais intelekts". Vairāki pasniedzēji vada gan individuālas nodarbības, gan apmācības komandām.'],
    ],
    posts: [['maksliga-intelekta-apmacibas-uznemumam', 'Mākslīgā intelekta apmācības darbiniekiem'], CENAS_STUNDAS, ['ka-iemacities-programmet-no-nulles', 'Kā iemācīties programmēt no nulles'], ['automatizacija-mazam-uznemumam-ar-mi', 'Ko mazs uzņēmums var automatizēt ar MI'], ['chatgpt-latviski-ka-izmantot-darba', 'ChatGPT latviski: 10 piemēri darbam'], ['seo-mazam-uznemumam', 'SEO mazam uzņēmumam: kā parādīties Google']],
  },
  'tema/mi': {
    title: 'Mākslīgā intelekta apmācības un mentori',
    body: [
      'Mākslīgā intelekta rīki darbā ietaupa stundas, ja zina, kā tiem jautāt un kur tiem nevar uzticēties. Šajā lapā ir cilvēki, kas to māca praktiski: kā rakstīt uzdevumus, kā automatizēt atkārtotus darbus un kā ieviest rīkus komandā.',
      'Individuālā nodarbībā strādājat ar taviem uzdevumiem un taviem dokumentiem, nevis vispārīgiem piemēriem. Uzņēmumiem pasniedzēji vada apmācības visai komandai.',
    ],
    faq: [
      ['Vai mākslīgā intelekta apmācībām vajag tehniskas zināšanas?', 'Nē. Lielākā daļa nodarbību ir domātas cilvēkiem, kas strādā ar tekstu, skaitļiem un klientiem, nevis programmētājiem.'],
      ['Cik ilgā laikā var iemācīties lietot MI darbā?', 'Pamatus var apgūt divās līdz trijās nodarbībās. Tālāk prasme aug, lietojot rīkus katru dienu.'],
      ['Vai ir apmācības uzņēmumiem?', 'Jā. Par saturu, ilgumu un cenu vienojies tieši ar pasniedzēju.'],
    ],
    posts: [['maksliga-intelekta-apmacibas-uznemumam', 'Mākslīgā intelekta apmācības: kā ieviest MI uzņēmumā'], ['automatizacija-mazam-uznemumam-ar-mi', 'Ko mazs uzņēmums var automatizēt ar MI'], ['chatgpt-latviski-ka-izmantot-darba', 'ChatGPT latviski: 10 piemēri darbam']],
  },
  'vieta/riga': {
    title: 'Mentori, kouči un privātskolotāji Rīgā',
    body: [
      'Rīgā ir lielākā izvēle: biznesa un dzīves kouči, mentori, privātskolotāji, valodu pasniedzēji un amata meistari. Daudzi strādā gan klātienē Rīgā, gan attālināti, tāpēc formātu var mainīt atkarībā no nedēļas.',
      'Ja klātiene nav obligāta, paskaties arī uz cilvēkiem no citām Latvijas vietām. Attālinātas nodarbības bieži ir lētākas, un izvēle kļūst vairākas reizes lielāka.',
    ],
    faq: [
      ['Cik maksā privātstunda Rīgā?', 'MentorMe.lv profilos privātstunda visbiežāk maksā no 15 līdz 50 eiro. Rīgā cenas parasti ir augstākas nekā reģionos.'],
      ['Kur Rīgā atrast biznesa kouču?', 'Šajā lapā atlasi tēmu "Biznesa koučings". Katrā profilā redzama cena un tas, vai koučs tiekas klātienē.'],
      ['Vai var tikties klātienē?', 'Jā. Profilā ir norādīts, vai cilvēks strādā klātienē, attālināti vai abējādi. Par vietu vienojaties savā starpā.'],
    ],
    posts: [CENAS_STUNDAS, CENAS_KOUCS, ['ka-atrast-korepetitoru-privatskolotaju-bernam', 'Kā atrast korepetitoru bērnam'], ['ka-izveleties-psihologu', 'Kā izvēlēties psihologu']],
  },
  'tema/marketings': {
    title: 'Mārketinga mentori un apmācības',
    body: [
      'Mārketinga tēmā ir cilvēki, kas ikdienā veido reklāmas, saturu un pārdošanas piltuves un māca to citiem. Pie viņiem nāk mazo uzņēmumu īpašnieki, kuri mārketingu dara paši, un mārketinga speciālisti, kuri grib augt.',
      'Visvairāk dod nodarbība, kurā strādājat ar tavu uzņēmumu: tavu mājaslapu, tavām reklāmām un taviem skaitļiem. Pirms raksti, sagatavo, cik šobrīd tērē un cik klientu tas atnes. Ar to mentors var sākt uzreiz.',
    ],
    faq: [
      ['Ar ko sākt mārketingu mazam uzņēmumam?', 'Ar vienu kanālu, kurā jau ir tavi klienti, un vienu skaidru piedāvājumu. Mentors palīdz izvēlēties kanālu un nesadalīt budžetu pa pieciem uzreiz.'],
      ['Vai mārketingu var iemācīties pats?', 'Pamatus jā. Mentors saīsina ceļu, jo parāda, kuras kļūdas tavā nozarē maksā visdārgāk.'],
      ['Vai ir mārketinga apmācības komandai?', 'Jā. Vairāki pasniedzēji vada apmācības uzņēmumos. Par saturu un cenu vienojies tieši ar pasniedzēju.'],
    ],
    posts: [['marketings-mazam-uznemumam-maza-budzeta', 'Mārketings mazam uzņēmumam: plāns 90 dienām'], CENAS_KOUCS, ['facebook-instagram-reklama-mazam-uznemumam', 'Facebook un Instagram reklāma mazam uzņēmumam'], ['majaslapa-mazam-uznemumam-cena', 'Mājaslapa mazam uzņēmumam: cena un sākums'], ['seo-mazam-uznemumam', 'SEO mazam uzņēmumam: kā parādīties Google'], ['instagram-uznemumam-bez-reklamas', 'Instagram uzņēmumam bez maksas reklāmas']],
  },
  'tema/pardosana': {
    title: 'Pārdošanas apmācības un kursi',
    body: [
      'Pārdošanu nevar iemācīties no grāmatas. To iemācās sarunās ar klientiem un ar cilvēku, kurš pēc tam pasaka, kur saruna nogāja greizi. Šajā lapā ir pārdošanas treneri un vadītāji, kas māca individuāli un vada apmācības komandām.',
      'Uzņēmumiem apmācības parasti veido pēc reālām situācijām: aukstie zvani, sarunas par cenu, iebildumi, darījuma noslēgšana. Individuāli strādā ar vienu cilvēku un viņa klientiem.',
    ],
    faq: [
      ['Cik ilgas ir pārdošanas apmācības?', 'No vienas dienas semināra līdz vairāku mēnešu programmai ar regulārām nodarbībām. Paliekošu rezultātu dod programma, kurā starp nodarbībām jāpielieto iemācītais.'],
      ['Vai pārdošanas apmācības var pielāgot nozarei?', 'Jā. Pirms apmācībām pasniedzējs noskaidro, ko pārdodat un kam, un piemērus ņem no jūsu ikdienas.'],
      ['Kā izvēlēties pārdošanas treneri?', 'Pajautā, ko viņš pats ir pārdevis un kādā nozarē. Labs treneris pārdošanu ir darījis, ne tikai mācījis.'],
    ],
    posts: [['pardosanas-apmacibas-ka-izveleties-treneri', 'Pārdošanas apmācības: kā izvēlēties treneri'], ['ka-pacelt-cenas-nezaudejot-klientus', 'Kā pacelt cenas, nezaudējot klientus'], ['aukstie-zvani-pardosana-pa-telefonu', 'Aukstie zvani un pārdošana pa telefonu']],
  },
  'tema/finanses': {
    title: 'Finanšu konsultanti un mentori',
    body: [
      'Finanšu tēmā ir cilvēki, kas palīdz saprast uzņēmuma naudas plūsmu, budžetu un cenu veidošanu, kā arī sakārtot personīgās finanses. Uzņēmējam tas visbiežāk nozīmē atbildi uz jautājumu, kāpēc apgrozījums aug, bet kontā naudas nav.',
      'Uz pirmo sarunu paņem līdzi pēdējo mēnešu ieņēmumus un izdevumus. Bez skaitļiem saruna paliek vispārīga. Ieguldījumu ieteikumus Latvijā drīkst sniegt tikai licencēti konsultanti, tāpēc noskaidro, ar ko tieši cilvēks strādā.',
    ],
    faq: [
      ['Ko dara finanšu mentors uzņēmumam?', 'Palīdz izveidot budžetu, saprast peļņu pa produktiem un plānot naudas plūsmu, lai nodokļu un algu dienā nav pārsteigumu.'],
      ['Vai finanšu konsultants ir tas pats, kas grāmatvedis?', 'Nē. Grāmatvedis uzskaita to, kas jau noticis. Finanšu konsultants palīdz plānot, kas notiks.'],
      ['Cik maksā finanšu konsultācija?', 'MentorMe.lv profilos biznesa un finanšu konsultācija maksā no 29 eiro, visbiežāk ap 90 līdz 100 eiro.'],
    ],
    posts: [['naudas-plusma-mazam-uznemumam', 'Naudas plūsma: kāpēc peļņa ir, bet naudas nav'], CENAS_KOUCS, ['ka-pacelt-cenas-nezaudejot-klientus', 'Kā pacelt cenas, nezaudējot klientus'], ['gramatvediba-mazam-uznemumam-pasam-vai-gramatvedim', 'Grāmatvedība: pašam vai grāmatvedim'], ['personigas-finanses-budzets-uzkrajumi', 'Personīgās finanses: budžets un uzkrājumi'], ['gramatvedibas-kursi-ka-klut-par-gramatvedi', 'Grāmatvedības kursi: kā kļūt par grāmatvedi'], ['biznesa-plans-ka-uzrakstit', 'Biznesa plāns: kā to uzrakstīt']],
  },
  'tema/gramatvediba': {
    title: 'Grāmatvedības konsultācijas un apmācības',
    body: [
      'Grāmatvedības konsultācija noder, kad sāc saimniecisko darbību vai uzņēmumu un gribi saprast, kādi nodokļi būs jāmaksā un kādi dokumenti jākārto. Viena saruna sākumā pasargā no kļūdām, kuras vēlāk labot ir dārgi.',
      'Šeit ir grāmatveži, kas ne tikai kārto uzskaiti, bet arī izskaidro to saprotamā valodā un iemāca lietot uzskaites programmas pašam.',
    ],
    faq: [
      ['Vai mazam uzņēmumam vajag grāmatvedi?', 'Uzskaite ir jākārto jebkurā gadījumā. Vienkāršākajos gadījumos to var darīt pats, ja kāds sākumā parāda, kā.'],
      ['Ko pajautāt grāmatvedim pirms uzņēmuma dibināšanas?', 'Kāda uzņēmējdarbības forma un nodokļu režīms der tavam plānotajam apgrozījumam un vai būs jāreģistrējas PVN.'],
      ['Vai grāmatvedību var iemācīties individuāli?', 'Jā. Individuālās nodarbībās var apgūt gan pamatus, gan konkrētu uzskaites programmu.'],
    ],
    posts: [['naudas-plusma-mazam-uznemumam', 'Naudas plūsma mazam uzņēmumam'], ['ka-sakt-biznesu-latvija-biznesa-mentors', 'Kā sākt biznesu Latvijā: 7 jautājumi mentoram'], ['gramatvediba-mazam-uznemumam-pasam-vai-gramatvedim', 'Grāmatvedība: pašam vai grāmatvedim'], ['gramatvedibas-kursi-ka-klut-par-gramatvedi', 'Grāmatvedības kursi: kā kļūt par grāmatvedi'], ['pirmais-darbinieks-mazam-uznemumam', 'Pirmais darbinieks mazā uzņēmumā']],
  },
  'tema/karjera': {
    title: 'Karjeras konsultanti un mentori',
    body: [
      'Karjeras mentors palīdz trīs brīžos: kad meklē pirmo darbu, kad gribi mainīt nozari un kad esi iestrēdzis vienā amatā. Viņš paskatās uz tavu CV un pieredzi ar darba devēja acīm un pasaka, kas tajā trūkst.',
      'Konkrētas nozares mentors ir vērtīgāks par vispārīgu padomu: viņš zina, ko tajā nozarē tiešām prasa un kurp pieteikties. Karjeras koučs noder, ja vēl nezini, ko gribi darīt.',
    ],
    faq: [
      ['Kā mainīt profesiju?', 'Sāc ar sarunu ar cilvēku, kurš jau strādā nozarē, uz kuru gribi pāriet. Viņš pateiks, kuras tavas prasmes der un ko vēl jāapgūst.'],
      ['Vai karjeras konsultants palīdz ar CV un darba interviju?', 'Jā. Daudzi piedāvā CV pārskatīšanu un izmēģinājuma interviju ar atgriezenisko saiti.'],
      ['Cik sarunu vajag?', 'CV un intervijai pietiek ar vienu vai divām. Profesijas maiņai rēķinies ar vairākām sarunām dažu mēnešu laikā.'],
    ],
    posts: [['darba-intervija-jautajumi-un-atbildes', 'Darba intervija: 10 biežākie jautājumi'], ['ka-mainit-profesiju-karjeras-maina', 'Kā mainīt profesiju 30, 40 vai 50 gados'], ['ka-atrast-mentoru', 'Kā atrast mentoru: 7 soļi'], ['ka-sakt-runat-angliski-sarunvaloda', 'Kā sākt runāt angliski'], ['ka-uzrakstit-cv-paraugs', 'Kā uzrakstīt CV: paraugs un 7 kļūdas'], ['telefonintervija-video-intervija-ka-sagatavoties', 'Telefonintervija un video intervija: kā sagatavoties'], ['ko-darit-ja-zaudeji-darbu', 'Ko darīt, ja zaudēji darbu: plāns 30 dienām'], ['ka-izveleties-profesiju-pec-vidusskolas', 'Kā izvēlēties profesiju pēc vidusskolas'], ['ka-prasit-algas-paaugstinajumu', 'Kā prasīt algas paaugstinājumu']],
  },
  'tema/uznemuma-sakums': {
    title: 'Mentori sava uzņēmuma sākšanai',
    body: [
      'Sākot uzņēmumu, visdārgākās ir kļūdas pirmajos mēnešos: nepareiza cena, produkts, ko neviens nepērk, vai līgums, kas neaizsargā. Mentors, kurš pats ir sācis uzņēmumu, šīs vietas redz uzreiz.',
      'Uz sarunu nāc ar ideju vienā teikumā un atbildi uz jautājumu, kas un kāpēc par to maksās. Ja atbildes vēl nav, tieši par to arī būs pirmā saruna.',
    ],
    faq: [
      ['Ar ko sākt, ja ir biznesa ideja?', 'Ar sarunām ar iespējamiem klientiem un vienu mentoru, kurš pazīst nozari. Uzņēmumu reģistrēt var vēlāk, kad ir pirmie pircēji.'],
      ['Vai mentors palīdz ar biznesa plānu?', 'Viņš neuzrakstīs to tavā vietā, bet pateiks, kuri pieņēmumi nav reāli un ko pārbaudīt vispirms.'],
      ['Vai ir bezmaksas mentori iesācējiem?', 'Jā. Daļa mentoru pirmo sarunu vai visu sadarbību piedāvā bez maksas. Sarakstā tos var atlasīt ar budžeta filtru.'],
    ],
    posts: [['mentoru-programmas-latvija-bezmaksas-mentorings', 'Mentoru programmas Latvijā: bezmaksas un maksas'], ['naudas-plusma-mazam-uznemumam', 'Naudas plūsma mazam uzņēmumam'], ['ka-sakt-biznesu-latvija-biznesa-mentors', 'Kā sākt biznesu Latvijā: 7 jautājumi mentoram'], CENAS_KOUCS, ['ka-pacelt-cenas-nezaudejot-klientus', 'Kā pacelt cenas, nezaudējot klientus'], ['gramatvediba-mazam-uznemumam-pasam-vai-gramatvedim', 'Grāmatvedība: pašam vai grāmatvedim'], ['majaslapa-mazam-uznemumam-cena', 'Mājaslapa mazam uzņēmumam: cena un sākums'], ['biznesa-plans-ka-uzrakstit', 'Biznesa plāns: kā to uzrakstīt'], ['pirmais-darbinieks-mazam-uznemumam', 'Pirmais darbinieks mazā uzņēmumā']],
  },
  'tema/web': {
    title: 'Mājaslapu izstrādes mentori un pasniedzēji',
    body: [
      'Šeit ir izstrādātāji, kas iemāca uzbūvēt mājaslapu pašam: no vienkāršas vizītkartes lapas līdz interneta veikalam. Daļa māca programmēt, citi parāda, kā strādāt ar gataviem rīkiem bez koda.',
      'Ātrākais ceļš ir būvēt savu īsto lapu nodarbību laikā. Pēc dažām reizēm lapa ir gatava, un tu proti to arī uzturēt.',
    ],
    faq: [
      ['Vai mājaslapu var izveidot bez programmēšanas?', 'Jā. Vienkāršai lapai vai nelielam veikalam pietiek ar gatavu platformu. Pasniedzējs palīdz izvēlēties rīku un iekārtot to pareizi.'],
      ['Cik ilgi jāmācās, lai izveidotu savu lapu?', 'Vienkāršu lapu ar pasniedzēja palīdzību var uzbūvēt dažās nodarbībās.'],
      ['Cik maksā nodarbība?', 'MentorMe.lv profilos nodarbība tehnoloģiju jomā maksā no 25 eiro, visbiežāk ap 40 eiro.'],
    ],
    posts: [['marketings-mazam-uznemumam-maza-budzeta', 'Mārketings mazam uzņēmumam ar nelielu budžetu'], CENAS_STUNDAS, ['majaslapa-mazam-uznemumam-cena', 'Mājaslapa mazam uzņēmumam: cena un sākums'], ['seo-mazam-uznemumam', 'SEO mazam uzņēmumam: kā parādīties Google']],
  },
  'tema/programmesana': {
    title: 'Programmēšanas privātstundas un mentori',
    body: [
      'Programmēšanas mentors ir cilvēks, kurš kodu raksta ikdienā un palīdz tev tikt pāri vietām, kur pats iestrēgsti. Iesācējam viņš sakārto, ko mācīties un kādā secībā. Pieredzējušam pārskata kodu un parāda, kā to raksta komandā.',
      'Skolēniem privātstundas palīdz ar informātiku un sagatavo olimpiādēm. Pieaugušie visbiežāk nāk ar mērķi mainīt profesiju vai automatizēt savu darbu.',
    ],
    faq: [
      ['Ar kuru programmēšanas valodu sākt?', 'Atkarīgs no mērķa. Mājaslapām sāk ar HTML, CSS un JavaScript, datu apstrādei un automatizācijai ar Python. Mentors palīdz izvēlēties pēc tā, ko gribi uzbūvēt.'],
      ['Vai programmēt var iemācīties attālināti?', 'Jā. Ar kopīgu ekrānu tas darbojas tikpat labi kā klātienē.'],
      ['Cik maksā programmēšanas privātstunda?', 'MentorMe.lv profilos no 25 eiro, visbiežāk ap 40 eiro par nodarbību.'],
    ],
    posts: [CENAS_STUNDAS, ['ka-iemacities-programmet-no-nulles', 'Kā iemācīties programmēt no nulles']],
  },
  'tema/digitalie-riki': {
    title: 'Digitālo rīku apmācības darbam',
    body: [
      'Excel, Microsoft 365, Google rīki, projektu vadības un automatizācijas programmas: lielākā daļa cilvēku izmanto nelielu daļu no tā, ko šie rīki prot. Pasniedzējs parāda tieši to daļu, kas ietaupa laiku tavā darbā.',
      'Uzņēmumiem apmācības veido pēc komandas ikdienas uzdevumiem. Individuāli var atnākt ar savu tabulu vai procesu un sakārtot to nodarbības laikā.',
    ],
    faq: [
      ['Vai var iemācīties Excel individuāli?', 'Jā. Individuālā nodarbībā strādā ar tavām tabulām un tavā līmenī, tāpēc sanāk ātrāk nekā grupā.'],
      ['Vai ir apmācības uzņēmuma darbiniekiem?', 'Jā. Par saturu, ilgumu un cenu vienojies tieši ar pasniedzēju.'],
      ['Ar ko sākt, ja komanda strādā neefektīvi?', 'Ar vienu procesu, kas aizņem visvairāk laika. Pasniedzējs palīdz izvēlēties rīku un iemāca to lietot.'],
    ],
    posts: [['maksliga-intelekta-apmacibas-uznemumam', 'Mākslīgā intelekta apmācības darbiniekiem'], ['microsoft-lists-vai-excel', 'Excel vai MS Lists kopīgam sarakstam'], ['automatizacija-mazam-uznemumam-ar-mi', 'Ko mazs uzņēmums var automatizēt ar MI'], ['excel-kursi-ko-iemacities', 'Excel kursi: 10 prasmes darbam'], ['chatgpt-latviski-ka-izmantot-darba', 'ChatGPT latviski: 10 piemēri darbam'], ['laika-planosana-ka-paspet-vairak', 'Laika plānošana: kā paspēt svarīgo']],
  },
  'tema/mental': {
    title: 'Atbalsts mentālajai veselībai',
    body: [
      'Šajā tēmā ir kouči, psihologi un citi speciālisti, kas palīdz ar stresu, izdegšanu, pašvērtējumu un ieradumiem. Katrā profilā ir redzama izglītība un sertifikācija, un pēc tās var saprast, ar ko cilvēks drīkst strādāt.',
      'Koučs strādā ar mērķiem un ikdienas ieradumiem. Ar ilgstošu trauksmi, nomāktību vai miega traucējumiem jāvēršas pie psihologa, psihoterapeita vai ārsta. Ja situācija ir akūta, zvani 113 vai krīzes tālrunim 116123.',
    ],
    faq: [
      ['Kad iet pie kouča un kad pie psihologa?', 'Pie kouča, ja spēka pietiek, bet trūkst virziena. Pie psihologa, ja grūtības traucē ikdienu: miegu, darbu, attiecības.'],
      ['Vai konsultācijas notiek attālināti?', 'Jā, lielākā daļa speciālistu strādā arī tiešsaistē. Formāts ir redzams profilā.'],
      ['Kā izvēlēties speciālistu?', 'Paskaties izglītību un sertifikāciju profilā un sarunā iepazīšanās sarunu. Svarīgi, lai ar šo cilvēku jūties droši.'],
    ],
    posts: [['stress-darba-ka-mazinat', 'Stress darbā: 7 veidi, kā to mazināt'], ['izdegsana-darba-kouc-vai-psihologs', 'Kad palīdzēs koučs un kad vajag psihologu'], ['disciplina-mentala-gariga-fiziska-veseliba', 'Disciplīna un veselība'], ['meditacija-iesacejiem-nemierigs-prats', 'Meditācija iesācējiem: 5 prakses'], ['prokrastinacija-ka-beigt-atlikt-darbus', 'Prokrastinācija: kā beidzot sākt'], ['ka-celt-pasapzinu-un-pasvertejumu', 'Kā celt pašapziņu un pašvērtējumu'], ['trauksme-ka-tikt-gala', 'Trauksme: kā tikt galā ar nemieru'], ['ka-izveleties-psihologu', 'Kā izvēlēties psihologu'], ['vientuliba-ka-tikt-gala', 'Vientulība: kā ar to tikt galā']],
  },
  'tema/garigs': {
    title: 'Garīgās izaugsmes pavadītāji',
    body: [
      'Garīgā izaugsme katram nozīmē ko citu: meditāciju, pašizziņu, vērtību sakārtošanu vai klusuma retrītu. Šeit ir cilvēki, kas šo ceļu ir gājuši paši un pavada citus individuāli, grupās un retrītos.',
      'Pirms izvēlies, izlasi, kā cilvēks pats apraksta savu pieeju, un sarunā īsu iepazīšanos. Šajā jomā svarīgāk par sertifikātu ir tas, vai viņa valoda un vērtības tev ir tuvas.',
    ],
    faq: [
      ['Ar ko sākt garīgo praksi?', 'Ar vienu vienkāršu ieradumu, piemēram, desmit minūtēm klusuma dienā, un cilvēku, kurš palīdz to noturēt.'],
      ['Kas notiek retrītā?', 'Vairākas dienas ārpus ikdienas ar vadītām praksēm, klusumu un sarunām. Programma un noteikumi katram retrītam ir savi.'],
      ['Vai var strādāt attālināti?', 'Jā, individuālas sarunas bieži notiek tiešsaistē. Retrīti un grupu prakses parasti ir klātienē.'],
    ],
    posts: [['retriti-un-mastermind-grupas', 'Retrīti un mastermind grupas'], ['meditacija-iesacejiem-nemierigs-prats', 'Meditācija iesācējiem: 5 prakses'], ['jogas-meditacijas-retrits-ka-izveleties', 'Jogas un meditācijas retrīts: kā izvēlēties'], ['gariga-izaugsme-ka-sakt', 'Garīgā izaugsme: kā sākt'], ['ka-atrast-savu-aicinajumu', 'Kā atrast savu aicinājumu']],
  },
  'tema/parmainas': {
    title: 'Atbalsts dzīves pārmaiņās',
    body: [
      'Darba zaudēšana, šķiršanās, pārcelšanās, bērna ienākšana ģimenē vai aiziešana pensijā: pārmaiņās visvairāk palīdz cilvēks, kurš ko līdzīgu ir piedzīvojis vai profesionāli pavada citus. Šeit ir gan kouči, gan cilvēki ar savu dzīves pieredzi.',
      'Saruna nepieņems lēmumu tavā vietā. Tā palīdz ieraudzīt izvēles, kuras vienatnē neredzi, un nepalikt ar tām vienam.',
    ],
    faq: [
      ['Kā saprast, vai man vajag kouču?', 'Ja vienu un to pašu jautājumu galvā griez jau mēnešiem un netiec uz priekšu, saruna ar kouču parasti izkustina.'],
      ['Vai var runāt ar cilvēku, kurš pats to piedzīvojis?', 'Jā. Tēmā ir arī cilvēki, kas dalās tieši ar savu pieredzi, nevis ar metodi.'],
      ['Cik sarunu vajag?', 'Dažiem pietiek ar vienu, lai ieraudzītu nākamo soli. Lielākām pārmaiņām parasti tiekas vairākus mēnešus.'],
    ],
    posts: [['ka-mainit-profesiju-karjeras-maina', 'Kā mainīt profesiju: četri soļi'], ['pieredzes-prakse-macities-no-pieredzes', 'Kāpēc no pieredzes iemācās ātrāk'], ['ko-darit-ja-zaudeji-darbu', 'Ko darīt, ja zaudēji darbu: plāns 30 dienām'], ['vientuliba-ka-tikt-gala', 'Vientulība: kā ar to tikt galā'], ['ka-atrast-savu-aicinajumu', 'Kā atrast savu aicinājumu']],
  },
  'tema/dzive': {
    title: 'Mācīties no cita cilvēka dzīves pieredzes',
    body: [
      'Ne visas zināšanas ir diplomā. Cilvēks, kurš uzcēlis māju, izaudzinājis piecus bērnus, emigrējis un atgriezies vai trīsdesmit gadus vadījis saimniecību, zina lietas, ko nekur citur neuzzināsi.',
      'Šeit šādi cilvēki piedāvā sarunu, padomu vai pieredzes dienu. Uzraksti konkrētu jautājumu, un saņemsi atbildi no cilvēka, kurš to ir darījis pats.',
    ],
    faq: [
      ['Ko nozīmē pieredzes diena?', 'Tu pavadi dienu kopā ar cilvēku viņa darbā vai saimniecībā un redzi, kā tas notiek īstenībā.'],
      ['Vai par to jāmaksā?', 'Katrs cenu nosaka pats. Daļa cilvēku ar pieredzi dalās bez maksas.'],
      ['Vai arī es varu dalīties ar savu pieredzi?', 'Jā. Profils ir bez maksas, un nekāda izglītība vai sertifikāts nav vajadzīgs.'],
    ],
    posts: [['pieredzes-prakse-macities-no-pieredzes', 'Pieredzes prakse: kāpēc no pieredzes iemācās ātrāk'], ['attiecibu-krize-attiecibu-koucs-vai-paru-terapeits', 'Attiecību krīze: attiecību koučs vai pāru terapeits']],
  },
  'tema/radosa': {
    title: 'Radošuma nodarbības un mentori',
    body: [
      'Radošumu var trenēt tāpat kā muskuli. Šajā tēmā ir mākslinieki, dizaineri un radošo profesiju cilvēki, kas vada nodarbības, meistarklases un individuālas sarunas gan iesācējiem, gan profesionāļiem.',
      'Iesācējam nodarbība dod drosmi sākt un pirmās prasmes. Profesionālim mentors dod skatu no malas uz portfolio un padomu, kā ar savu darbu pelnīt.',
    ],
    faq: [
      ['Vai vajag talantu, lai sāktu?', 'Nē. Zīmēšanu, rakstīšanu un citas radošās prasmes var iemācīties ar regulāru praksi un labu skolotāju.'],
      ['Kas ir meistarklase?', 'Viena nodarbība, kurā meistara vadībā izveido konkrētu darbu no sākuma līdz galam.'],
      ['Vai ir nodarbības pieaugušajiem?', 'Jā, lielākā daļa nodarbību šajā tēmā ir domātas pieaugušajiem.'],
    ],
    posts: [['kursi-un-meistarklases-latvija', 'Kursi un meistarklases Latvijā: kā izvēlēties'], ['zimesanas-gleznosanas-nodarbibas-pieaugusajiem', 'Zīmēšanas un gleznošanas nodarbības pieaugušajiem'], ['ka-novadit-meistarklasi', 'Kā novadīt meistarklasi'], ['radosuma-bloks-ka-atgut-iedvesmu', 'Radošuma bloks: kā atgūt iedvesmu']],
  },
  'tema/attiecibas': {
    title: 'Kad palīdz attiecību koučs un kad pāru terapeits',
    body: [
      'Attiecību koučs palīdz pāriem un atsevišķiem cilvēkiem, kuri viens otru ciena, bet ir iestrēguši: strīdi atkārtojas, sarunas beidzas ar klusumu, pazudis kopīgais laiks. Koučs strādā ar komunikāciju, vajadzībām un ikdienas vienošanos.',
      'Ja ir nodevība, sena aizvainojuma kalns, trauma vai atkarības, vajag pāru terapeitu vai psihoterapeitu. Ja attiecībās ir vardarbība vai jūties nedroši, vispirms parūpējies par savu drošību un zvani 112 vai cietušo atbalsta tālrunim 116006.',
    ],
    faq: [
      ['Vai pie attiecību kouča var iet vienam?', 'Jā. Individuālas sesijas palīdz saprast savu lomu situācijā un mainīt reakcijas, un tas maina arī pāra dinamiku.'],
      ['Cik sesiju parasti vajag?', 'Komunikācijas grūtībām bieži pietiek ar 4 līdz 8 tikšanās reizēm. Pēc ilgstošas krīzes darbs var ilgt vairākus mēnešus.'],
      ['Vai konsultācijas notiek attālināti?', 'Jā, daudzi speciālisti strādā arī tiešsaistē. Formāts ir redzams katrā profilā.'],
    ],
    posts: [['attiecibu-krize-attiecibu-koucs-vai-paru-terapeits', 'Attiecību krīze: attiecību koučs vai pāru terapeits'], ['dzives-koucs-ka-notiek-pirma-sesija', 'Dzīves koučs: kā notiek pirmā sesija'], CENAS_KOUCS, ['vientuliba-ka-tikt-gala', 'Vientulība: kā ar to tikt galā'], ['komunikacija-attiecibas-ar-partneri', 'Komunikācija attiecībās ar partneri']],
  },
  'tema/meditacija': {
    title: 'Meditācija un apzinātība: kā izvēlēties skolotāju',
    body: [
      'Meditācija ir uzmanības treniņš: tu pamani, kad prāts aizklīst, un mierīgi atgriezies pie elpas, ķermeņa vai skaņām. Iesācējiem pietiek ar 5 līdz 10 minūtēm dienā, bet skolotājs palīdz izvairīties no tipiskām kļūdām un noturēt ieradumu.',
      'Šeit ir meditācijas un apzinātības (mindfulness) skolotāji, kuri vada individuālas nodarbības, grupas un retrītus Rīgā, citur Latvijā un tiešsaistē. Ja tev ir spēcīga trauksme, panikas lēkmes vai trauma, vispirms runā ar ārstu vai psihologu.',
    ],
    faq: [
      ['Vai meditēt var iemācīties iesācējs?', 'Jā. Meditācija nav prāta iztukšošana, tā ir prasme atgriezt uzmanību. To var apgūt jebkurā vecumā.'],
      ['Kā izvēlēties meditācijas skolotāju?', 'Paskaties, cik ilgi viņš pats praktizē, kādu pieeju izmanto un vai pēc pirmās nodarbības jūties mierīgāk un drošāk.'],
      ['Vai nodarbības notiek online?', 'Daudzi skolotāji vada nodarbības arī tiešsaistē. Formāts ir redzams katrā profilā.'],
    ],
    posts: [['meditacija-iesacejiem-nemierigs-prats', 'Meditācija iesācējiem: 5 prakses nemierīgam prātam'], ['kapec-nevaru-atslabt-pat-tad-kad-darba-diena-beigusies', 'Kāpēc nevaru atslābt pēc darba dienas'], ['retriti-un-mastermind-grupas', 'Retrīti un mastermind grupas'], ['jogas-meditacijas-retrits-ka-izveleties', 'Jogas un meditācijas retrīts: kā izvēlēties'], ['gariga-izaugsme-ka-sakt', 'Garīgā izaugsme: kā sākt']],
  },
  'nozare/garigums': {
    title: 'Garīgā izaugsme un pašizziņa',
    body: [
      'Šajā nozarē ir meditācijas, elpošanas un pašizziņas prakšu vadītāji, kā arī cilvēki, kas strādā ar simboliskām sistēmām. Katram ceļš ir citāds, tāpēc profilā izlasi, kā cilvēks pats apraksta savu pieeju.',
      'Šajā jomā svarīgāk par sertifikātu ir uzticēšanās un tas, vai cilvēka valoda un vērtības tev ir tuvas. Sāc ar īsu iepazīšanās sarunu. Garīgās prakses neaizstāj ārstēšanu: ar veselības problēmām vispirms ej pie ārsta.',
    ],
    faq: [
      ['Ar ko sākt, ja gribu iepazīt meditāciju?', 'Ar īsām ikdienas praksēm un vienu iepazīšanās nodarbību pie skolotāja. Grupā noturēties ir vieglāk.'],
      ['Vai ir nodarbības tiešsaistē?', 'Jā, daudzi vada nodarbības un sesijas arī online. Formāts ir redzams profilā.'],
      ['Kas ir retrīts?', 'Vairākas dienas ar praksēm, mieru un nakšņošanu prom no ikdienas. Retrītus var atlasīt pēc formāta sākumlapā.'],
    ],
    posts: [['meditacija-iesacejiem-nemierigs-prats', 'Meditācija iesācējiem'], ['retriti-un-mastermind-grupas', 'Retrīti un mastermind grupas'], ['gada-nosleguma-pardomas-par-mentalo-lidzsvaru', 'Gada noslēguma pārdomas par mentālo līdzsvaru'], ['jogas-meditacijas-retrits-ka-izveleties', 'Jogas un meditācijas retrīts: kā izvēlēties'], ['gariga-izaugsme-ka-sakt', 'Garīgā izaugsme: kā sākt'], ['numerologija-kas-ta-ir-konsultacija', 'Numeroloģija: ko sagaidīt no konsultācijas']],
  },
  'nozare/valodas': {
    title: 'Kā izvēlēties valodu privātskolotāju',
    body: [
      'Ja gramatiku zini, bet sarunā sastingsti, vajag nevis vēl vienu kursu, bet runāšanas praksi. Privātskolotājs pielāgo tēmas tavam darbam un interesēm, labo kļūdas maigi un rada vidi, kur kļūdīties ir droši.',
      'Šeit ir angļu, itāļu, korejiešu un citu valodu pasniedzēji, kā arī sarunvalodas prakses vadītāji. Nodarbības notiek klātienē vai tiešsaistē, un tiešsaistē tās ir viegli iekļaut darba dienā.',
    ],
    faq: [
      ['Cik maksā valodas privātstunda?', 'Cena atkarīga no pasniedzēja pieredzes un formāta, un tā ir redzama katrā profilā. Aptuvenas cenas atradīsi rakstā par privātstundu cenām.'],
      ['Cik bieži jāmācās, lai sāktu runāt brīvāk?', 'Ar 2 nodarbībām nedēļā un ikdienas runāšanas praksi progresu parasti jūt pēc 1 līdz 2 mēnešiem.'],
      ['Vai valodu var mācīties tiešsaistē?', 'Jā. Sarunvalodas nodarbības tiešsaistē ir tikpat efektīvas kā klātienē.'],
    ],
    posts: [['ka-sakt-runat-angliski-sarunvaloda', 'Kā sākt runāt angliski, ja sarunā sastingsti'], CENAS_STUNDAS, ['kursi-un-meistarklases-latvija', 'Kursi un meistarklases Latvijā: kā izvēlēties'], ['valodu-kursi-pieaugusajiem', 'Valodu kursi pieaugušajiem']],
  },
  'tema/skaistumkopsana': {
    title: 'Skaistumkopšanas kursi un meistarklases',
    body: [
      'Šeit ir skaistumkopšanas meistari, kuri māca: kursi iesācējiem, meistarklases pieredzējušiem un individuālas apmācības. Apmācība pie praktizējoša meistara dod to, ko grāmatā neatrast: roku kustības, darbu ar klientu un kļūdas, no kurām izvairīties.',
      'Pirms piesakies, noskaidro, cik daudz laika būs praksei, vai materiāli ir iekļauti cenā un vai pēc kursa saņemsi apliecinājumu.',
    ],
    faq: [
      ['Vai var mācīties individuāli?', 'Jā, daudzi meistari piedāvā individuālas apmācības. Tās ir dārgākas, bet ātrākas nekā grupā.'],
      ['Vai pēc kursa izsniedz apliecību?', 'Tas atkarīgs no meistara un kursa. Pajautā pirms pieteikšanās.'],
      ['Kā izvēlēties kursu?', 'Skaties, cik liela daļa kursa ir prakse, cik cilvēku ir grupā un kāda ir meistara pieredze.'],
    ],
    posts: [['kursi-un-meistarklases-latvija', 'Kursi un meistarklases Latvijā: kā izvēlēties'], ['ka-pacelt-cenas-nezaudejot-klientus', 'Kā pacelt cenas, nezaudējot klientus']],
  },
  'tema/automatizacijas-risinajumi': {
    title: 'Kā sākt automatizēt darbu uzņēmumā',
    body: [
      'Daudzos uzņēmumos darbinieki stundām pārkopē datus starp tabulām, e-pastiem un sistēmām. Automatizācijas konsultants palīdz atrast procesus, kurus var nodot programmām un MI rīkiem, un ieviest tos tā, lai komanda tos tiešām lieto.',
      'Labākais sākums ir viens process, kas aizņem visvairāk laika un atkārtojas katru nedēļu. Kad tas strādā, nākamos ir vieglāk ieviest.',
    ],
    faq: [
      ['Ko var automatizēt mazā uzņēmumā?', 'Rēķinus, atskaites, pieteikumu apstrādi, e-pastu šķirošanu, datu pārnešanu starp sistēmām un atgādinājumus klientiem.'],
      ['Vai automatizācijai vajag programmētāju?', 'Bieži nē. Daudzus procesus var automatizēt ar gataviem rīkiem un MI, bez programmēšanas.'],
      ['Cik ilgi notiek ieviešana?', 'Vienu vienkāršu procesu bieži var automatizēt dažās dienās. Lielākiem projektiem par laiku vienojas ar konsultantu.'],
    ],
    posts: [['maksliga-intelekta-apmacibas-uznemumam', 'Mākslīgā intelekta apmācības darbiniekiem'], ['microsoft-lists-vai-excel', 'Excel vai MS Lists kopīgam sarakstam'], ['automatizacija-mazam-uznemumam-ar-mi', 'Ko mazs uzņēmums var automatizēt ar MI'], ['excel-kursi-ko-iemacities', 'Excel kursi: 10 prasmes darbam']],
  },
  'tema/emocionala-inteligence': {
    title: 'Emocionālā inteliģence darbā un ģimenē',
    body: [
      'Emocionālā inteliģence ir prasme pamanīt un vadīt savas emocijas un saprast citu cilvēku emocijas. Tā ietekmē, kā tiec galā ar stresu, konfliktiem un atgriezenisko saiti, un atšķirībā no IQ to var attīstīt jebkurā vecumā.',
      'Šeit ir kouči un treneri, kuri strādā individuāli un ar komandām: emociju vadība, empātija, grūtas sarunas un saskarsme. Ja spēcīgas emocijas traucē ikdienai, vari meklēt atbalstu arī pie psihologa.',
    ],
    faq: [
      ['Vai emocionālo inteliģenci var attīstīt?', 'Jā. Ar regulāru praksi un atgriezenisko saiti tā mainās jebkurā vecumā.'],
      ['Vai ir apmācības komandām?', 'Jā, daļa treneru strādā ar uzņēmumu komandām. Par saturu un cenu vienojies tieši.'],
      ['Ar ko sākt?', 'Ar savu emociju pamanīšanu un nosaukšanu. Koučs palīdz to darīt konkrētās darba situācijās.'],
    ],
    posts: [['emocionala-inteligence-darba', 'Emocionālā inteliģence darbā'], ['ka-celt-pasapzinu-un-pasvertejumu', 'Kā celt pašapziņu un pašvērtējumu'], ['stress-darba-ka-mazinat', 'Stress darbā: 7 veidi, kā to mazināt'], ['psihologijas-kursi-ko-izveleties', 'Psiholoģijas kursi: ko izvēlēties'], ['konflikti-darba-ka-risinat', 'Konflikti darbā: kā tos risināt'], ['publiska-runa-ka-parvaret-uztraukumu', 'Publiskā runa: kā pārvarēt uztraukumu']],
  },
  'tema/macisanas-prasmes': {
    title: 'Kā iemācīties mācīties',
    body: [
      'Daudzi skolēni un studenti mācās daudz, bet neefektīvi: pārlasa un pasvītro, bet eksāmenā neatceras. Pasniedzējs palīdz apgūt metodes, kas tiešām strādā: sevis pārbaudi, izkliedētu atkārtošanu un mācību plānošanu.',
      'Šeit ir pasniedzēji, kuri māca ne tikai priekšmetu, bet arī to, kā mācīties, plānot laiku un noturēt koncentrēšanos. Nodarbības notiek klātienē vai tiešsaistē.',
    ],
    faq: [
      ['Kad vērts meklēt palīdzību mācībās?', 'Ja mācies daudz, bet rezultāti neuzlabojas, vai ja ir grūti sākt un noturēt ritmu.'],
      ['Vai nodarbības ir arī pieaugušajiem?', 'Jā. Mācīšanās prasmes noder arī studentiem un pieaugušajiem, kuri mācās jaunu profesiju.'],
      ['Cik maksā privātstunda?', 'Cena ir redzama katrā profilā. Aptuvenas cenas atradīsi rakstā par privātstundu cenām.'],
    ],
    posts: [['ka-efektivi-macities-eksameniem', 'Kā efektīvi mācīties eksāmeniem'], CENAS_STUNDAS, ['privatskolotajs-matematika-centralizetais-eksamens', 'Privātskolotājs matemātikā pirms eksāmena'], ['ka-atrast-korepetitoru-privatskolotaju-bernam', 'Kā atrast korepetitoru bērnam'], ['ka-izveleties-profesiju-pec-vidusskolas', 'Kā izvēlēties profesiju pēc vidusskolas']],
  },
  'tema/markeitngs-socialo-tiklu-marketings-maksas-reklamas': {
    title: 'Sociālo tīklu mārketings mazam uzņēmumam',
    body: [
      'Facebook, Instagram un TikTok reklāmas var atvest klientus ar nelielu budžetu, bet tikai tad, ja ir skaidrs mērķis, precīza auditorija un piedāvājums, kas ir vērts klikšķa. Bez tā nauda aiziet laikos, nevis pieteikumos.',
      'Šeit ir speciālisti, kuri veido reklāmas un saturu, kā arī pasniedzēji, kas iemāca to darīt pašam. Vari pasūtīt vienreizēju konsultāciju vai apmācību un tālāk vadīt reklāmas pats.',
    ],
    faq: [
      ['Ar kādu budžetu var sākt?', 'Ar dažiem eiro dienā. Svarīgāk par budžetu ir pareizs reklāmas mērķis un auditorija.'],
      ['Vai var iemācīties pats?', 'Jā. Daudzi speciālisti piedāvā individuālas apmācības, pēc kurām reklāmas vari vadīt pats.'],
      ['Kā saprast, vai reklāma atmaksājas?', 'Salīdzini cenu par pieteikumu vai pirkumu ar to, cik tev nopelna viens klients.'],
    ],
    posts: [['facebook-instagram-reklama-mazam-uznemumam', 'Facebook un Instagram reklāma mazam uzņēmumam'], ['marketings-mazam-uznemumam-maza-budzeta', 'Mārketings mazam uzņēmumam: plāns 90 dienām'], ['majaslapa-mazam-uznemumam-cena', 'Mājaslapa mazam uzņēmumam: cena un sākums'], ['instagram-uznemumam-bez-reklamas', 'Instagram uzņēmumam bez maksas reklāmas']],
  },
  'nozare/psihologija': {
    title: 'Psihologi un terapeiti',
    body: [
      'Šajā lapā ir psihologi, terapeiti un konsultanti, kas strādā ar emocionālām grūtībām, attiecībām, stresu un izdegšanu. Katrā profilā ir redzama izglītība un sertifikācija.',
      'Pirmajā konsultācijā parasti pārrunā, kas tevi atvedis un ko gribi mainīt. Pēc tās abi saprot, vai un kā strādāt tālāk. Akūtā situācijā zvani 113 vai krīzes tālrunim 116123.',
    ],
    faq: [
      ['Cik maksā psihologa konsultācija?', 'MentorMe.lv profilos konsultācija maksā no 40 līdz 120 eiro.'],
      ['Vai psihologa konsultācija var notikt attālināti?', 'Jā, daudzi speciālisti strādā arī tiešsaistē. Formāts ir redzams profilā.'],
      ['Ar ko psihologs atšķiras no kouča?', 'Psihologs strādā ar emocionālām grūtībām un to cēloņiem. Koučs strādā ar mērķiem un to sasniegšanu.'],
    ],
    posts: [['stress-darba-ka-mazinat', 'Stress darbā: kad meklēt palīdzību'], ['izdegsana-darba-kouc-vai-psihologs', 'Kad palīdzēs koučs un kad vajag psihologu'], ['attiecibu-krize-attiecibu-koucs-vai-paru-terapeits', 'Attiecību krīze: attiecību koučs vai pāru terapeits'], ['meditacija-iesacejiem-nemierigs-prats', 'Meditācija iesācējiem: 5 prakses'], ['emocionala-inteligence-darba', 'Emocionālā inteliģence darbā'], ['ka-celt-pasapzinu-un-pasvertejumu', 'Kā celt pašapziņu un pašvērtējumu'], ['ka-izveleties-psihologu', 'Kā izvēlēties psihologu'], ['trauksme-ka-tikt-gala', 'Trauksme: kā tikt galā ar nemieru'], ['psihologijas-kursi-ko-izveleties', 'Psiholoģijas kursi: ko izvēlēties'], ['vientuliba-ka-tikt-gala', 'Vientulība: kā ar to tikt galā'], ['komunikacija-attiecibas-ar-partneri', 'Komunikācija attiecībās ar partneri']],
  },
  'nozare/pieredze': {
    title: 'Dzīves un pieredzes zināšanas',
    body: [
      'Šī nozare ir cilvēkiem, kuru zināšanas nāk no dzīves, nevis no skolas: pārmaiņas, ģimene, pārcelšanās, saimniecība, ceļošana. Viņi piedāvā sarunas, padomu un pieredzes dienas.',
      'Ja meklē atbildi uz jautājumu, ko nevar atrast grāmatā, uzraksti cilvēkam, kurš to ir piedzīvojis. Par cenu un formu vienojaties savā starpā.',
    ],
    faq: [
      ['Kas var dalīties ar pieredzi?', 'Ikviens. Profilam nevajag izglītību vai sertifikātu, vajag pieredzi, ko vari godīgi aprakstīt.'],
      ['Kā notiek pieredzes saruna?', 'Tu uzraksti cilvēkam tieši, un vienojaties par laiku. Saruna var notikt klātienē vai tiešsaistē.'],
      ['Vai tas ir bez maksas?', 'Katrs cenu nosaka pats. Daļa piedāvā sarunu bez maksas.'],
    ],
    posts: [['pieredzes-prakse-macities-no-pieredzes', 'Pieredzes prakse: kāpēc no pieredzes iemācās ātrāk']],
  },
  'nozare/maksla': {
    title: 'Mākslas un radošās nodarbības',
    body: [
      'Šeit ir mākslinieki, dizaineri, fotogrāfi un citi radošo profesiju cilvēki, kas māca individuāli, vada kursus un meistarklases. Nodarbības ir gan bērniem, gan pieaugušajiem, gan iesācējiem, gan tiem, kas gatavojas iestājeksāmeniem.',
      'Praktiskas prasmes, piemēram, gleznošanu vai keramiku, vislabāk mācīties klātienē. Dizainu, fotogrāfijas apstrādi un portfolio veidošanu daudzi māca arī attālināti.',
    ],
    faq: [
      ['Cik maksā mākslas nodarbība?', 'MentorMe.lv profilos nodarbība maksā no 20 eiro, visbiežāk ap 50 eiro. Meistarklasēm un kursiem cena ir par visu programmu.'],
      ['Vai var mācīties bez priekšzināšanām?', 'Jā. Lielākā daļa pasniedzēju strādā arī ar pilnīgiem iesācējiem.'],
      ['Vai ir sagatavošana mākslas skolas iestājeksāmeniem?', 'Pajautā pasniedzējam tieši. Vairāki palīdz sagatavot portfolio un iestājdarbus.'],
    ],
    posts: [['kursi-un-meistarklases-latvija', 'Kursi un meistarklases Latvijā: kā izvēlēties'], CENAS_STUNDAS, ['zimesanas-gleznosanas-nodarbibas-pieaugusajiem', 'Zīmēšanas un gleznošanas nodarbības pieaugušajiem'], ['ka-novadit-meistarklasi', 'Kā novadīt meistarklasi'], ['radosuma-bloks-ka-atgut-iedvesmu', 'Radošuma bloks: kā atgūt iedvesmu']],
  },
  'tema/m365': {
    title: 'Excel, Word un Microsoft 365: kad noder pasniedzējs',
    body: [
      'Lielākā daļa biroja darbu prasa desmit Excel prasmes: tabulas, filtrus, IF, XLOOKUP, SUMIFS, kopsavilkuma tabulas un diagrammas. Pasniedzējs, kurš strādā ar tavām tabulām, iemāca tās dažās nodarbībās, nevis mēnešos ar video.',
      'Šeit ir Excel, Word, Outlook, Teams un citu Microsoft 365 rīku pasniedzēji, kuri māca individuāli un uzņēmumiem, klātienē un tiešsaistē ar ekrāna kopīgošanu.',
    ],
    faq: [
      ['Cik ilgi jāmācās Excel darbam?', 'Pamatprasmes var apgūt dažās nedēļās, mācoties regulāri ar saviem datiem. Ar pasniedzēju bieži pietiek ar 2 līdz 4 nodarbībām konkrētam uzdevumam.'],
      ['Vai Excel var mācīties tiešsaistē?', 'Jā. Ar ekrāna kopīgošanu pasniedzējs redz tavu tabulu un parāda risinājumu uzreiz.'],
      ['Vai pasniedzēji māca arī uzņēmumos?', 'Daudzi rīko apmācības komandām. Formāts un cena ir redzama katrā profilā.'],
    ],
    posts: [['excel-kursi-ko-iemacities', 'Excel kursi: 10 prasmes darbam'], ['microsoft-lists-vai-excel', 'Excel vai MS Lists kopīgam sarakstam'], ['chatgpt-latviski-ka-izmantot-darba', 'ChatGPT latviski: 10 piemēri darbam']],
  },
  'tema/elposana': {
    title: 'Elpošanas prakses: kā izvēlēties nodarbības',
    body: [
      'Elpošanas prakses palīdz nomierināt nervu sistēmu, mazināt stresu un atjaunot enerģiju. Vienkāršākās tehnikas, piemēram, garāka izelpa nekā ieelpa, var lietot jebkur, bet skolotājs palīdz izvēlēties tev piemērotāko un pasargā no pārslodzes.',
      'Šeit ir elpošanas prakšu vadītāji, kuri strādā individuāli, grupās un retrītos. Intensīvas elpošanas tehnikas nav piemērotas visiem: ja tev ir sirds slimības, augsts asinsspiediens, epilepsija vai grūtniecība, pastāsti to vadītājam iepriekš un konsultējies ar ārstu.',
    ],
    faq: [
      ['Vai elpošanas prakses palīdz pret stresu?', 'Lēna elpošana ar garāku izelpu daudziem palīdz nomierināties dažu minūšu laikā. Regulāra prakse palīdz vieglāk atgūties pēc saspringtām dienām.'],
      ['Vai elpošanas nodarbības der iesācējiem?', 'Jā, ja vadītājs sāk ar maigām tehnikām un jautā par veselību.'],
      ['Vai elpošanu var apvienot ar meditāciju vai pirti?', 'Jā, bieži retrītos un nodarbībās tās apvieno.'],
    ],
    posts: [['trauksme-ka-tikt-gala', 'Trauksme: kā tikt galā ar nemieru'], ['meditacija-iesacejiem-nemierigs-prats', 'Meditācija iesācējiem'], ['jogas-meditacijas-retrits-ka-izveleties', 'Jogas un meditācijas retrīts: kā izvēlēties']],
  },
  'tema/psihologs': {
    title: 'Kā izvēlēties psihologu',
    body: [
      'Psihologs palīdz ar emocionālām, uzvedības un attiecību grūtībām: trauksmi, nomāktību, zaudējumu, stresu un pārmaiņām. Latvijā psihologam vajag izglītību psiholoģijā un ierakstu publiskajā psihologu reģistrā, kurā speciālistu var pārbaudīt.',
      'Šeit ir psihologi, kuri konsultē klātienē un tiešsaistē. Izvēlies pēc pieredzes ar tavu situāciju un tā, vai tev ar speciālistu ir droši runāt. Krīzes brīdī zvani 116123 vai 113.',
    ],
    faq: [
      ['Vai pie psihologa vajag nosūtījumu?', 'Privāti var pierakstīties bez nosūtījuma. Par valsts apmaksātiem pakalpojumiem jautā ģimenes ārstam.'],
      ['Vai konsultācija tiešsaistē ir efektīva?', 'Daudziem tikpat efektīva kā klātienē, ja mājās ir privāta vieta sarunai.'],
      ['Kā saprast, ka psihologs der?', 'Pēc 2 līdz 3 tikšanās reizēm jūties sadzirdēts un saproti, kā strādāsiet tālāk. Ja nē, mainīt speciālistu ir normāli.'],
    ],
    posts: [['ka-izveleties-psihologu', 'Kā izvēlēties psihologu: 7 jautājumi'], ['trauksme-ka-tikt-gala', 'Trauksme: kā tikt galā ar nemieru'], ['izdegsana-darba-kouc-vai-psihologs', 'Kad palīdzēs koučs un kad vajag psihologu']],
  },
  'tema/zimesana': {
    title: 'Zīmēšanas nodarbības bērniem un pieaugušajiem',
    body: [
      'Zīmēt var iemācīties jebkurā vecumā. Talants ir mazāk svarīgs nekā regulāra prakse un skolotājs, kurš parāda, kā redzēt formu, gaismu un proporcijas. Iesācējam pietiek ar zīmuli, skiču bloku un vienu nodarbību nedēļā.',
      'Šeit ir zīmēšanas skolotāji, kuri māca individuāli, grupās un meistarklasēs, klātienē un tiešsaistē. Pirms kursa izmēģini vienu nodarbību un apskati skolotāja un audzēkņu darbus.',
    ],
    faq: [
      ['Vai var iemācīties zīmēt pieaugušā vecumā?', 'Jā. Ar regulārām nodarbībām progress ir redzams jau pēc dažiem mēnešiem.'],
      ['Ar ko sākt iesācējam?', 'Ar zīmēšanas pamatiem: līniju, formu, gaismu un ēnu. Tie noder arī gleznošanā.'],
      ['Vai nodarbības notiek tiešsaistē?', 'Daļa skolotāju māca arī tiešsaistē. Formāts redzams katrā profilā.'],
    ],
    posts: [['zimesanas-gleznosanas-nodarbibas-pieaugusajiem', 'Zīmēšanas un gleznošanas nodarbības pieaugušajiem'], ['kursi-un-meistarklases-latvija', 'Kursi un meistarklases Latvijā: kā izvēlēties'], ['radosuma-bloks-ka-atgut-iedvesmu', 'Radošuma bloks: kā atgūt iedvesmu']],
  },
  'tema/pirts-ritu-li': {
    title: 'Pirts rituāls: kā izvēlēties pirtnieku',
    body: [
      'Pirts rituāls ir pirtnieka vadīta pieredze ar karsēšanos, pēršanu ar slotām, skrubjiem, atvēsināšanos un atpūtu. Tas parasti ilgst 2 līdz 4 stundas, un labs pirtnieks pielāgo karstumu tavai pašsajūtai.',
      'Šeit ir pirtnieki, kuri vada individuālus, pāru un grupu rituālus, kā arī pirts retrītus. Ja tev ir sirds vai asinsrites slimības, grūtniecība vai paaugstināta temperatūra, pirms pirts konsultējies ar ārstu.',
    ],
    faq: [
      ['Cik ilgi ilgst pirts rituāls?', 'Parasti 2 līdz 4 stundas ar vairākām karsēšanās reizēm un atpūtu starp tām.'],
      ['Ko ņemt līdzi uz pirti?', 'Ūdeni, pirts cepuri, dvieli vai palagu un čības. Pārējo parasti sagādā pirtnieks.'],
      ['Vai pirts rituāls der pirmo reizi?', 'Jā. Pastāsti pirtniekam, ka esi pirmo reizi, un viņš izvēlēsies maigāku karstumu.'],
    ],
    posts: [['pirts-rituals-ko-sagaidit', 'Pirts rituāls: ko sagaidīt pirmajā reizē'], ['jogas-meditacijas-retrits-ka-izveleties', 'Retrīts: kā izvēlēties un ko sagaidīt']],
  },
  'nozare/sports': {
    title: 'Kā izvēlēties personīgo treneri',
    body: [
      'Personīgais treneris palīdz sākt trenēties droši, pielāgo slodzi un, pats svarīgākais, palīdz neatmest. Latvijā sporta speciālistam, kurš strādā ar cilvēkiem, vajag sporta speciālista sertifikātu, un to var pajautāt.',
      'Šeit ir treneri un kustību speciālisti, kuri strādā individuāli, mazās grupās un tiešsaistē. Ja tev ir trauma vai hroniskas sāpes, sāc ar ārstu vai fizioterapeitu.',
    ],
    faq: [
      ['Cik bieži jātrenējas ar treneri?', 'Iesācējam pietiek ar 2 līdz 3 treniņiem nedēļā, un ne visiem jābūt ar treneri.'],
      ['Kad redzami rezultāti?', 'Spēkā un pašsajūtā parasti pēc 4 līdz 8 nedēļām regulāru treniņu.'],
      ['Vai var trenēties tiešsaistē?', 'Jā, ja jau proti pamatus. Treneris sastāda plānu un vērtē tavus video.'],
    ],
    posts: [['personigais-treneris-ka-izveleties', 'Personīgais treneris: kā izvēlēties'], ['disciplina-mentala-gariga-fiziska-veseliba', 'Disciplīna un veselība']],
  },
  'tema/numerologija': {
    title: 'Numeroloģija: kā izvēlēties numerologu',
    body: [
      'Numeroloģija ir simboliska sistēma, kas skaitļiem no dzimšanas datuma un vārda piešķir nozīmi un izmanto tos pašizziņai. Populārākais ir dzīves ceļa skaitlis: saskaiti dzimšanas datuma ciparus, līdz paliek viens cipars. Numeroloģija nav zinātniski pierādīta, tāpēc to vislabāk uztvert kā pārdomu rīku, nevis prognozi.',
      'Šeit ir numerologi, kuri konsultē klātienē un tiešsaistē. Labs numerologs pasaka, kādu sistēmu izmanto, runā par tendencēm, nevis biedē, un cenu nosauc iepriekš.',
    ],
    faq: [
      ['Kā notiek numeroloģijas konsultācija?', 'Numerologs aprēķina tavus skaitļus no vārda un dzimšanas datuma, izskaidro to nozīmi un runā par to, kas tev šobrīd ir aktuāls. Parasti tā ilgst 45 līdz 90 minūtes.'],
      ['Ko vajag konsultācijai?', 'Pilnu vārdu, ar kuru esi dzimis, un precīzu dzimšanas datumu.'],
      ['Vai numeroloģija paredz nākotni?', 'Nē. Tā dod jautājumus pārdomām, bet lielus lēmumus pieņem, balstoties uz faktiem.'],
    ],
    posts: [['numerologija-kas-ta-ir-konsultacija', 'Numeroloģija: kas tā ir un ko sagaidīt no konsultācijas'], ['gariga-izaugsme-ka-sakt', 'Garīgā izaugsme: kā sākt']],
  },
  'nozare/skaistums': {
    title: 'Kā izvēlēties skaistumkopšanas, friziera vai grima kursus',
    body: [
      'Skaistumkopšanā prasmi iemācās rokās, nevis no grāmatas: kā turēt instrumentu, kā strādāt ar klientu un kā izlabot kļūdu. Tāpēc labākais skolotājs ir praktizējošs meistars, kurš pats strādā ar klientiem un var parādīt savus darbus.',
      'Šeit ir kosmetoloģijas, grima, friziera un bārddziņa meistari, kuri māca individuāli, mazās grupās un meistarklasēs. Pirms pieteikšanās noskaidro, cik daudz kursā ir prakses uz modeļiem, vai materiāli ir iekļauti cenā un vai kursā ir higiēnas un drošības daļa, jo darbā ar klientiem tā ir neatņemama.',
    ],
    faq: [
      ['Ar ko sākt, ja gribu strādāt skaistumkopšanā?', 'Ar vienu virzienu, piemēram, grimu, friziera darbu vai kosmetoloģiju, un kursu, kurā ir daudz prakses. Pēc tam palīdz darbs pie pieredzējuša meistara vai individuālas nodarbības.'],
      ['Kursi vai individuālas nodarbības?', 'Kursā ir struktūra un zemāka cena, individuāli meistars strādā tikai ar tevi un tavām kļūdām. Daudzi sāk ar kursu un pēc tam ņem dažas individuālas nodarbības.'],
      ['Ko pajautāt meistaram pirms kursa?', 'Cik stundu būs prakse, cik cilvēku ir grupā, vai materiāli ir iekļauti cenā un ko saņemsi pēc kursa beigām.'],
    ],
    posts: [['kursi-un-meistarklases-latvija', 'Kursi un meistarklases Latvijā: kā izvēlēties'], ['ka-novadit-meistarklasi', 'Kā novadīt meistarklasi'], ['ka-pacelt-cenas-nezaudejot-klientus', 'Kā pacelt cenas, nezaudējot klientus']],
  },
  'tema/sports': {
    title: 'Fitnesa un sporta treneri: ko sagaidīt no treniņiem',
    body: [
      'Sporta treneris palīdz sasniegt konkrētu mērķi: kļūt stiprākam, samazināt svaru, sagatavoties skrējienam vai atgriezties formā pēc pārtraukuma. Labs treneris sāk ar sarunu par veselību, ikdienu un mērķi un tikai tad sastāda plānu.',
      'Šeit ir fitnesa un sporta treneri, kuri vada individuālus treniņus, mazas grupas un sastāda treniņu plānus tiešsaistē. Pirms sākt, pajautā par pieredzi tieši ar tavu mērķi un par sporta speciālista sertifikātu.',
    ],
    faq: [
      ['Kāds treneris vajadzīgs iesācējam?', 'Tāds, kurš strādā ar iesācējiem, sāk ar tehniku un pielāgo slodzi. Pirmajā treniņā viņam jāpajautā par veselību un traumām.'],
      ['Individuāli vai grupā?', 'Individuāli treniņi dod vairāk uzmanības tehnikai, mazas grupas ir lētākas un motivē. Iesācējam bieži der sākt individuāli un vēlāk pievienoties grupai.'],
      ['Vai treneris palīdz arī ar uzturu?', 'Treneris var dot vispārīgus ieteikumus. Detalizētam uztura plānam vajag uztura speciālistu.'],
    ],
    posts: [['personigais-treneris-ka-izveleties', 'Personīgais treneris: kā izvēlēties'], ['disciplina-mentala-gariga-fiziska-veseliba', 'Disciplīna un veselība']],
  },
  'vieta/pieriga': {
    title: 'Kouči, mentori un pasniedzēji Pierīgā',
    body: [
      'Pierīgā, piemēram, Mārupē, Ķekavā, Salaspilī, Ādažos un Olainē, ir speciālisti, ar kuriem var tikties klātienē tuvāk mājām, nebraucot uz Rīgas centru. Tas ir ērti bērnu privātstundām, regulāriem treniņiem un nodarbībām, kur svarīga klātbūtne.',
      'Ja tuvumā vajadzīgā speciālista nav, apskati Rīgas lapu vai izvēlies tiešsaistes nodarbības. Lielākā daļa kouču, mentoru un valodu pasniedzēju strādā arī attālināti, un tad izvēle ir visā Latvijā.',
    ],
    faq: [
      ['Vai Pierīgā var atrast speciālistu klātienē?', 'Jā. Šajā lapā ir speciālisti, kuri norādījuši Pierīgu. Katrā profilā redzams, vai cilvēks strādā klātienē, attālināti vai abējādi.'],
      ['Ko darīt, ja vajadzīgā speciālista Pierīgā nav?', 'Apskati speciālistus Rīgā vai tos, kuri strādā tiešsaistē visā Latvijā. Daudzām nodarbībām tiešsaiste der tikpat labi.'],
      ['Cik maksā konsultācija vai privātstunda?', 'Cena ir redzama katrā profilā. Kopējā statistika pēc jomām ir MentorMe.lv cenu lapā.'],
    ],
    posts: [CENAS_STUNDAS, CENAS_KOUCS, ['ka-atrast-korepetitoru-privatskolotaju-bernam', 'Kā atrast korepetitoru bērnam']],
  },
  'vieta/visa-latvija': {
    title: 'Mentori un skolotāji visā Latvijā',
    body: [
      'Šajā lapā ir cilvēki, kas strādā attālināti vai brauc pie klientiem pa visu Latviju. Tev nav jādzīvo Rīgā, lai mācītos pie laba kouča, mentora vai privātskolotāja.',
      'Attālināti labi darbojas sarunas, valodas, matemātika, programmēšana un konsultācijas. Amatus, mūziku un visu, kur vajag rokas, labāk mācīties klātienē, un tad meklē pēc sava reģiona.',
    ],
    faq: [
      ['Vai attālināta nodarbība ir tikpat laba kā klātienē?', 'Sarunām un teorētiskiem priekšmetiem jā, ja abiem ir kamera un kopīgs ekrāns.'],
      ['Vai attālināti ir lētāk?', 'Bieži jā, jo neviens netērē laiku ceļā.'],
      ['Kā atrast kādu savā pilsētā?', 'Izmanto vietas filtru sākumlapā vai atver sava reģiona lapu.'],
    ],
    posts: [CENAS_STUNDAS, CENAS_KOUCS],
  },
}

const GUIDES_BY_LOCALE: Record<string, Record<string, TopicGuide>> = {
  lv: TOPIC_GUIDES,
  en: TOPIC_GUIDES_EN,
  ru: TOPIC_GUIDES_RU,
}

/**
 * Tēmas ievads izvēlētajā valodā. Angliski un krieviski tikai tad, ja
 * ir tulkojums: tulkots šablons bez satura lapai neko nedotu.
 */
export function topicGuide(
  kind: string,
  slug: string,
  locale: string
): TopicGuide | null {
  return GUIDES_BY_LOCALE[locale]?.[`${kind}/${slug}`] ?? null
}
