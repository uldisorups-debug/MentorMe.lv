import { readFileSync, readdirSync, statSync } from 'node:fs'
// Validācijas testi. Palaišana: npm run test:validation
// Node 24 nolasa .ts tieši, tāpēc testu ietvars nav vajadzīgs.

import { fitWithin, renameFor } from '../src/lib/image-resize.ts'
import {
  validateFile,
  validateCount,
  buildStoragePath,
  pathFromPublicUrl,
  extensionFor,
} from '../src/lib/uploads.ts'
import {
  filterCoaches,
  sortCoaches,
  isNewProfile,
  assembleProfileDetails,
  filtersOnNewSearch,
  closestCoaches,
  suggestedSpheres,
  rankByRelevance,
  emptyTopics,
  EMPTY_FILTERS,
  type CoachCardData,
} from '../src/lib/coaches.ts'
import { normalize, stem, parseQuery } from '../src/lib/search.ts'
import { normalizeSocial, socialLinks } from '../src/lib/social-links.ts'
import {
  validateContact,
  buildContactLinks,
  normalizePhone,
  normalizeTelegram,
  normalizeInstagram,
  hasAnyContact,
  type ContactValues,
} from '../src/lib/contacts.ts'
import {
  validateProfile,
  hasErrors,
  type ProfileDraft,
} from '../src/lib/profile-validation.ts'
import { authErrorKey, passwordTooShort } from '../src/lib/auth-errors.ts'
import { extractMetaTags, withoutMetaTags } from '../src/lib/site-code-meta.ts'
import { parsePrevious, profilePaths } from '../src/lib/revalidate-paths.ts'
import { extractFaq } from '../src/lib/post-faq.ts'
import { matchesRole } from '../src/lib/role-match.ts'
import { linkifyBio, bioLinks, cleanText } from '../src/lib/linkify.ts'
import { firstFitting, titleWithBrand, ogLocale, TITLE_SUFFIX, shortenTitle, fitDescription } from '../src/lib/seo-title.ts'
import { postSeoTitle } from '../src/content/post-seo-titles.ts'
import { MERGED_POSTS, MERGED_POSTS_ACTIVE, mergedPostRedirects, resolveMergedPosts } from '../src/content/merged-posts.ts'
import { topicSeo, topicSeoDescription, specialists, TOPIC_SEO } from '../src/content/topic-seo.ts'
import { TOPIC_SEO_EN } from '../src/content/topic-seo-en.ts'
import { TOPIC_SEO_RU } from '../src/content/topic-seo-ru.ts'
import { TOPIC_GUIDES_EN } from '../src/content/topic-guides-en.ts'
import { TOPIC_GUIDES_RU } from '../src/content/topic-guides-ru.ts'
import { ROLE_PAGES, rolePage, roleLocales } from '../src/content/role-pages.ts'
import { priceStats, percentile, euroRange } from '../src/lib/price-stats.ts'
import { inAppBrowser, isAndroid, chromeIntentUrl } from '../src/lib/in-app-browser.ts'
import { priceAmount } from '../src/lib/price-text.ts'
import { splitCommunityPosts, communityPostsForTopic, pickGuidePosts, postByline, BRAND_NAME } from '../src/lib/post-groups.ts'
import { topicGuide, TOPIC_GUIDES } from '../src/content/topic-guides.ts'
import {
  KIND_SEGMENTS,
  kindFromSegment,
  todayInRiga,
  sortKey,
  upcomingEvents,
  pastEvents,
  registrationOpen,
  keepIndexed,
  formatEventDates,
  dateBadge,
  durationDays,
  placeLabel,
  priceLabel,
  rigaOffset,
  isoStart,
  eventJsonLd,
  googleCalendarUrl,
  eventMatchesTopic,
  eventMonths,
  type EventCardData,
} from '../src/lib/event-utils.ts'
import { validateEvent, eventDraftToRow, type EventDraft } from '../src/lib/event-validation.ts'
import { eventPaths } from '../src/lib/revalidate-paths.ts'
import {
  buildTopicIndex,
  decodeSlug,
  MIN_INDEXED_PROFILES,
  relatedTopics,
  similarCoaches,
  topicIndexable,
  topicPath,
} from '../src/lib/topic-index.ts'

let passed = 0
let failed = 0

function check(name: string, actual: unknown, expected: unknown) {
  const a = JSON.stringify(actual)
  const e = JSON.stringify(expected)
  if (a === e) {
    passed++
  } else {
    failed++
    console.log(`  FAIL  ${name}\n        gaidīts: ${e}\n        sanāca:  ${a}`)
  }
}

const MB = 1024 * 1024
const jpg = (size: number) => ({ name: 'a.jpg', size, type: 'image/jpeg' })

console.log('\nFailu pārbaudes')
check('avatārs 1MB jpg iet cauri', validateFile(jpg(1 * MB), 'avatar'), null)
check('avatārs 3MB par lielu', validateFile(jpg(3 * MB), 'avatar'), {
  code: 'too-large',
  limitMb: 2,
})
check('avatārs 1MB iet cauri', validateFile(jpg(1 * MB), 'avatar'), null)
check(
  'PDF avatāram nedrīkst',
  validateFile({ name: 'a.pdf', size: 1000, type: 'application/pdf' }, 'avatar'),
  { code: 'wrong-type', allowed: 'jpeg, png, webp' }
)
check(
  'SVG nedrīkst nekur (XSS risks)',
  validateFile({ name: 'a.svg', size: 100, type: 'image/svg+xml' }, 'avatar'),
  { code: 'wrong-type', allowed: 'jpeg, png, webp' }
)
check(
  'exe ar viltus paplašinājumu',
  validateFile({ name: 'a.jpg', size: 100, type: 'application/x-msdownload' }, 'avatar'),
  { code: 'wrong-type', allowed: 'jpeg, png, webp' }
)

check('avatāram skaita ierobežojuma nav', validateCount(99, 99, 'avatar'), null)

console.log('Storage ceļi')
check(
  'ceļš sākas ar user_id (RLS prasība)',
  buildStoragePath('user-123', jpg(10), 'abc'),
  'user-123/abc.jpg'
)
check(
  'ļaunprātīgs nosaukums neietekmē ceļu',
  buildStoragePath('user-123', { name: '../../etc/passwd', size: 10, type: 'image/png' }, 'xyz'),
  'user-123/xyz.png'
)
check('nezināms tips -> bin', extensionFor('application/zip'), 'bin')
check(
  'ceļš no publiskā URL',
  pathFromPublicUrl(
    'https://x.supabase.co/storage/v1/object/public/avatars/user-1/pic.jpg',
    'avatars'
  ),
  'user-1/pic.jpg'
)
check(
  'sveša bucket URL -> null',
  pathFromPublicUrl(
    'https://x.supabase.co/storage/v1/object/public/gallery/user-1/pic.jpg',
    'avatars'
  ),
  null
)

console.log('Profila pārbaudes')
const base: ProfileDraft = {
  slug: 'ilze-berzina',
  full_name: 'Ilze Bērziņa',
  tagline: 'Vadītājiem',
  bio: '',
  years_experience: '14',
  price_from: '100',
  price_to: '150',
  calendly_url: 'https://calendly.com/x',
  niches: ['bizness'],
  session_languages: ['lv'],
  is_published: false,
  has_contact: true,
  contacts_filled: true,
  consent_given: true,
}
check('derīgs melnraksts', validateProfile(base), {})
check('derīgs publicēts', validateProfile({ ...base, is_published: true }), {})
check(
  'tukšs vārds',
  validateProfile({ ...base, full_name: ' ' }).full_name,
  'Vārds ir obligāts.'
)
check(
  'cena no > līdz',
  validateProfile({ ...base, price_from: '200', price_to: '100' }).price_to,
  'Augšējai cenai jābūt lielākai par apakšējo.'
)
check(
  'vienāda cena drīkst',
  validateProfile({ ...base, price_from: '100', price_to: '100' }).price_to,
  undefined
)
check(
  'negatīva cena',
  validateProfile({ ...base, price_from: '-5' }).price_from,
  'Cenai jābūt skaitlim, kas nav negatīvs.'
)
check(
  'tukšas cenas drīkst',
  hasErrors(validateProfile({ ...base, price_from: '', price_to: '' })),
  false
)
check(
  'http saite nederīga',
  validateProfile({ ...base, calendly_url: 'http://calendly.com/x' }).calendly_url,
  'Jābūt pilnai https:// saitei.'
)
check(
  'nepilna saite nederīga',
  validateProfile({ ...base, calendly_url: 'calendly.com/x' }).calendly_url,
  'Jābūt pilnai https:// saitei.'
)
check(
  'tukša saite drīkst',
  validateProfile({ ...base, calendly_url: '' }).calendly_url,
  undefined
)
check(
  'pieredze 81 gads',
  validateProfile({ ...base, years_experience: '81' }).years_experience,
  'Jābūt veselam skaitlim no 0 līdz 80.'
)
check(
  'pieredze ar komatu',
  validateProfile({ ...base, years_experience: '5.5' }).years_experience,
  'Jābūt veselam skaitlim no 0 līdz 80.'
)
check(
  'publicēt bez jomas',
  validateProfile({ ...base, is_published: true, niches: [] }).niches,
  'Lai publicētu, izvēlies vismaz vienu jomu.'
)
check(
  'melnraksts bez jomas drīkst',
  validateProfile({ ...base, niches: [] }).niches,
  undefined
)
check('derīgs slug', validateProfile(base).slug, undefined)
check(
  'slug ar garumzīmi',
  validateProfile({ ...base, slug: 'ilze-bērziņa' }).slug,
  'Atļauti tikai mazie burti bez garumzīmēm, cipari un defises.'
)
check(
  'slug ar lielajiem burtiem',
  validateProfile({ ...base, slug: 'Ilze-Berzina' }).slug,
  'Atļauti tikai mazie burti bez garumzīmēm, cipari un defises.'
)
check(
  'slug ar atstarpi',
  validateProfile({ ...base, slug: 'ilze berzina' }).slug,
  'Atļauti tikai mazie burti bez garumzīmēm, cipari un defises.'
)
check(
  'slug ar slīpsvītru (ceļa uzbrukums)',
  validateProfile({ ...base, slug: '../admin' }).slug,
  'Atļauti tikai mazie burti bez garumzīmēm, cipari un defises.'
)
check(
  'slug ar defisi galā',
  validateProfile({ ...base, slug: 'ilze-' }).slug,
  'Atļauti tikai mazie burti bez garumzīmēm, cipari un defises.'
)
check(
  'slug par īsu',
  validateProfile({ ...base, slug: 'ab' }).slug,
  'Adresei jābūt vismaz 3 rakstzīmes garai.'
)
check(
  'publicēt bez valodas',
  validateProfile({ ...base, is_published: true, session_languages: [] })
    .session_languages,
  'Lai publicētu, izvēlies vismaz vienu valodu.'
)

