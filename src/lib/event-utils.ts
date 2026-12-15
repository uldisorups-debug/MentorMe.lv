/**
 * Pasākumu tīrā loģika: kārtošana, datumi, cenas, adreses un
 * strukturētie dati. Bez Next un Supabase importiem, lai to var
 * pārbaudīt testos.
 */

import type { EventAttendance, ExperienceKind } from '@/types/database'

export const EVENT_KINDS: ExperienceKind[] = ['masterclass', 'course', 'retreat', 'experience']

/**
 * Adrese katram veidam: /pasakumi/retriti utt. Tie paši vārdi, ko cilvēki
 * raksta Google. Datubāzes trigeris neļauj pasākumam aizņemt šīs adreses.
 */
export const KIND_SEGMENTS: Record<ExperienceKind, string> = {
  masterclass: 'meistarklases',
  course: 'kursi',
  retreat: 'retriti',
  experience: 'pieredzes',
}

export function kindFromSegment(segment: string): ExperienceKind | null {
  const entry = Object.entries(KIND_SEGMENTS).find(([, s]) => s === segment)
  return entry ? (entry[0] as ExperienceKind) : null
}

/** Pasākums tādā apjomā, kāds vajadzīgs kartītei, sarakstam un JSON-LD. */
export type EventCardData = {
  id: string
  slug: string
  kind: ExperienceKind
  title: string
  summary: string
  starts_on: string
  ends_on: string
  start_time: string | null
  register_by: string | null
  attendance: EventAttendance
  country: string
  city: string | null
  venue: string | null
  region_slug: string | null
  price_from: number | null
  price_to: number | null
  capacity: number | null
  languages: string[]
  niches: string[]
  image_url: string | null
  is_cancelled: boolean
  is_sold_out: boolean
  updated_at: string
  /** Kad pasākums pirmo reizi publicēts. Sākumlapā jaunākie augšā. */
  published_at?: string | null
  organizer: {
    id: string
    slug: string
    full_name: string
    avatar_url: string | null
  } | null
}

const DAY = 24 * 60 * 60 * 1000

/** Šodienas datums Rīgā kā YYYY-MM-DD. Serveris dzīvo UTC, pasākumi Latvijā. */
export function todayInRiga(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Riga' }).format(now)
}

/** Dienu skaits starp diviem YYYY-MM-DD datumiem (b - a). */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / DAY)
}

export function isEnded(event: Pick<EventCardData, 'ends_on'>, today: string): boolean {
  return event.ends_on < today
}

export function isOngoing(event: Pick<EventCardData, 'starts_on' | 'ends_on'>, today: string): boolean {
  return event.starts_on <= today && event.ends_on >= today
}

/** Vai vēl var pieteikties. */
export function registrationOpen(
  event: Pick<EventCardData, 'ends_on' | 'register_by' | 'is_cancelled' | 'is_sold_out'>,
  today: string
): boolean {
  if (event.is_cancelled || event.is_sold_out) return false
  return (event.register_by ?? event.ends_on) >= today
}

/**
 * Kārtošanas atslēga sarakstā: tuvākais, kas cilvēkam jāizdara.
 *
 * Darbnīca nākamnedēļ: sākuma datums. Retrīts Āfrikā pēc deviņiem
 * mēnešiem ar pieteikšanos līdz jūnijam: pieteikšanās termiņš. Tā tālais
 * retrīts ir redzams laikus, nevis tikai tad, kad pieteikties vairs nevar.
 * Pasākums, kas jau notiek, ir pašā augšā.
 */
export function sortKey(
  event: Pick<EventCardData, 'starts_on' | 'ends_on' | 'register_by'>,
  today: string
): string {
  if (event.starts_on <= today) return today
  if (event.register_by && event.register_by >= today && event.register_by < event.starts_on) {
    return event.register_by
  }
  return event.starts_on
}