check(
  'publicēt bez neviena kontakta',
  validateProfile({ ...base, is_published: true, has_contact: false }).has_contact,
  'Lai publicētu profilu, pievieno vismaz vienu saziņas veidu vai kalendāra saiti — citādi tevi neviens nevarēs uzrunāt.'
)
check(
  'melnraksts bez kontakta drīkst',
  validateProfile({ ...base, has_contact: false }).has_contact,
  undefined
)
check(
  'kontakti bez piekrišanas',
  validateProfile({ ...base, contacts_filled: true, consent_given: false }).consent_given,
  'Lai kontakti būtu redzami, jāapstiprina piekrišana.'
)
check(
  'nav kontaktu, nav vajadzīga piekrišana',
  validateProfile({ ...base, contacts_filled: false, consent_given: false }).consent_given,
  undefined
)

console.log('Kontakti')
const noContacts: ContactValues = {
  email: null, whatsapp: null, telegram: null,
  messenger_url: null, linkedin_url: null, instagram: null,
  other_label: null, other_value: null,
}

check('tukšs lauks ir atļauts', validateContact('email', ''), null)
check('derīgs e-pasts', validateContact('email', 'uldis@forgecore.lv'), null)
check('e-pasts bez @', validateContact('email', 'uldis.lv'), 'Nederīga e-pasta adrese.')
check('derīgs numurs ar atstarpēm', validateContact('whatsapp', '+371 20 123 456'), null)
check(
  'numurs par īsu',
  validateContact('whatsapp', '2834'),
  'Numuram jābūt starptautiskā formā, piem. +371 20 123 456.'
)
check('telegram ar @', validateContact('telegram', '@uldisorups'), null)
check('telegram kā saite', validateContact('telegram', 'https://t.me/uldisorups'), null)
check(
  'telegram par īsu',
  validateContact('telegram', 'abc'),
  'Lietotājvārds: 5–32 rakstzīmes, tikai burti, cipari un _.'
)
check('http messenger nederīgs', validateContact('messenger', 'http://m.me/x'), 'Jābūt pilnai https:// saitei.')
check('https messenger derīgs', validateContact('messenger', 'https://m.me/x'), null)

check(
  'Instagram: @vards -> vards',
  normalizeInstagram('@zaigas.kokle'),
  'zaigas.kokle'
)
check(
  'Instagram: pilna saite -> vards',
  normalizeInstagram('https://www.instagram.com/zaigas.kokle/'),
  'zaigas.kokle'
)
check('Instagram: derīgs lietotājvārds', validateContact('instagram', 'zaigas.kokle'), null)
check(
  'Instagram: atstarpe nav atļauta',
  validateContact('instagram', 'zaiga kokle') !== null,
  true
)
check(
  'Instagram saite tiek uzbūvēta',
  buildContactLinks({ ...noContacts, instagram: '@zaigas.kokle' })[0].href,
  'https://instagram.com/zaigas.kokle'
)

check('numura tīrīšana', normalizePhone('+371 20 123 456'), '37120123456')
check('telegram tīrīšana no saites', normalizeTelegram('https://t.me/uldis'), 'uldis')
check('telegram tīrīšana no @', normalizeTelegram('@uldis'), 'uldis')

check('bez kontaktiem nav saišu', buildContactLinks(noContacts), [])
check('bez kontaktiem hasAnyContact', hasAnyContact(noContacts), false)

check(
  'WhatsApp saite',
  buildContactLinks({ ...noContacts, whatsapp: '+371 20 123 456' })[0].href,
  'https://wa.me/37120123456'
)
check(
  'e-pasta saite',
  buildContactLinks({ ...noContacts, email: 'uldis@forgecore.lv' })[0].href,
  'mailto:uldis@forgecore.lv'
)
check(
  'Telegram saite',
  buildContactLinks({ ...noContacts, telegram: '@uldis_o' })[0].href,
  'https://t.me/uldis_o'
)
check(
  'nederīgs numurs saitē neparādās',
  buildContactLinks({ ...noContacts, whatsapp: '123' }),
  []
)
check(
  'brīvais kanāls ar saiti',
  buildContactLinks({ ...noContacts, other_label: 'Signal', other_value: 'https://signal.me/x' })[0],
  { kind: 'other', label: 'Signal', href: 'https://signal.me/x', external: true }
)
check(
  'divi kanāli, WhatsApp pirmais',
  buildContactLinks({ ...noContacts, email: 'a@b.lv', whatsapp: '+37120123456' }).map((l) => l.kind),
  ['whatsapp', 'email']
)

console.log('Meklēšanas filtrs')

const coach = (over: Partial<CoachCardData>): CoachCardData => ({
  id: 'x', slug: 'x', full_name: 'Testa Cilvēks', tagline: null,
  avatar_url: null, qualification: null, is_verified: false,
  years_experience: null, session_languages: ['lv'], price_tier: 'free',
  price_from: null, price_to: null, niches: [], teaching_format: 'remote',
  region_slug: null, city: null, experience_kinds: [], is_background: false,
  profile_views: 0, created_at: '2026-01-01T00:00:00Z',
  avg_rating: null, review_count: 0, ...over,
})

const sphereMap = {
  kokle: 'muzika', bungas: 'muzika',
  matematika: 'skola', 'kouc-dzive': 'koucings',
}

const koklePasniedzejs = coach({
  full_name: 'Zaiga', niches: ['kokle'],
  teaching_format: 'in_person', region_slug: 'kurzeme',
  experience_kinds: ['masterclass', 'experience'],
})
const matZoom = coach({
  full_name: 'Andris', niches: ['matematika'],
  teaching_format: 'remote', region_slug: 'riga',
})
const bungas = coach({
  full_name: 'Mareks', niches: ['bungas'],
  teaching_format: 'hybrid', region_slug: 'riga',
})
const visi = [koklePasniedzejs, matZoom, bungas]
const nicheNames = { kokle: 'Kokle', bungas: 'Bungas', matematika: 'Matemātika' }
const names = (f: typeof EMPTY_FILTERS, list = visi) =>
  filterCoaches(list, f, sphereMap, nicheNames).map((c) => c.full_name)

check('bez filtriem visi', names(EMPTY_FILTERS), ['Zaiga', 'Andris', 'Mareks'])
check('sfēra mūzika', names({ ...EMPTY_FILTERS, sphere: 'muzika' }), ['Zaiga', 'Mareks'])
check('meklē pēc prasmes nosaukuma', names({ ...EMPTY_FILTERS, query: 'kokle' }), ['Zaiga'])
check('meklē pēc pilsētas', names({ ...EMPTY_FILTERS, query: 'kurzeme' }), ['Zaiga'])
check('divi vārdi — abiem jāsakrīt', names({ ...EMPTY_FILTERS, query: 'kokle rīga' }), [])
check('formāts klātienē', names({ ...EMPTY_FILTERS, format: 'in_person' }), ['Zaiga'])
check(
  'reģions Kurzeme — attālinātais Andris arī der',
  names({ ...EMPTY_FILTERS, region: 'kurzeme' }),
  ['Zaiga', 'Andris']
)
check(
  'Kurzeme + klātienē — Andris izkrīt',
  names({ ...EMPTY_FILTERS, region: 'kurzeme', format: 'in_person' }),
  ['Zaiga']
)
check(
  'Rīga — Zaiga izkrīt, viņa māca tikai Kurzemē klātienē',
  names({ ...EMPTY_FILTERS, region: 'riga' }),
  ['Andris', 'Mareks']
)

console.log('Gudrā meklēšana')
check('bez garumzīmēm', normalize('Grāmatvedība, Rīgā!'), 'gramatvediba riga')
check('sakne: kokles', stem('kokles'), 'kokl')
check('sakne: friziera', stem('friziera'), 'frizier')
check('īsu vārdu negriež', stem('riga'), 'riga')
check(
  'izlaiž "skolotājs" un "un"',
  parseQuery('kokles skolotājs un Rīgā').map((t) => t.raw),
  ['kokles', 'riga']
)
check('locījums: kokles', names({ ...EMPTY_FILTERS, query: 'kokles' }), ['Zaiga'])
check('lielie burti', names({ ...EMPTY_FILTERS, query: 'KOKLE' }), ['Zaiga'])
check('bez garumzīmēm', names({ ...EMPTY_FILTERS, query: 'matematika' }), ['Andris'])
check('viena pārrakstīšanās', names({ ...EMPTY_FILTERS, query: 'matemātka' }), ['Andris'])
check('vēl raksta: "kok"', names({ ...EMPTY_FILTERS, query: 'kok' }), ['Zaiga'])
check('"kokles stundas" — stundas neko nesašaurina', names({ ...EMPTY_FILTERS, query: 'kokles stundas' }), ['Zaiga'])
check('tikai "skolotājs" — der visi', names({ ...EMPTY_FILTERS, query: 'skolotājs' }), ['Zaiga', 'Andris', 'Mareks'])
check('meistarklase no lauka, ne teksta', names({ ...EMPTY_FILTERS, query: 'meistarklases' }), ['Zaiga'])
check('attālināti — arī kombinētais', names({ ...EMPTY_FILTERS, query: 'attālināti' }), ['Andris', 'Mareks'])
check('nekā līdzīga — tukšs', names({ ...EMPTY_FILTERS, query: 'zapte' }), [])
check(
  'nozares nosaukums atrod visus tajā',
  filterCoaches(visi, { ...EMPTY_FILTERS, query: 'mūzikā' }, sphereMap, nicheNames, {
    muzika: 'Mūzika un skaņa', skola: 'Skola un eksāmeni',
  }).map((c) => c.full_name),
  ['Zaiga', 'Mareks']
)
const koucs = coach({ full_name: 'Inese', niches: ['kouc-dzive'] })
check(
  'sinonīms: coach -> kouč',
  filterCoaches([koucs, matZoom], { ...EMPTY_FILTERS, query: 'coach' }, sphereMap, {}).map((c) => c.full_name),
  ['Inese']
)
check(
  'tuvākie: "kokle rīga" — kokle Kurzemē un visi Rīgā',
  closestCoaches(visi, { ...EMPTY_FILTERS, query: 'kokle rīga' }, sphereMap, nicheNames).map((c) => c.full_name),
  ['Zaiga', 'Andris', 'Mareks']
)
check(
  'tuvākie: vienam vārdam nav ko piedāvāt',
  closestCoaches(visi, { ...EMPTY_FILTERS, query: 'zapte' }, sphereMap, nicheNames),
  []
)
const grupas = [{ value: 'kokle', label: 'Kokle', sphere: 'muzika' }]
const sferas = [{ value: 'muzika', label: 'Mūzika un skaņa' }]
check('ieteikums: nozare ar kokli', suggestedSpheres('kokles', grupas, sferas, new Set(['muzika'])), ['muzika'])
check('ieteikums: tukšu nozari neiesaka', suggestedSpheres('kokles', grupas, sferas, new Set()), [])

/* Visa Latvija — kurš brauc uz visurieni, der katram novadam */
const visurEsosais = coach({
  full_name: 'Ilze', niches: ['kokle'],
  teaching_format: 'in_person', region_slug: 'visa-latvija',
})
const perNovadu = (r: string, saraksts = [koklePasniedzejs, visurEsosais]) =>
  filterCoaches(saraksts, { ...EMPTY_FILTERS, region: r }, sphereMap, nicheNames)
    .map((c) => c.full_name)

check('Kurzeme: "Visa Latvija" arī der', perNovadu('kurzeme'), ['Zaiga', 'Ilze'])
check('Latgale: paliek tikai "Visa Latvija"', perNovadu('latgale'), ['Ilze'])
check('meklējot "Visa Latvija", novadnieks nerādās', perNovadu('visa-latvija'), ['Ilze'])
check(
  'meklējot "Visa Latvija", attālinātais der',
  perNovadu('visa-latvija', [matZoom, visurEsosais]),
  ['Andris', 'Ilze']
)

check('meistarklases', names({ ...EMPTY_FILTERS, experience: 'masterclass' }), ['Zaiga'])
// Zaiga rīko divas lietas no četrām — abas viņu atrod, pārējās ne
check('pieredzes', names({ ...EMPTY_FILTERS, experience: 'experience' }), ['Zaiga'])
check('kursi — neviens tādus nerīko', names({ ...EMPTY_FILTERS, experience: 'course' }), [])
check('retrīti — neviens tādus nerīko', names({ ...EMPTY_FILTERS, experience: 'retreat' }), [])

// Tieši tāpēc ķeksītis kļuva par četrām izvēlēm: retrīts nav meistarklase
const retritaRikotajs = coach({
  full_name: 'Baiba',
  experience_kinds: ['retreat', 'course'],
})
check(
  'retrītu filtrs atrod tikai retrīta rīkotāju',
  names({ ...EMPTY_FILTERS, experience: 'retreat' }, [retritaRikotajs, koklePasniedzejs]),
  ['Baiba']
)
check(
  'meistarklašu filtrs to pašu cilvēku neatrod',
  names({ ...EMPTY_FILTERS, experience: 'masterclass' }, [retritaRikotajs]),
  []
)

/*
 * Kvalifikācija. "Nav norādīts" ir īsta izvēle, ne tukšums: klients, kurš
 * meklē sertificētu cilvēku, nedrīkst dabūt tos, par kuriem tas nav zināms.
 */
const kvalificetie = [
  coach({ full_name: 'Sertificēta', qualification: 'certified' }),
  coach({ full_name: 'Bez papīra', qualification: 'none' }),
  coach({ full_name: 'Mācās', qualification: 'studying' }),
  coach({ full_name: 'Klusē', qualification: null }),
]

check(
  'kvalifikācija: sertificēts',
  names({ ...EMPTY_FILTERS, qualification: 'certified' }, kvalificetie),
  ['Sertificēta']
)
check(
  'kvalifikācija: sertifikāta nav',
  names({ ...EMPTY_FILTERS, qualification: 'none' }, kvalificetie),
  ['Bez papīra']
)
check(
  'kvalifikācija: mācās',
  names({ ...EMPTY_FILTERS, qualification: 'studying' }, kvalificetie),
  ['Mācās']
)
check(
  'kvalifikācija: nav norādīts atrod tikai klusētājus',
  names({ ...EMPTY_FILTERS, qualification: 'unknown' }, kvalificetie),
  ['Klusē']
)
check(
  'bez kvalifikācijas filtra ir visi',
  names(EMPTY_FILTERS, kvalificetie),
  ['Sertificēta', 'Bez papīra', 'Mācās', 'Klusē']
)

check('budžets: bezmaksas', names({ ...EMPTY_FILTERS, budget: 'free' }), ['Zaiga', 'Andris', 'Mareks'])
check(
  'sfēra + reģions kopā',
  names({ ...EMPTY_FILTERS, sphere: 'muzika', region: 'riga' }),
  ['Mareks']
)
check('meklēšana pēc vārda', names({ ...EMPTY_FILTERS, query: 'zaig' }), ['Zaiga'])

console.log('Budžets')

const dargs  = coach({ full_name: 'Dārgs',  price_tier: 'premium', price_from: 100, price_to: 150 })
const lets   = coach({ full_name: 'Lēts',   price_tier: 'affordable', price_from: 20, price_to: 30 })
const bezmaksas = coach({ full_name: 'Bezmaksas', price_tier: 'free' })
const nezinams  = coach({ full_name: 'Nezināms', price_tier: 'mid', price_from: null, price_to: null })
const cenas = [dargs, lets, bezmaksas, nezinams]
const perCenu = (f: Partial<typeof EMPTY_FILTERS>) =>
  filterCoaches(cenas, { ...EMPTY_FILTERS, ...f }, {}, {}).map((c) => c.full_name)

check('tikai bezmaksas', perCenu({ budget: 'free' }), ['Bezmaksas'])
check('tikai par maksu', perCenu({ budget: 'paid' }), ['Dārgs', 'Lēts', 'Nezināms'])
check(
  'budžets līdz 50 — dārgais izkrīt',
  perCenu({ budgetTo: '50' }),
  ['Lēts', 'Bezmaksas', 'Nezināms']
)
check(
  'budžets no 80 — lētais izkrīt',
  perCenu({ budgetFrom: '80' }),
  ['Dārgs', 'Bezmaksas', 'Nezināms']
)
check(
  'diapazons 25-40 ķer to, kas pārklājas',
  perCenu({ budgetFrom: '25', budgetTo: '40' }),
  ['Lēts', 'Bezmaksas', 'Nezināms']
)
check(
  'bez budžeta visi paliek',
  perCenu({}),
  ['Dārgs', 'Lēts', 'Bezmaksas', 'Nezināms']
)

console.log('Meklēšana notīra filtrus')
check(
  'filtri notīrīti, meklējamais paliek',
  filtersOnNewSearch('kokle'),
  { ...EMPTY_FILTERS, query: 'kokle' }
)

console.log('Profila meta apraksts')
{
  const kategorijas = { 'kouc-bizness': 'Biznesa koučings', bizness: 'Bizness & vadība' }

  check(
    'tagline + divas nozares + pilsēta ietilpst',
    assembleProfileDetails({
      tagline: 'ICF koučs un mentors',
      niches: ['bizness', 'kouc-bizness'],
      categoryNames: kategorijas,
      city: 'Rīga',
      maxLength: 110,
    }),
    'ICF koučs un mentors. Bizness & vadība, Biznesa koučings, Rīga'
  )

  check(
    'bez pilsētas — tikai nozares',
    assembleProfileDetails({
      tagline: 'ICF koučs un mentors',
      niches: ['bizness'],
      categoryNames: kategorijas,
      city: null,
      maxLength: 110,
    }),
    'ICF koučs un mentors. Bizness & vadība'
  )

  check(
    'nezināms nozares slug tiek izlaists klusi',
    assembleProfileDetails({
      tagline: 'Māca ko citu',
      niches: ['nav-tadas-nozares'],
      categoryNames: kategorijas,
      city: null,
      maxLength: 110,
    }),
    'Māca ko citu'
  )

  check(
    'par garš ar pilsētu — pilsēta atkrīt, nozares paliek',
    assembleProfileDetails({
      tagline: 'Ilgtspējas meistarklases uzņēmumiem, komandām un pašvaldībām',
      niches: ['bizness', 'kouc-bizness'],
      categoryNames: kategorijas,
      city: 'Ļoti gara pilsētas nosaukuma virkne',
      maxLength: 100,
    }),
    'Ilgtspējas meistarklases uzņēmumiem, komandām un pašvaldībām. Bizness & vadība, Biznesa koučings'
  )

  check(
    'pati tagline par garu — apgriež pa vārdu, bez pieturzīmes galā',
    /[.…!?,;:]$/.test(
      assembleProfileDetails({
        tagline: 'Šī ir ļoti gara tagline, kas nekādi neietilpst atvēlētajā vietā pat bez papildu informācijas',
        niches: [],
        categoryNames: {},
        city: null,
        maxLength: 40,
      })
    ),
    false
  )

  // Veidne aiz šī pati liek punktu — citādi sanāca "..pielietojumu.."
  check(
    'tagline ar punktu galā — punkts noņemts',
    assembleProfileDetails({
      tagline: 'Konsultēju par lentēm un to pielietojumu.',
      niches: [],
      categoryNames: {},
      city: null,
      maxLength: 110,
    }),
    'Konsultēju par lentēm un to pielietojumu'
  )

  check(
    'rezultāts nekad nepārsniedz maxLength',
    assembleProfileDetails({
      tagline: 'Šī ir ļoti gara tagline, kas nekādi neietilpst atvēlētajā vietā',
      niches: [],
      categoryNames: {},
      city: null,
      maxLength: 40,
    }).length <= 40,
    true
  )
}

console.log('Kārtošana')

const NOW = new Date('2026-08-27T12:00:00Z').getTime()
const days = (n: number) => new Date(NOW - n * 86400000).toISOString()

const vecsPopulars = coach({ full_name: 'Vecs populārs', profile_views: 500, created_at: days(200), avg_rating: 4.2, review_count: 30 })
const vecsKluss    = coach({ full_name: 'Vecs kluss',    profile_views: 10,  created_at: days(200), avg_rating: 5, review_count: 2 })
const jauns        = coach({ full_name: 'Jauns',         profile_views: 0,   created_at: days(3) })
const bezAtsauksmem= coach({ full_name: 'Bez atsauksmēm',profile_views: 300, created_at: days(100), avg_rating: null, review_count: 0 })
const visiK = [vecsKluss, vecsPopulars, jauns, bezAtsauksmem]
const kartots = (k: 'popular' | 'rated' | 'newest') =>
  sortCoaches(visiK, k, NOW).map((c) => c.full_name)