/** Nākamie un notiekošie pasākumi, tuvākie pirmie. Atceltie beigās. */
export function upcomingEvents<T extends EventCardData>(events: T[], today: string): T[] {
  return events
    .filter((e) => !isEnded(e, today))
    .sort((a, b) => {
      if (a.is_cancelled !== b.is_cancelled) return a.is_cancelled ? 1 : -1
      const ka = sortKey(a, today)
      const kb = sortKey(b, today)
      if (ka !== kb) return ka < kb ? -1 : 1
      return a.starts_on < b.starts_on ? -1 : a.starts_on > b.starts_on ? 1 : 0
    })
}

/** Beigušies, jaunākie pirmie. */
export function pastEvents<T extends EventCardData>(events: T[], today: string): T[] {
  return events
    .filter((e) => isEnded(e, today))
    .sort((a, b) => (a.ends_on < b.ends_on ? 1 : a.ends_on > b.ends_on ? -1 : 0))
}

/**
 * Cik ilgi pasākuma lapa paliek Google pēc beigām. Pēc tam noindex:
 * pagājis pasākums meklētājam vairs neder, bet lapa paliek, lai saites
 * nesalūzt.
 */
export const PAST_INDEX_DAYS = 60

export function keepIndexed(event: Pick<EventCardData, 'ends_on'>, today: string): boolean {
  return daysBetween(event.ends_on, today) <= PAST_INDEX_DAYS
}

const INTL_LOCALES: Record<string, string> = { lv: 'lv-LV', en: 'en-GB', ru: 'ru-RU' }

function utcDate(day: string): Date {
  return new Date(`${day}T00:00:00Z`)
}

/** Bez garajām domuzīmēm: Intl tās liek datumu diapazonos. */
function plainDash(text: string): string {
  // Intl ap domuzīmi liek šauras atstarpes (U+2009); tās aizstājam ar parastām
  return text.replace(/(\s?)[\u2013\u2014](\s?)/g, (_, before: string, after: string) =>
    before || after ? ' - ' : '-'
  )
}

/** "7.-13. septembris 2027", "20. decembris 2026", "7 - 13 September 2027". */
export function formatEventDates(
  event: Pick<EventCardData, 'starts_on' | 'ends_on'>,
  locale: string,
  options: { short?: boolean } = {}
): string {
  const format = new Intl.DateTimeFormat(INTL_LOCALES[locale] ?? 'lv-LV', {
    day: 'numeric',
    month: options.short ? 'short' : 'long',
    ...(options.short ? {} : { year: 'numeric' }),
    timeZone: 'UTC',
  })
  if (event.starts_on === event.ends_on) return plainDash(format.format(utcDate(event.starts_on)))
  return plainDash(format.formatRange(utcDate(event.starts_on), utcDate(event.ends_on)))
}