check(
  'populārākie: jaunais paceļas augšā, tad pēc skatījumiem',
  kartots('popular'),
  ['Jauns', 'Vecs populārs', 'Bez atsauksmēm', 'Vecs kluss']
)
check(
  'labāk novērtētie: bez atsauksmēm iet uz beigām',
  kartots('rated'),
  ['Vecs kluss', 'Vecs populārs', 'Jauns', 'Bez atsauksmēm']
)
check(
  'jaunākie: tikai pēc datuma',
  kartots('newest'),
  ['Jauns', 'Bez atsauksmēm', 'Vecs kluss', 'Vecs populārs']
)
check(
  'kārtošana neizmaina sākotnējo masīvu',
  (() => { sortCoaches(visiK, 'newest', NOW); return visiK[0].full_name })(),
  'Vecs kluss'
)
check(
  'divi jauni savā starpā pēc skatījumiem',
  sortCoaches(
    [coach({ full_name: 'A', profile_views: 1, created_at: days(2) }),
     coach({ full_name: 'B', profile_views: 9, created_at: days(1) })],
    'popular', NOW
  ).map((c) => c.full_name),
  ['B', 'A']
)

/* Neitrālā kārtība — cilvēks kārtošanu nav izvēlējies */
const neitrali = [
  coach({ id: 'a', full_name: 'A' }),
  coach({ id: 'b', full_name: 'B' }),
  coach({ id: 'c', full_name: 'C' }),
  coach({ id: 'd', full_name: 'D' }),
]
const D0 = Date.UTC(2026, 0, 1)
const DIENA = 86_400_000
const kartiba = (n: number) => sortCoaches(neitrali, 'none', n).map((c) => c.full_name)

check('pēc noklusējuma kārtošana nav izvēlēta', EMPTY_FILTERS.sort, 'none')
check('bez kārtošanas neviens nepazūd', [...kartiba(D0)].sort(), ['A', 'B', 'C', 'D'])
check('bez kārtošanas dienas laikā secība nemainās', kartiba(D0 + 3 * 3_600_000), kartiba(D0))
check(
  'bez kārtošanas nākamajās dienās secība mainās',
  [1, 2, 3, 4, 5].some(
    (d) => JSON.stringify(kartiba(D0 + d * DIENA)) !== JSON.stringify(kartiba(D0))
  ),
  true
)
check(
  'neitrālā kārtošana neizmaina sākotnējo masīvu',
  (() => { sortCoaches(neitrali, 'none', D0); return neitrali[0].full_name })(),
  'A'
)

/*
 * Fona profili — mūsu pašu, liktie iekšā, lai tukša vietne neizskatītos
 * pamesta. Tie nedrīkst aizņemt vietu augšā nevienā kārtošanā.
 */
console.log('Fona profili')
{
  const fons = coach({
    full_name: 'Fons', is_background: true,
    profile_views: 9999, created_at: days(1),
    avg_rating: 5, review_count: 99,
  })
  const istais = coach({
    full_name: 'Īstais', profile_views: 1, created_at: days(300),
    avg_rating: 1, review_count: 1,
  })
  const pari = [fons, istais]
  const kartibā = (k: 'none' | 'popular' | 'rated' | 'newest') =>
    sortCoaches(pari, k, NOW).map((c) => c.full_name)

  // Fonam ir labākie skaitļi visās kategorijās, un tomēr tas ir pēdējais
  check('fons pēdējais: bez kārtošanas', kartibā('none'), ['Īstais', 'Fons'])
  check('fons pēdējais: populārākie', kartibā('popular'), ['Īstais', 'Fons'])
  check('fons pēdējais: labāk novērtētie', kartibā('rated'), ['Īstais', 'Fons'])
  check('fons pēdējais: jaunākie', kartibā('newest'), ['Īstais', 'Fons'])
}

/*
 * Neizvēlētā kārtībā jaunie iet pa priekšu. Tā ir vienīgā vieta, kur
 * cilvēks neko nav lūdzis, un jaunam profilam tā ir vienīgā iespēja tikt
 * pamanītam.
 */
console.log('Jaunie profili priekšgalā')
{
  const jaunais = coach({ id: 'z', full_name: 'Jaunais', created_at: days(5) })
  const vecais  = coach({ id: 'a', full_name: 'Vecais',  created_at: days(100) })
  check(
    'jaunais pirms vecā, lai ko rādītu dienas jaucējkods',
    sortCoaches([vecais, jaunais], 'none', NOW).map((c) => c.full_name),
    ['Jaunais', 'Vecais']
  )
  check('19 dienas vēl ir jauns', isNewProfile(days(19), NOW), true)
  check('21 diena vairs nav jauns', isNewProfile(days(21), NOW), false)
}

console.log('Bilžu samazināšana')
check('4000x3000 -> 320 pa garāko malu', fitWithin(4000, 3000), { width: 320, height: 240 })
check('vertikāla bilde griežas pareizi', fitWithin(1080, 1920), { width: 180, height: 320 })
check('kvadrāts paliek kvadrāts', fitWithin(2000, 2000), { width: 320, height: 320 })
check('mazu bildi nepalielinām', fitWithin(200, 120), { width: 200, height: 120 })
check('tieši uz robežas nemainās', fitWithin(320, 200), { width: 320, height: 200 })
check('ļoti šaura josla nesarūk līdz nullei', fitWithin(5000, 3), { width: 320, height: 1 })

check('nosaukums maina paplašinājumu', renameFor('IMG_1234.HEIC', 'image/webp'), 'IMG_1234.webp')
check('jpeg atkāpšanās variants', renameFor('bilde.png', 'image/jpeg'), 'bilde.jpg')
check('nosaukums bez punkta', renameFor('bilde', 'image/webp'), 'bilde.webp')

console.log('Pieteikšanās kļūdas')
check(
  'nepareiza parole',
  authErrorKey('Invalid login credentials'),
  'errInvalidCredentials'
)
check(
  'adrese jau reģistrēta',
  authErrorKey('User already registered'),
  'errAlreadyRegistered'
)
check(
  'adrese nav apstiprināta',
  authErrorKey('Email not confirmed'),
  'errNotConfirmed'
)
check(
  'Supabase bremzē — arī "For security purposes"',
  authErrorKey('For security purposes, you can only request this after 27 seconds.'),
  'errRateLimited'
)
check('vāja parole', authErrorKey('Password should be at least 6 characters'), 'errWeakPassword')
check('nepazīstamu kļūdu rādām, kāda tā ir', authErrorKey('Something odd'), null)
check('lielie burti netraucē', authErrorKey('INVALID LOGIN CREDENTIALS'), 'errInvalidCredentials')

check('septiņas zīmes par īsu', passwordTooShort('1234567'), true)
check('astoņas zīmes der', passwordTooShort('12345678'), false)
check('tukša parole par īsu', passwordTooShort(''), true)


// ---------- Tēmu lapas ----------

const topicTax = {
  spheres: [
    { value: 'koucings', label: 'Koučings' },
    { value: 'nauda', label: 'Bizness' },
    { value: 'cits', label: 'Cits' },
  ],
  groups: [
    { value: 'kouc-bizness', label: 'Biznesa koučings', sphere: 'koucings' },
    { value: 'kouc-dzive', label: 'Dzīves koučings', sphere: 'koucings' },
    { value: 'finanses', label: 'Finanses', sphere: 'nauda' },
    { value: 'cits-prasme', label: 'Cita prasme', sphere: 'cits' },
  ],
  regions: [
    { value: 'riga', label: 'Rīga' },
    { value: 'latgale', label: 'Latgale' },
  ],
}
const tA = coach({ id: 'a', niches: ['kouc-bizness', 'finanses'], region_slug: 'riga' })
const tB = coach({ id: 'b', niches: ['kouc-bizness', 'cits-prasme'], region_slug: null })
const tC = coach({ id: 'c', niches: ['finanses'], region_slug: 'riga' })
const tD = coach({ id: 'd', niches: ['kouc-bizness'], region_slug: 'riga', is_background: true })
const topicIdx = buildTopicIndex([tA, tB, tC, tD], topicTax)

check(
  'tēmas ar skaitu, tukšās ārā',
  topicIdx.groups.map((g) => [g.slug, g.count]),
  [['kouc-bizness', 3], ['finanses', 2]]
)
check(
  'nozare skaita profilus, ne tēmas',
  topicIdx.spheres.map((g) => [g.slug, g.count]),
  [['koucings', 3], ['nauda', 2]]
)
check('"Cits" lapu nesaņem', topicIdx.spheres.some((s) => s.slug === 'cits'), false)
check('tukšs reģions lapu nesaņem', topicIdx.regions.map((r) => r.slug), ['riga'])
check('tēmas adrese', topicPath('tema', 'kouc-bizness'), '/tema/kouc-bizness')
check('kodēts slug atkodēts', decodeSlug('val-ang%C4%BCu'), 'val-angļu')
check('nederīgs kodējums neiet bojā', decodeSlug('%E0%A4%A'), '%E0%A4%A')
check(
  'saistītās tēmas bez pašas',
  relatedTopics([tA, tC], topicIdx, 'finanses').map((r) => r.slug),
  ['kouc-bizness']
)
check(
  'līdzīgie: kopīga tēma pirms kopīgas vietas, fons pēdējais, sevis nav',
  similarCoaches(tA, [tA, tB, tC, tD], { 'kouc-bizness': 'koucings', finanses: 'nauda' }).map(
    (c) => c.id
  ),
  ['c', 'b', 'd']
)


// ---------- Vietnes kods ----------

const clarity = `<script type="text/javascript">
    (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script", "yt4ixc7t53");
</script>`
check('Clarity kodā meta tagu nav', extractMetaTags(clarity), [])
check('Clarity kods paliek neskarts', withoutMetaTags(clarity), clarity)
check(
  'Google verifikācija izvilkta',
  extractMetaTags('<meta name="google-site-verification" content="abc123" />'),
  [{ name: 'google-site-verification', content: 'abc123' }]
)
check(
  'Facebook property ar vienpēdiņām',
  extractMetaTags("<meta property='fb:app_id' content='42'>"),
  [{ property: 'fb:app_id', content: '42' }]
)
check('meta bez content ignorēts', extractMetaTags('<meta name="x">'), [])
check('meta charset ignorēts', extractMetaTags('<meta charset="utf-8">'), [])
check(
  'meta izņemts, skripts paliek',
  withoutMetaTags('<meta name="a" content="b">\n<script>x()</script>'),
  '<script>x()</script>'
)


// ---------- Mērķētā atsvaidzināšana ----------

check(
  'profila lapas: pats, sākumlapa, tēmas, vieta, nozares',
  profilePaths([{ slug: 'inesestade', niches: ['kouc-bizness', 'bizness'], region_slug: 'riga' }], ['koucings', 'nauda']),
  ['/', '/mentori', '/kouci', '/cenas', '/inesestade', '/tema/kouc-bizness', '/tema/bizness', '/vieta/riga', '/nozare/koucings', '/nozare/nauda']
)
check(
  'vecā un jaunā adrese bez dublikātiem',
  profilePaths(
    [
      { slug: 'jauna', niches: ['finanses'], region_slug: null },
      { slug: 'veca', niches: ['finanses', 'karjera'], region_slug: null },
    ],
    []
  ),
  ['/', '/mentori', '/kouci', '/cenas', '/jauna', '/tema/finanses', '/veca', '/tema/karjera']
)
check(
  'bīstams slug netiek atsvaidzināts',
  profilePaths([{ slug: '../admin', niches: ['a/b'], region_slug: '' }], []),
  ['/', '/mentori', '/kouci', '/cenas']
)
check('latviešu burti slugā der', profilePaths([{ slug: 'x', niches: ['val-angļu'], region_slug: null }], []), ['/', '/mentori', '/kouci', '/cenas', '/x', '/tema/val-angļu'])
check('iepriekšējais — nederīgs', parsePrevious('x'), null)
check(
  'iepriekšējais — tēmas tikai virknes, līdz 10',
  parsePrevious({ slug: 'a', niches: ['x', 5, 'y'], region_slug: 3 }),
  { slug: 'a', niches: ['x', 'y'], region_slug: null }
)

const fmt = (p: string) => `Liene Busele — ${p}`
check(
  'virsraksts: īsa tagline paliek',
  firstFitting(fmt, ['Biznesa koučs', 'Koučings, Rīga'], 46),
  'Liene Busele — Biznesa koučs'
)
check(
  'virsraksts: gara tagline → tēma un pilsēta',
  firstFitting(fmt, ['Palīdzu īpašniekiem un vadītājiem pelnīt vairāk', 'Biznesa koučings, Rīga', 'Sertificēts'], 46),
  'Liene Busele — Biznesa koučings, Rīga'
)
check(
  'virsraksts: tukšas daļas izlaiž',
  firstFitting(fmt, [null, '  ', 'Koučings'], 46),
  'Liene Busele — Koučings'
)
check(
  'virsraksts: nekas neietilpst → pēdējais',
  firstFitting(fmt, ['x'.repeat(60), 'y'.repeat(60)], 46),
  fmt('y'.repeat(60))
)
check('zīmols: īsam virsrakstam sufikss', titleWithBrand('Raksti'), 'Raksti')
check('zīmols: garam bez sufiksa', titleWithBrand('x'.repeat(50)), { absolute: 'x'.repeat(50) })

console.log('\nVirsrakstu un aprakstu garums')
check('pie kola', shortenTitle('Mākslīgā intelekta apmācības darbiniekiem: kā ieviest MI uzņēmumā bez haosa', 60), 'Mākslīgā intelekta apmācības darbiniekiem')
check('par īsu daļu pirms kola neņem', shortenTitle('Stress darbā: ' + 'vārds '.repeat(12), 60).startsWith('Stress darbā: vārds'), true)
check('komats nav robeža', shortenTitle('ICF sertifikācija: ko nozīmē ACC, PCC un MCC un vai koučam tā vajadzīga', 60) === 'ICF sertifikācija: ko nozīmē ACC', false)
check('pa vārdiem bez karājoša saikļa', shortenTitle('Kam mēs kā vadītāji visbiežāk uzticam vēl vienu uzdevumu kad pašiem kaut kas', 60), 'Kam mēs kā vadītāji visbiežāk uzticam vēl vienu uzdevumu')
check('nekad virs 60', (titleWithBrand('a '.repeat(80)) as { absolute: string }).absolute.length <= 60, true)
check('īsais raksta virsraksts', postSeoTitle('Kā izvēlēties psihologu: 7 jautājumi pirms pirmās konsultācijas'), 'Kā izvēlēties psihologu: 7 jautājumi')
check('nezināms virsraksts paliek', postSeoTitle('Cits virsraksts'), 'Cits virsraksts')
check('apraksts īss paliek', fitDescription('  Īss   apraksts. '), 'Īss apraksts.')
check('tukšs apraksts', fitDescription(''), undefined)
const longDesc = 'Pirmais teikums ir pietiekami garš, lai ar to vien pietiktu apraksta minimumam, kas ir simt divdesmit zīmes garš teksts. Otrais teikums vairs neietilpst limitā, jo tas ir krietni par garu.'
check('pa teikumiem', fitDescription(longDesc), 'Pirmais teikums ir pietiekami garš, lai ar to vien pietiktu apraksta minimumam, kas ir simt divdesmit zīmes garš teksts.')
check('MentorMe.lv nav teikuma beigas', fitDescription('MentorMe.lv ir ' + 'vārds '.repeat(40))!.startsWith('MentorMe.lv ir'), true)
const cut = fitDescription('Īss. ' + 'garš vārds '.repeat(30))!
check('pa vārdiem ar daudzpunkti', cut.length <= 160 && cut.endsWith('…'), true)
check('og locale', [ogLocale('lv'), ogLocale('ru'), ogLocale('xx')], ['lv_LV', 'ru_RU', 'lv_LV'])

const faqMd = `Ievads.

## Kas ir koučs

Teksts.

## Biežāk uzdotie jautājumi

**Cik maksā?**
No 15 līdz 50 eiro. Sk. [cenas](/blog/x).

**Vai var attālināti?**
Jā.
Arī klātienē.

**Bez atbildes?**

## Nobeigums

**Šis nav jautājums?**
Nē.`
check('BUJ: pāri no sadaļas', extractFaq(faqMd), [
  ['Cik maksā?', 'No 15 līdz 50 eiro. Sk. cenas.'],
  ['Vai var attālināti?', 'Jā. Arī klātienē.'],
])
check('BUJ: bez sadaļas tukšs', extractFaq('## Cits\n\n**A?**\nB'), [])
check('FAQ angliski', extractFaq('## Frequently asked questions\n\n**How much?**\nFrom 30 euros.'), [['How much?', 'From 30 euros.']])
check('FAQ krieviski', extractFaq('## Часто задаваемые вопросы\n\n**Сколько стоит?**\nОт 30 евро.'), [['Сколько стоит?', 'От 30 евро.']])

// Meklēšana pēc visa profila
{
  const base = { id: 'x', slug: 'x', avatar_url: null, qualification: null, is_verified: false,
    years_experience: null, session_languages: [], price_tier: 'mid', price_from: null, price_to: null,
    teaching_format: 'remote', region_slug: null, city: null, experience_kinds: [], is_background: false,
    avg_rating: null, review_count: 0, profile_views: 0, created_at: '2026-01-01T00:00:00Z' }
  const people = [
    { ...base, id: 'a', full_name: 'Anna', tagline: 'Kokles skolotāja', niches: ['kokle'], bio: null },
    { ...base, id: 'b', full_name: 'Bruno', tagline: 'Uzņēmējs', niches: ['bizness'], bio: 'Palīdzu ar kiberdrošību un datu aizsardzību.' },
    { ...base, id: 'c', full_name: 'Cilda', tagline: 'Ādas māksliniece', niches: ['adas-darbi'], bio: null },
    { ...base, id: 'd', full_name: 'Dace', tagline: 'Mākslīgā intelekta apmācības', niches: ['mi'], bio: null },
    { ...base, id: 'e', full_name: 'Ēriks', tagline: 'Koučs', niches: ['kouc-dzive'], bio: 'Kokle ir mans hobijs.' },
  ] as unknown as CoachCardData[]
  const names = { kokle: 'Kokle', bizness: 'Bizness', 'adas-darbi': 'Ādas darbi', mi: 'Mākslīgais intelekts', 'kouc-dzive': 'Dzīves koučings' }
  const find = (q: string) =>
    rankByRelevance(filterCoaches(people, { ...EMPTY_FILTERS, query: q }, {}, names, {}), q, {}, names, {}).map((p) => p.id)
  check('meklē: teikums "gribu iemācīties spēlēt kokli"', find('gribu iemācīties spēlēt kokli'), ['a', 'e'])
  check('meklē: aprakstā atrod, bet zemāk', find('kokle'), ['a', 'e'])
  check('meklē: tikai aprakstā', find('kiberdrošība'), ['b'])
  check('meklē: AI nav māksliniece', find('AI'), ['d'])
  check('meklē: chatgpt -> MI', find('chatgpt'), ['d'])
  check('meklē: māksla nav MI', find('māksla'), ['c'])
  check('tukša tēma', emptyTopics('kokles', [{ value: 'kokle', label: 'Kokle' }], new Set()), ['Kokle'])
}

const roleBase = { niches: [] as string[], tagline: null as string | null, bio: null as string | null, is_background: false }
check('loma: dzīves koučings ir koučs', matchesRole('kouci', { ...roleBase, niches: ['kouc-dzive'] }), true)
check('loma: "ICF coach" virsrakstā ir koučs', matchesRole('kouci', { ...roleBase, tagline: 'ICF coach' }), true)
check('loma: joga nav koučs', matchesRole('kouci', { ...roleBase, niches: ['joga'] }), false)
check('loma: mentors aprakstā', matchesRole('mentori', { ...roleBase, bio: 'Esmu biznesa mentore.' }), true)
check('loma: bizness ir mentors', matchesRole('mentori', { ...roleBase, niches: ['bizness'] }), true)
check('loma: skropstas nav mentors', matchesRole('mentori', { ...roleBase, niches: ['skropstas'] }), false)
check('loma: fona profils nekur', matchesRole('kouci', { ...roleBase, niches: ['kouc-dzive'], is_background: true }), false)