/** Viens datums: "20. jūnijs 2027". */
export function formatDay(day: string, locale: string): string {
  return new Intl.DateTimeFormat(INTL_LOCALES[locale] ?? 'lv-LV', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(utcDate(day))
}

/** Kalendāra lapiņai: diena un mēneša saīsinājums. */
export function dateBadge(day: string, locale: string): { day: string; month: string } {
  const date = utcDate(day)
  const month = new Intl.DateTimeFormat(INTL_LOCALES[locale] ?? 'lv-LV', {
    month: 'short',
    timeZone: 'UTC',
  }).format(date)
  return { day: String(date.getUTCDate()), month: month.replace(/\.$/, '') }
}

/** Dienu skaits ieskaitot abas: 7.-13. septembris ir 7 dienas. */
export function durationDays(event: Pick<EventCardData, 'starts_on' | 'ends_on'>): number {
  return daysBetween(event.starts_on, event.ends_on) + 1
}

/** "HH:MM" no Postgres time ("10:00:00"). */
export function shortTime(time: string | null): string | null {
  if (!time) return null
  const match = /^(\d{2}):(\d{2})/.exec(time)
  return match ? `${match[1]}:${match[2]}` : null
}

/** Valsts nosaukums lietotāja valodā no ISO koda. */
export function countryName(code: string, locale: string): string {
  try {
    return new Intl.DisplayNames([INTL_LOCALES[locale] ?? 'lv-LV'], { type: 'region' }).of(code) ?? code
  } catch {
    return code
  }
}

/** "Rīga", "Čiangmai, Taizeme", "Tiešsaistē" (pēdējo dod izsaucējs). */
export function placeLabel(
  event: Pick<EventCardData, 'attendance' | 'country' | 'city'>,
  locale: string,
  onlineLabel: string
): string {
  if (event.attendance === 'online') return onlineLabel
  const parts = [event.city?.trim()]
  if (event.country !== 'LV') parts.push(countryName(event.country, locale))
  else if (!event.city?.trim()) parts.push(countryName('LV', locale))
  return parts.filter(Boolean).join(', ')
}

/** Cenas teksts: "Bez maksas", "45 €", "350-900 €", null ja nav norādīta. */
export function priceLabel(
  event: Pick<EventCardData, 'price_from' | 'price_to'>,
  freeLabel: string
): string | null {
  const { price_from: from, price_to: to } = event
  if (from === null && to === null) return null
  if ((from ?? 0) === 0 && (to === null || to === 0)) return freeLabel
  if (from !== null && to !== null && to !== from) return `${from}-${to} €`
  return `${from ?? to} €`
}

/**
 * Laika zona Rīgā konkrētā dienā: +02:00 ziemā, +03:00 vasarā.
 * Strukturētajos datos laiks bez zonas Google ir neskaidrs.
 */
export function rigaOffset(day: string): string {
  try {
    const part = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Riga',
      timeZoneName: 'longOffset',
    })
      .formatToParts(new Date(`${day}T12:00:00Z`))
      .find((p) => p.type === 'timeZoneName')?.value
    const match = part && /GMT([+-]\d{2}:\d{2})/.exec(part)
    return match ? match[1] : '+02:00'
  } catch {
    return '+02:00'
  }
}

/**
 * schema.org startDate. Ar laiku un zonu, ja laiks ir zināms un pasākums
 * ir Latvijā vai tiešsaistē. Ārzemēs zonu nezinām, tāpēc tikai datums:
 * tas ir pareizs, bet nepilnīgs.
 */
export function isoStart(event: Pick<EventCardData, 'starts_on' | 'start_time' | 'attendance' | 'country'>): string {
  const time = shortTime(event.start_time)
  if (!time || (event.attendance === 'in_person' && event.country !== 'LV')) return event.starts_on
  return `${event.starts_on}T${time}:00${rigaOffset(event.starts_on)}`
}

const SCHEMA_TYPES: Record<ExperienceKind, string> = {
  masterclass: 'EducationEvent',
  course: 'EducationEvent',
  retreat: 'Event',
  experience: 'Event',
}

/**
 * schema.org Event. Google to rāda kā pasākuma rezultātu ar datumu un vietu,
 * un AI rīki no tā nolasa, kas, kur, kad un par cik.
 */