check('saite: https ar ceļu', linkifyBio('https://houseofdevi.lv/par-mums'), [
  { text: 'https://houseofdevi.lv/par-mums', href: 'https://houseofdevi.lv/par-mums' },
])
check('saite: domēns bez prefiksa, punkts teikuma beigās', linkifyBio('Mana lapa annalieckalnina.com.'), [
  { text: 'Mana lapa ' },
  { text: 'annalieckalnina.com', href: 'https://annalieckalnina.com/' },
  { text: '.' },
])
check('saite: lielie burti un www', bioLinks('IEBER.LV un www.linkedin.com/in/x'), [
  'https://ieber.lv/', 'https://www.linkedin.com/in/x',
])
check('saite: e-pasts nav saite', bioLinks('Raksti info@vizmo.lv'), [])
check('saite: javascript nav saite', bioLinks('javascript:alert(1)'), [])
check('saite: neredzamās rakstzīmes aiz domēna (Anna)', linkifyBio('klājas. annalieckalnina.com\u2060\uFFFC'), [
  { text: 'klājas. ' },
  { text: 'annalieckalnina.com', href: 'https://annalieckalnina.com/' },
])
check('saite: neredzamās rakstzīmes aiz https', bioLinks('https://x.lv/a\uFFFC teksts'), ['https://x.lv/a'])
check('teksts: OBJ rakstzīme pazūd', cleanText('a\uFFFCb\u200Bc'), 'abc')
check('teksts: emocijzīme paliek vesela', cleanText('👩\u200D💻'), '👩\u200D💻')
check('saite: bez saitēm viens gabals', linkifyBio('Esmu koučs.'), [{ text: 'Esmu koučs.' }])
check('saite: ne vairāk par limitu', bioLinks('a.lv b.lv c.lv d.lv e.lv f.lv g.lv').length, 5)

console.log('Vecāki iPhone (Safari 15-16.3)')
{
  // Regulāro izteiksmju "(?<=" un "(?<!" Safari saprot tikai no 16.4.
  // Pārlūka kodā tā ir sintakses kļūda moduļa ielādē, un nestrādā vesela lapa.
  const files: string[] = []
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = `${dir}/${name}`
      if (statSync(path).isDirectory()) walk(path)
      else if (/\.(ts|tsx)$/.test(name)) files.push(path)
    }
  }
  walk('src')
  const offenders = files.filter((file) =>
    readFileSync(file, 'utf8')
      .split('\n')
      .some((line) => !/^\s*(\*|\/\/|\/\*)/.test(line) && /\(\?<[=!]/.test(line))
  )
  check('nav lookbehind pārlūka kodā', offenders, [])
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
  check('browserslist ietver Safari 15', (pkg.browserslist as string[]).includes('ios_saf 15'), true)
}

console.log('Lietotņu iekšējie pārlūki')
{
  const ig = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 345.0.0.0.0 (iPhone14,5; iOS 17_5; lv_LV)'
  const fb = 'Mozilla/5.0 (Linux; Android 14; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/470.0.0.0;]'
  const safari = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'
  check('Instagram', inAppBrowser(ig), 'Instagram')
  check('Facebook Android', inAppBrowser(fb), 'Facebook')
  check('Safari nav lietotne', inAppBrowser(safari), null)
  check('tukšs', inAppBrowser(null), null)
  check('Android', isAndroid(fb), true)
  check('iPhone nav Android', isAndroid(ig), false)
  check('Chrome saite', chromeIntentUrl('https://mentorme.lv/auth/login?next=%2Fdashboard'), 'intent://mentorme.lv/auth/login?next=%2Fdashboard#Intent;scheme=https;package=com.android.chrome;end')
  check('ne https', chromeIntentUrl('javascript:alert(1)'), null)
}

console.log('Cenu statistika')
{
  check('mediāna nepāra', percentile([10, 20, 30], 0.5), 20)
  check('mediāna pāra', percentile([10, 20, 30, 40], 0.5), 25)
  check('tukšs', percentile([], 0.5), null)
  const stats = priceStats([
    { price_from: 50, price_tier: 'mid' },
    { price_from: 30, price_tier: 'affordable' },
    { price_from: 70, price_tier: 'mid' },
    { price_from: 900, price_tier: 'premium' },
    { price_from: null, price_tier: 'free' },
    { price_from: 40, price_tier: 'mid', is_background: true },
  ])
  check('fona profils neskaitās', stats.profiles, 5)
  check('kursa cena virs 300 neskaitās', stats.priced, 3)
  check('bezmaksas', stats.free, 1)
  check('mediāna', stats.median, 50)
  check('robežas', [stats.min, stats.max], [30, 70])
  check('diapazons', euroRange(40, 60), '40-60 €')
  check('diapazons vienāds', euroRange(50, 50), '50 €')
  check('diapazons nav', euroRange(null, 60), '-')
}

console.log('Tēmu lapu atslēgvārdi')
{
  const dzive = topicSeo('tema', 'kouc-dzive', 'lv')
  check('dzīves koučs ir kartē', dzive?.h1, 'Dzīves koučs Rīgā un Latvijā')
  check('angliski kartē ir', topicSeo('tema', 'kouc-dzive', 'en')?.h1, 'Life coach in Riga and Latvia')
  check('krieviski kartē ir', topicSeo('tema', 'kouc-dzive', 'ru')?.h1, 'Лайф-коуч в Риге и Латвии')
  check('nezināma valoda', topicSeo('tema', 'kouc-dzive', 'de'), null)
  check('nezināma tēma', topicSeo('tema', 'nav-tadas', 'lv'), null)
  check('ar garumzīmi slug', topicSeo('tema', 'val-angļu', 'lv')?.h1, 'Angļu valodas privātskolotājs')
  check('1 speciālists', specialists(1), '1 speciālists')
  check('11 speciālisti', specialists(11), '11 speciālisti')
  check('21 speciālists', specialists(21), '21 speciālists')
  check('ru 1', specialists(1, 'ru'), '1 специалист')
  check('ru 3', specialists(3, 'ru'), '3 специалиста')
  check('ru 5', specialists(5, 'ru'), '5 специалистов')
  check('ru 12', specialists(12, 'ru'), '12 специалистов')
  check('ru 22', specialists(22, 'ru'), '22 специалиста')
  check('en 1', specialists(1, 'en'), '1 specialist')
  check('en 4', specialists(4, 'en'), '4 specialists')
  check('apraksts ar skaitu', topicSeoDescription({ title: '', h1: '', description: 'teksts.' }, 3), '3 speciālisti: teksts.')
  check('apraksts bez skaita ar lielo burtu', topicSeoDescription({ title: '', h1: '', description: 'teksts.' }, 0), 'Teksts.')
  check('zīmola atdalītājs bez garās defises', TITLE_SUFFIX, ' | MentorMe.lv')
  const keys = ['nozare/koucings', 'tema/kouc-bizness', 'tema/attiecibas', 'tema/pardosana', 'tema/meditacija', 'nozare/valodas', 'vieta/riga', 'nozare/sports', 'tema/sports', 'vieta/pieriga', 'nozare/skaistums']
  for (const key of keys) {
    const [kind, slug] = key.split('/')
    const seo = topicSeo(kind, slug, 'lv')
    check(`${key}: virsraksts līdz 60`, (seo?.title.length ?? 99) <= 60, true)
    check(`${key}: bez garās defises`, /[—–]/.test(JSON.stringify(seo)), false)
  }
}

console.log('\nCenas teksts')
{
  check('abas summas', priceAmount(30, 60), { key: 'range', values: { from: 30, to: 60 } })
  check('tikai līdz (Zanes gadījums)', priceAmount(null, 20), { key: 'upTo', values: { to: 20 } })
  check('no 0 līdz 20 ir līdz 20', priceAmount(0, 20), { key: 'upTo', values: { to: 20 } })
  check('tikai no', priceAmount(40, null), { key: 'from', values: { from: 40 } })
  check('vienādas summas', priceAmount(25, 25), { key: 'exact', values: { from: 25 } })
  check('līdz mazāks par no', priceAmount(50, 20), { key: 'from', values: { from: 50 } })
  check('nekas', priceAmount(null, null), null)
  check('nulles', priceAmount(0, 0), null)
  const locales = ['lv', 'en', 'ru'].map((l) => JSON.parse(readFileSync(`messages/${l}.json`, 'utf8')).Price)
  for (const key of ['range', 'exact', 'from', 'upTo']) {
    check(`tulkojums ${key} visās valodās`, locales.every((p) => typeof p[key] === 'string'), true)
  }
}

console.log('\nPlānās tēmu lapas')
{
  check('slieksnis ir 3', MIN_INDEXED_PROFILES, 3)
  check('1 profils bez ievada: noindex', topicIndexable(1, false), false)
  check('2 profili bez ievada: noindex', topicIndexable(2, false), false)
  check('3 profili: indeksā', topicIndexable(3, false), true)
  check('1 profils ar ievadu: indeksā', topicIndexable(1, true), true)
  check('pirts rituāliem ir ievads', topicGuide('tema', 'pirts-ritu-li', 'lv') !== null, true)
  check('angliski ievads ir', topicGuide('tema', 'pirts-ritu-li', 'en')?.title, 'Sauna ritual: how to choose a sauna master')
  check('nezināmā valodā ievada nav', topicGuide('tema', 'pirts-ritu-li', 'de'), null)
  for (const [kind, slug] of [['nozare', 'skaistums'], ['tema', 'sports'], ['vieta', 'pieriga']]) {
    check(`${kind}/${slug}: ir ievads`, topicGuide(kind, slug, 'lv') !== null, true)
  }
}

console.log('\nTulkojumi: tēmas un lomu lapas')
{
  const dash = /[—–]/
  const lvSeo = Object.keys(TOPIC_SEO).sort()
  const lvGuides = Object.keys(TOPIC_GUIDES).sort()
  for (const [lang, seoMap, guideMap] of [['en', TOPIC_SEO_EN, TOPIC_GUIDES_EN], ['ru', TOPIC_SEO_RU, TOPIC_GUIDES_RU]] as const) {
    check(`${lang}: SEO kartē visas tēmas`, Object.keys(seoMap).sort(), lvSeo)
    check(`${lang}: visi ievadi`, Object.keys(guideMap).sort(), lvGuides)
    check(`${lang}: SEO bez garās defises`, dash.test(JSON.stringify(seoMap)), false)
    check(`${lang}: ievadi bez garās defises`, dash.test(JSON.stringify(guideMap)), false)
    const longTitles = Object.entries(seoMap).filter(([, v]) => v.title.length > 60).map(([k]) => k)
    check(`${lang}: virsraksti līdz 60`, longTitles, [])
    for (const key of lvGuides) {
      const lv = TOPIC_GUIDES[key]
      const tr = guideMap[key]
      check(`${lang} ${key}: tie paši raksti`, tr.posts?.map(([slug]) => slug), lv.posts?.map(([slug]) => slug))
      check(`${lang} ${key}: tikpat jautājumu`, tr.faq.length, lv.faq.length)
      check(`${lang} ${key}: tikpat rindkopu`, tr.body.length, lv.body.length)
    }
  }
  for (const role of ['mentori', 'kouci'] as const) {
    check(`${role}: valodas`, roleLocales(role), ['lv', 'en', 'ru'])
    check(`${role}: latviski`, rolePage(role, 'lv').lang, 'lv')
    for (const lang of ['en', 'ru']) {
      const page = rolePage(role, lang)
      const lv = ROLE_PAGES[role]
      check(`${role} ${lang}: valoda`, page.lang, lang)
      check(`${role} ${lang}: tā pati adrese`, page.path, lv.path)
      check(`${role} ${lang}: tās pašas tēmas`, page.topics.map(([s]) => s), lv.topics.map(([s]) => s))
      check(`${role} ${lang}: tie paši raksti`, page.posts.map(([s]) => s), lv.posts.map(([s]) => s))
      check(`${role} ${lang}: bez garās defises`, dash.test(JSON.stringify(page) + page.description(5) + page.lead(5)), false)
    }
  }
  check('en 1 mentors', rolePage('mentori', 'en').h1, 'Mentors in Latvia')
  check('en skaitlis 1', rolePage('mentori', 'en').lead(1).startsWith('1 mentor who') || rolePage('mentori', 'en').lead(1).startsWith('1 mentor '), true)
  check('ru 1 ментор', rolePage('mentori', 'ru').lead(1).startsWith('1 ментор,'), true)
  check('ru 3 ментора', rolePage('mentori', 'ru').lead(3).startsWith('3 ментора,'), true)
  check('ru 11 менторов', rolePage('mentori', 'ru').lead(11).startsWith('11 менторов,'), true)
  check('ru 22 коуча', rolePage('kouci', 'ru').lead(22).startsWith('22 коуча:'), true)
  check('nezināmā valodā latviski', rolePage('kouci', 'de').lang, 'lv')
}