export function eventJsonLd(
  event: EventCardData & { description: string },
  options: {
    url: string
    organizerUrl: string | null
    locale: string
    today: string
    countryLabel: string
    /** Rezerves bilde, ja pasākumam un organizatoram bildes nav (vietnes OG). */
    fallbackImage?: string
  }
): Record<string, unknown> {
  /*
   * Search Console "Events" atskaite (2026-12-15) prasa image un
   * offers.validFrom. Pasākumam bez savas bildes ņemam organizatora
   * foto, tad vietnes kopējo OG bildi — bez image Google pasākumu
   * bagātinātajos rezultātos nerāda.
   */
  const image =
    event.image_url ?? event.organizer?.avatar_url ?? options.fallbackImage ?? null
  const validFrom = (event.published_at ?? event.updated_at)?.slice(0, 10)
  const online = event.attendance === 'online'
  const location = online
    ? { '@type': 'VirtualLocation', url: options.url }
    : {
        '@type': 'Place',
        name: event.venue?.trim() || event.city?.trim() || options.countryLabel,
        address: {
          '@type': 'PostalAddress',
          ...(event.city?.trim() ? { addressLocality: event.city.trim() } : {}),
          ...(event.venue?.trim() ? { streetAddress: event.venue.trim() } : {}),
          addressCountry: event.country,
        },
      }

  const organizer = event.organizer
    ? {
        '@type': 'Person',
        name: event.organizer.full_name,
        ...(options.organizerUrl ? { url: options.organizerUrl } : {}),
      }
    : undefined

  const hasPrice = event.price_from !== null || event.price_to !== null
  const offers = hasPrice
    ? {
        '@type': 'Offer',
        url: options.url,
        price: event.price_from ?? event.price_to ?? 0,
        priceCurrency: 'EUR',
        availability: event.is_sold_out
          ? 'https://schema.org/SoldOut'
          : registrationOpen(event, options.today)
            ? 'https://schema.org/InStock'
            : 'https://schema.org/Discontinued',
        ...(validFrom ? { validFrom } : {}),
        ...(event.register_by ? { validThrough: event.register_by } : {}),
      }
    : undefined

  return {
    '@context': 'https://schema.org',
    '@type': SCHEMA_TYPES[event.kind],
    name: event.title,
    description: event.summary || event.description.slice(0, 300),
    url: options.url,
    startDate: isoStart(event),
    endDate: event.ends_on,
    eventStatus: event.is_cancelled
      ? 'https://schema.org/EventCancelled'
      : 'https://schema.org/EventScheduled',
    eventAttendanceMode: online
      ? 'https://schema.org/OnlineEventAttendanceMode'
      : 'https://schema.org/OfflineEventAttendanceMode',
    location,
    ...(image ? { image: [image] } : {}),
    ...(organizer ? { organizer, performer: organizer } : {}),
    ...(offers ? { offers } : {}),
    ...(event.capacity ? { maximumAttendeeCapacity: event.capacity } : {}),
    inLanguage: event.languages.length > 0 ? event.languages : [options.locale],
    isAccessibleForFree: event.price_from === 0 && (event.price_to ?? 0) === 0,
  }
}

/**
 * Google kalendāra saite "Pievienot kalendāram". Bez servera, bez .ics
 * faila: cilvēks atver saiti, un Google aizpilda notikumu pats.
 * Visas dienas notikumam beigu datums ir nākamā diena (tā prasa Google).
 */
export function googleCalendarUrl(
  event: Pick<EventCardData, 'title' | 'starts_on' | 'ends_on' | 'attendance' | 'city' | 'venue' | 'country'>,
  details: string,
  countryLabel: string
): string {
  const compact = (day: string) => day.replace(/-/g, '')
  const endExclusive = new Date(`${event.ends_on}T00:00:00Z`)
  endExclusive.setUTCDate(endExclusive.getUTCDate() + 1)
  const end = endExclusive.toISOString().slice(0, 10)
  const where =
    event.attendance === 'online'
      ? ''
      : [event.venue?.trim(), event.city?.trim(), countryLabel].filter(Boolean).join(', ')
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${compact(event.starts_on)}/${compact(end)}`,
    details,
    ...(where ? { location: where } : {}),
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

/** Vai pasākums pieder tēmas, nozares vai vietas lapai (pēc pasākuma tēmām). */
export function eventMatchesTopic(
  event: Pick<EventCardData, 'niches' | 'region_slug' | 'attendance'>,
  kind: 'tema' | 'nozare' | 'vieta',
  slug: string,
  nicheToSphere: Record<string, string>
): boolean {
  if (kind === 'tema') return event.niches.includes(slug)
  if (kind === 'nozare') return event.niches.some((n) => nicheToSphere[n] === slug)
  return event.attendance === 'in_person' && event.region_slug === slug
}

/** Mēneši YYYY-MM, kuros pasākums notiek. */
export function eventMonths(startsOn: string, endsOn: string): string[] {
  const months: string[] = []
  let [year, month] = startsOn.slice(0, 7).split('-').map(Number)
  const [endYear, endMonth] = endsOn.slice(0, 7).split('-').map(Number)
  while (year < endYear || (year === endYear && month <= endMonth)) {
    months.push(`${year}-${String(month).padStart(2, '0')}`)
    month += 1
    if (month > 12) {
      month = 1
      year += 1
    }
    if (months.length > 14) break
  }
  return months
}