console.log('\nSpeciālistu raksti un MentorMe padomi')
{
  const a = (is_background: boolean, niches: string[]) => ({ is_background, niches })
  const posts = [
    { id: 'p1', author: a(true, ['bizness']) },
    { id: 'anna', author: a(false, ['psihoterapija', 'kouc-dzive', 'parmainas']) },
    { id: 'p2', author: a(true, ['mental']) },
    { id: 'laila', author: a(false, ['m365', 'digitalie-riki']) },
    { id: 'bez', author: null },
  ]
  const { community, house } = splitCommunityPosts(posts)
  check('speciālistu raksti secībā', community.map((p) => p.id), ['anna', 'laila'])
  check('padomi un bez autora pie padomiem', house.map((p) => p.id), ['p1', 'p2', 'bez'])
  const spheres = { 'kouc-dzive': 'koucings', psihoterapija: 'psihologija', m365: 'tehnologijas', 'digitalie-riki': 'tehnologijas' }
  check('tēma pēc autora tēmām', communityPostsForTopic(posts, 'tema', 'kouc-dzive', spheres).map((p) => p.id), ['anna'])
  check('nozare pēc tēmas nozares', communityPostsForTopic(posts, 'nozare', 'tehnologijas', spheres).map((p) => p.id), ['laila'])
  check('padomi tēmā neparādās', communityPostsForTopic(posts, 'tema', 'bizness', spheres).length, 0)
  check('vietām nav', communityPostsForTopic(posts, 'vieta', 'riga', spheres).length, 0)
  const many = Array.from({ length: 5 }, (_, i) => ({ id: `s${i}`, author: a(false, ['mi']) }))
  check('ne vairāk par 3', communityPostsForTopic(many, 'tema', 'mi', {}).length, 3)
  check('padomi: līdz 5 visi', pickGuidePosts([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5])
  check('padomi: 2 galvenie un 3 jaunākie', pickGuidePosts([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), [1, 2, 8, 9, 10])
  check('padomi: tukšs', pickGuidePosts([]), [])
  const houseAuthor = { full_name: 'Uldis Orups', slug: 'uldis-orups', avatar_url: 'u.jpg', is_background: true }
  const anna = { full_name: 'Anna Lieckalnina', slug: 'anna-lieckalnina', avatar_url: 'a.jpg', is_background: false }
  check('MentorMe padoms parakstās ar MentorMe.lv', postByline(houseAuthor)?.name, BRAND_NAME)
  check('MentorMe padomam nav profila saites', postByline(houseAuthor)?.profilePath, null)
  check('speciālists ar savu vārdu', postByline(anna)?.name, 'Anna Lieckalnina')
  check('speciālistam saite uz profilu', postByline(anna)?.profilePath, '/anna-lieckalnina')
  check('bez autora nav paraksta', postByline(null), null)
}


console.log('\nPasākumi')
{
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  type Json = Record<string, any>
  const base: EventCardData = {
    id: 'e1', slug: 'darbnica-2026-12', kind: 'masterclass', title: 'Ziemassvētku rotājumu darbnīca',
    summary: 'Trīs stundās izgatavosi savus rotājumus.', starts_on: '2026-12-20', ends_on: '2026-12-20',
    start_time: '10:00:00', register_by: null, attendance: 'in_person', country: 'LV', city: 'Rīga',
    venue: 'Kalnciema kvartāls', region_slug: 'riga', price_from: 45, price_to: null, capacity: 12,
    languages: ['lv'], niches: ['radosa'], image_url: null, is_cancelled: false, is_sold_out: false,
    updated_at: '2026-12-11T10:00:00Z',
    organizer: { id: 'c1', slug: 'anna', full_name: 'Anna', avatar_url: null },
  }
  const ev = (patch: Partial<EventCardData>): EventCardData => ({ ...base, ...patch })
  const today = '2026-12-11'

  check('veida adrese', KIND_SEGMENTS.retreat, 'retriti')
  check('adrese atpakaļ uz veidu', kindFromSegment('meistarklases'), 'masterclass')
  check('pasākuma adrese nav veids', kindFromSegment('darbnica-2026-12'), null)
  check('šodiena Rīgā pēc pusnakts UTC', todayInRiga(new Date('2026-12-11T22:30:00Z')), '2026-12-12')
  check('šodiena Rīgā vasarā', todayInRiga(new Date('2026-07-01T21:30:00Z')), '2026-07-02')

  const workshop = ev({ id: 'w', starts_on: '2026-12-20', ends_on: '2026-12-20' })
  const africa = ev({ id: 'a', kind: 'retreat', starts_on: '2027-09-07', ends_on: '2027-09-13', register_by: '2027-06-01' })
  const ongoing = ev({ id: 'o', starts_on: '2026-12-01', ends_on: '2027-02-28', kind: 'course' })
  const ended = ev({ id: 'x', starts_on: '2026-11-01', ends_on: '2026-11-02' })
  const cancelled = ev({ id: 'c', starts_on: '2026-12-12', ends_on: '2026-12-12', is_cancelled: true })
  const soon = ev({ id: 's', starts_on: '2027-03-01', ends_on: '2027-03-01' })
  check('tālam retrītam atslēga ir pieteikšanās termiņš', sortKey(africa, today), '2027-06-01')
  check('notiekošam atslēga ir šodiena', sortKey(ongoing, today), today)
  check(
    'secība: notiek, tuvākais, pēc termiņa, atceltais beigās, beigušies ārā',
    upcomingEvents([africa, soon, ended, cancelled, workshop, ongoing], today).map((e) => e.id),
    ['o', 'w', 's', 'a', 'c']
  )
  check('beigušies, jaunākie pirmie', pastEvents([ended, ev({ id: 'y', ends_on: '2026-10-01', starts_on: '2026-10-01' })], today).map((e) => e.id), ['x', 'y'])
  check('pieteikšanās atvērta', registrationOpen(africa, today), true)
  check('pēc termiņa slēgta', registrationOpen(africa, '2027-06-02'), false)
  check('atceltam slēgta', registrationOpen(cancelled, today), false)
  check('izpārdotam slēgta', registrationOpen(ev({ is_sold_out: true }), today), false)
  check('beidzies pirms 30 dienām: Google', keepIndexed(ev({ ends_on: '2026-11-11' }), today), true)
  check('beidzies pirms 90 dienām: noindex', keepIndexed(ev({ ends_on: '2026-09-01' }), today), false)

  check('viena diena latviski', formatEventDates(workshop, 'lv'), '2026. gada 20. decembris')
  check('diapazons bez garās domuzīmes', /[–—]/.test(formatEventDates(africa, 'lv') + formatEventDates(africa, 'en') + formatEventDates(africa, 'ru')), false)
  check('diapazons angliski', formatEventDates(africa, 'en'), '7 - 13 September 2027')
  check('kalendāra lapiņa', dateBadge('2027-09-07', 'lv'), { day: '7', month: 'sept' })
  check('ilgums ieskaitot abas dienas', durationDays(africa), 7)
  check('vieta Latvijā', placeLabel(workshop, 'lv', 'Tiešsaistē'), 'Rīga')
  check('vieta ārzemēs ar valsti', placeLabel(ev({ country: 'TH', city: 'Čiangmai' }), 'lv', 'Tiešsaistē'), 'Čiangmai, Taizeme')
  check('tiešsaistē', placeLabel(ev({ attendance: 'online' }), 'lv', 'Tiešsaistē'), 'Tiešsaistē')
  check('cena viena', priceLabel(workshop, 'Bez maksas'), '45 €')
  check('cena diapazons ar parasto defisi', priceLabel(ev({ price_from: 350, price_to: 900 }), 'Bez maksas'), '350-900 €')
  check('bez maksas', priceLabel(ev({ price_from: 0, price_to: null }), 'Bez maksas'), 'Bez maksas')
  check('cena nav norādīta', priceLabel(ev({ price_from: null }), 'Bez maksas'), null)
  check('Rīgas zona ziemā', rigaOffset('2027-01-15'), '+02:00')
  check('Rīgas zona vasarā', rigaOffset('2027-07-15'), '+03:00')
  check('sākums ar laiku un zonu', isoStart(workshop), '2026-12-20T10:00:00+02:00')
  check('ārzemēs bez zonas tikai datums', isoStart(ev({ country: 'TH', start_time: '09:00:00' })), '2026-12-20')

  const ld = eventJsonLd({ ...africa, description: 'Garš apraksts', country: 'TH', city: 'Čiangmai', price_from: 900 }, {
    url: 'https://mentorme.lv/pasakumi/x', organizerUrl: 'https://mentorme.lv/anna', locale: 'lv', today, countryLabel: 'Taizeme',
  }) as Json
  check('retrīts ir Event', ld['@type'], 'Event')
  check('meistarklase ir EducationEvent', (eventJsonLd({ ...workshop, description: '' }, { url: 'u', organizerUrl: null, locale: 'lv', today, countryLabel: 'Latvija' }) as Json)['@type'], 'EducationEvent')
  check('Event vieta ar valsti', ld.location.address.addressCountry, 'TH')
  check('Event cena eiro', [ld.offers.price, ld.offers.priceCurrency, ld.offers.validThrough], [900, 'EUR', '2027-06-01'])
  check('Event statuss', ld.eventStatus, 'https://schema.org/EventScheduled')
  check('Event organizators ar saiti', ld.organizer.url, 'https://mentorme.lv/anna')
  check('atcelts Event', (eventJsonLd({ ...cancelled, description: '' }, { url: 'u', organizerUrl: null, locale: 'lv', today, countryLabel: 'Latvija' }) as Json).eventStatus, 'https://schema.org/EventCancelled')
  check('tiešsaistes Event', (eventJsonLd({ ...ev({ attendance: 'online' }), description: '' }, { url: 'u', organizerUrl: null, locale: 'lv', today, countryLabel: 'Latvija' }) as Json).location['@type'], 'VirtualLocation')
  check('Google kalendāra beigas nākamā diena', new URL(googleCalendarUrl(workshop, 'x', 'Latvija')).searchParams.get('dates'), '20261220/20261221')

  const spheres = { radosa: 'maksla' }
  check('tēmā', eventMatchesTopic(workshop, 'tema', 'radosa', spheres), true)
  check('nozarē', eventMatchesTopic(workshop, 'nozare', 'maksla', spheres), true)
  check('vietā', eventMatchesTopic(workshop, 'vieta', 'riga', spheres), true)
  check('tiešsaistes nav vietā', eventMatchesTopic(ev({ attendance: 'online' }), 'vieta', 'riga', spheres), false)
  check('mēneši kursam', eventMonths('2026-12-01', '2027-02-28'), ['2026-12', '2027-01', '2027-02'])

  const draft: EventDraft = {
    kind: 'retreat', title: 'Joga un meditācija Taizemē', summary: 'Septiņas dienas jogas, meditācijas un atpūtas Čiangmajā.',
    description: 'x'.repeat(200), starts_on: '2027-09-07', ends_on: '2027-09-13', start_time: '', register_by: '2027-06-01',
    attendance: 'in_person', country: 'TH', city: 'Čiangmai', venue: '', region_slug: 'riga', price_from: '900', price_to: '',
    capacity: '12', languages: ['lv'], niches: ['garigs'], image_url: null, is_cancelled: false, is_sold_out: false,
  }
  const opts = { publishing: true, today }
  check('pilns pasākums iziet', validateEvent(draft, opts), {})
  check('melnrakstam apraksts nav vajadzīgs', validateEvent({ ...draft, description: '', summary: '' }, { publishing: false, today }), {})
  check('publicējot īss apraksts', validateEvent({ ...draft, description: 'īss' }, opts).description, 'errDescriptionShort')
  check('beigas pirms sākuma', validateEvent({ ...draft, ends_on: '2027-09-01' }, opts).ends_on, 'errEndBeforeStart')
  check('pagājušu nepublicē', validateEvent({ ...draft, starts_on: '2026-11-01', ends_on: '2026-11-02', register_by: '' }, opts).ends_on, 'errPast')
  check('neesošs datums', validateEvent({ ...draft, starts_on: '2027-02-30' }, opts).starts_on, 'errDate')
  check('pieteikšanās pēc beigām', validateEvent({ ...draft, register_by: '2027-10-01' }, opts).register_by, 'errRegisterBy')
  check('slikts laiks', validateEvent({ ...draft, start_time: '25:00' }, opts).start_time, 'errTime')
  check('cena ar burtiem', validateEvent({ ...draft, price_from: '9OO' }, opts).price_from, 'errPrice')
  check('cena līdz mazāka', validateEvent({ ...draft, price_from: '900', price_to: '500' }, opts).price_to, 'errPriceOrder')
  check('0 vietas', validateEvent({ ...draft, capacity: '0' }, opts).capacity, 'errCapacity')
  check('klātienē bez pilsētas', validateEvent({ ...draft, city: '' }, opts).city, 'errCity')
  check('tiešsaistē pilsēta nav vajadzīga', validateEvent({ ...draft, attendance: 'online', city: '' }, opts).city, undefined)
  check('bez tēmām nepublicē', validateEvent({ ...draft, niches: [] }, opts).niches, 'errNiches')
  check('par garu kursu', validateEvent({ ...draft, starts_on: '2027-01-01', ends_on: '2028-06-01', register_by: '' }, opts).ends_on, 'errTooLong')
  const row = eventDraftToRow(draft)
  check('ārzemēm reģions netiek saglabāts', row.region_slug, null)
  check('tukša cena ir null', row.price_to, null)
  check('skaitlis no teksta', row.price_from, 900)
  check('tiešsaistē adrese netiek saglabāta', eventDraftToRow({ ...draft, attendance: 'online' }).city, null)

  check(
    'pasākuma atsvaidzināmās lapas',
    eventPaths({ slug: 'darbnica-2026-12', kind_segment: 'meistarklases', niches: ['radosa'], region_slug: 'riga', coach_slug: 'anna' }, ['maksla']),
    ['/', '/pasakumi', '/pasakumi/meistarklases', '/pasakumi/darbnica-2026-12', '/anna', '/tema/radosa', '/vieta/riga', '/nozare/maksla']
  )
  check('nedrošs slug netiek atsvaidzināts', eventPaths({ slug: '../x', kind_segment: 'kursi', niches: [], region_slug: null, coach_slug: null }, []).includes('/pasakumi/../x'), false)
  check('pasākuma bilde 3MB iet cauri', validateFile(jpg(3 * MB), 'event'), null)
  check('pasākuma bilde 4MB par lielu', validateFile(jpg(4 * MB), 'event'), { code: 'too-large', limitMb: 3 })
}

{
  console.log('\nProfila saites (Instagram, Facebook, LinkedIn, mājaslapa)')
  const url = (k: Parameters<typeof normalizeSocial>[0], v: string) => normalizeSocial(k, v).url
  const err = (k: Parameters<typeof normalizeSocial>[0], v: string) => normalizeSocial(k, v).error
  check('tukšs lauks nav kļūda', normalizeSocial('instagram', '  '), { url: null, error: null })
  check('instagram ar @', url('instagram', '@meistars.koks'), 'https://www.instagram.com/meistars.koks/')
  check('instagram bez @', url('instagram', 'meistars_koks'), 'https://www.instagram.com/meistars_koks/')
  check('instagram saite ar ?igsh', url('instagram', 'https://www.instagram.com/meistars/?igsh=abc123'), 'https://www.instagram.com/meistars/')
  check('instagram bez https', url('instagram', 'instagram.com/meistars'), 'https://www.instagram.com/meistars/')
  check('instagram cita vietne', err('instagram', 'https://tiktok.com/@meistars'), 'errInstagram')
  check('facebook vārds', url('facebook', 'meistarslapa'), 'https://www.facebook.com/meistarslapa')
  check('facebook saite', url('facebook', 'http://m.facebook.com/meistarslapa?ref=x'), 'https://www.facebook.com/meistarslapa')
  check('facebook profile.php', url('facebook', 'https://www.facebook.com/profile.php?id=100012345&ref=a'), 'https://www.facebook.com/profile.php?id=100012345')
  check('facebook bez lapas', err('facebook', 'facebook.com'), 'errFacebook')
  check('linkedin profils', url('linkedin', 'lv.linkedin.com/in/anna-berzina/'), 'https://www.linkedin.com/in/anna-berzina/')
  check('linkedin uzņēmums', url('linkedin', 'https://www.linkedin.com/company/mentorme'), 'https://www.linkedin.com/company/mentorme')
  check('linkedin bez profila', err('linkedin', 'linkedin.com'), 'errLinkedin')
  check('mājaslapa bez https', url('website', 'meistars.lv'), 'https://meistars.lv/')
  check('mājaslapa ar http paliek', url('website', 'http://meistars.lv/darbi'), 'http://meistars.lv/darbi')
  check('mājaslapa bez punkta', err('website', 'meistars'), 'errWebsite')
  check('mājaslapā instagram', err('website', 'instagram.com/meistars'), 'errWebsiteSocial')
  check('javascript nav saite', err('website', 'javascript:alert(1)'), 'errWebsite')
  check('par garu', err('website', 'a.lv/' + 'x'.repeat(300)), 'errLinkTooLong')
  check(
    'profilā tikai aizpildītās, pareizā secībā',
    socialLinks({ website_url: 'https://www.meistars.lv/', instagram_url: 'https://www.instagram.com/meistars/', facebook_url: null, linkedin_url: '' }),
    [
      { kind: 'instagram', url: 'https://www.instagram.com/meistars/', label: '@meistars' },
      { kind: 'website', url: 'https://www.meistars.lv/', label: 'meistars.lv' },
    ]
  )
  check('nekā nav, nekas nerādās', socialLinks({}), [])
}

{
  console.log('\nApvienotie raksti')
  check('nav ķēžu (galvenais nav apvienots citā)', Object.values(MERGED_POSTS).filter((to) => to in MERGED_POSTS), [])
  check('nav pāradresācijas uz sevi', Object.entries(MERGED_POSTS).filter(([a, b]) => a === b), [])
  if (!MERGED_POSTS_ACTIVE) {
    check('kamēr nav ieslēgts, pāradresāciju nav', mergedPostRedirects(), [])
    check('kamēr nav ieslēgts, saites nemainās', resolveMergedPosts([['stress-darba-ka-mazinat', 'Stress']] as const), [['stress-darba-ka-mazinat', 'Stress']])
  } else {
    check('katram vecajam 2 pāradresācijas (lv un en/ru)', mergedPostRedirects().length, Object.keys(MERGED_POSTS).length * 2)
    check('dublikāts izmests', resolveMergedPosts([['izdegsana-darba-kouc-vai-psihologs', 'A'], ['stress-darba-ka-mazinat', 'B']] as const).length, 1)
  }
}

console.log(`\n  ${passed} izturēja, ${failed} kritušas\n`)
process.exit(failed === 0 ? 0 : 1)
